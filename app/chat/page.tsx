"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./chat.module.css";
import { useForumContent } from "../components/ForumContent";

type Bahasa = "id" | "en";

type Percakapan = { partner: string; text: string; createdAt: number };

type Pesan = { id: number; mine: boolean; text: string; createdAt: number; edited?: boolean };

type Pengguna = { username: string };

const STIKER = [
  "😀", "😂", "🥰", "😍", "😎", "🤔", "😭", "😡",
  "👍", "👏", "🙏", "🔥", "🎉", "❤️", "💯", "😴",
];

const teks = {
  id: {
    judul: "Chat",
    cari: "Cari pengguna...",
    belumAda: "Belum ada pesan",
    tidakDitemukan: "Pengguna tidak ditemukan.",
    mulai: "Mulai percakapan dengan mengirim pesan.",
    mulaiChat: "Mulai chat",
    kosongDaftar: "Belum ada percakapan. Cari pengguna untuk mulai chat.",
    pilih: "Pilih percakapan atau cari pengguna untuk mulai chat.",
    tulis: "Tulis pesan...",
    kirim: "Kirim",
    simpan: "Simpan",
    batal: "Batal",
    edit: "Edit",
    hapus: "Hapus",
    konfirmasiPesan: "Hapus pesan ini?",
    hapusChat: "Hapus percakapan",
    konfirmasiChat: "Hapus seluruh percakapan dengan",
    konfirmasiUser: (u: string) => `Hapus ${u} dari daftar chat? Pesan tetap tersimpan.`,
    mengedit: "Mengedit pesan",
    diedit: "diedit",
    stiker: "Stiker",
    menu: "Menu",
    bintangi: "Bintangi (penting)",
    hapusBintang: "Hapus bintang",
    penting: "Penting",
  },
  en: {
    judul: "Chat",
    cari: "Search users...",
    belumAda: "No messages yet",
    tidakDitemukan: "No users found.",
    mulai: "Start the conversation by sending a message.",
    mulaiChat: "Start chat",
    kosongDaftar: "No conversations yet. Search for a user to start chatting.",
    pilih: "Pick a conversation or search for a user to start chatting.",
    tulis: "Type a message...",
    kirim: "Send",
    simpan: "Save",
    batal: "Cancel",
    edit: "Edit",
    hapus: "Delete",
    konfirmasiPesan: "Delete this message?",
    hapusChat: "Delete conversation",
    konfirmasiChat: "Delete the entire conversation with",
    konfirmasiUser: (u: string) => `Remove ${u} from your chat list? Messages are kept.`,
    mengedit: "Editing message",
    diedit: "edited",
    stiker: "Stickers",
    menu: "Menu",
    bintangi: "Star (important)",
    hapusBintang: "Remove star",
    penting: "Important",
  },
};

function jam(ts: number) {
  return new Date(ts).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

// true kalau pesan hanya berisi 1-3 emoji (ditampilkan besar seperti stiker)
function hanyaEmoji(s: string) {
  const x = s.trim();
  if (!x || x.length > 12) return false;
  const tanpaEmoji = x.replace(/\p{Extended_Pictographic}|\u200d|\ufe0f/gu, "");
  return tanpaEmoji.length === 0;
}

type ItemMenu = { label: string; onClick: () => void; bahaya?: boolean };

function MenuTitikTiga({
  id,
  terbuka,
  setTerbuka,
  items,
  label,
}: {
  id: string;
  terbuka: string | null;
  setTerbuka: (v: string | null) => void;
  items: ItemMenu[];
  label: string;
}) {
  const buka = terbuka === id;
  return (
    <div className={styles.menuWrap} onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        className={styles.tombolTitik}
        aria-label={label}
        aria-expanded={buka}
        onClick={() => setTerbuka(buka ? null : id)}
      >
        ⋮
      </button>
      {buka && (
        <div className={styles.menuPopup} role="menu">
          {items.map((it) => (
            <button
              key={it.label}
              type="button"
              role="menuitem"
              className={`${styles.menuItem} ${it.bahaya ? styles.menuBahaya : ""}`}
              onClick={() => {
                setTerbuka(null);
                it.onClick();
              }}
            >
              {it.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ChatPage() {
  const router = useRouter();
  const { t: tf } = useForumContent();
  const lang = tf("id", "en") as Bahasa;

  const t = teks[lang];

  const [percakapan, setPercakapan] = useState<Percakapan[]>([]);
  const [aktif, setAktif] = useState<string | null>(null);
  const [pesan, setPesan] = useState<Pesan[]>([]);
  const [isiPesan, setIsiPesan] = useState("");
  const [cari, setCari] = useState("");
  const [hasil, setHasil] = useState<Pengguna[]>([]);
  const [menuBuka, setMenuBuka] = useState<string | null>(null);
  const [editId, setEditId] = useState<number | null>(null);
  const [tampilStiker, setTampilStiker] = useState(false);
  const [bintang, setBintang] = useState<string[]>([]);
  const [disembunyi, setDisembunyi] = useState<Record<string, number>>({});
  const akhirPesan = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const muatPercakapan = async () => {
    try {
      const res = await fetch("/api/chat/messages", { cache: "no-store" });
      if (res.status === 401) return router.push("/login");
      if (!res.ok) return;
      const data = await res.json();
      setPercakapan(data.conversations ?? []);
    } catch {}
  };

  const muatPesan = async (lawan: string) => {
    try {
      const res = await fetch(`/api/chat/messages?with=${encodeURIComponent(lawan)}`, {
        cache: "no-store",
      });
      if (res.status === 401) return router.push("/login");
      if (!res.ok) return;
      const data = await res.json();
      setPesan(data.messages ?? []);
    } catch {}
  };

  useEffect(() => {
    muatPercakapan();
    const id = setInterval(muatPercakapan, 4000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!aktif) {
      setPesan([]);
      return;
    }
    muatPesan(aktif);
    const id = setInterval(() => muatPesan(aktif), 3000);
    return () => clearInterval(id);
  }, [aktif]);

  useEffect(() => {
    const q = cari.trim();
    if (!q) {
      setHasil([]);
      return;
    }
    const id = setTimeout(async () => {
      try {
        const res = await fetch(`/api/chat/users?q=${encodeURIComponent(q)}`);
        if (res.status === 401) return router.push("/login");
        if (res.ok) setHasil(await res.json());
      } catch {}
    }, 250);
    return () => clearTimeout(id);
  }, [cari]);

  // scroll ke bawah hanya saat jumlah pesan bertambah / ganti percakapan
  useEffect(() => {
    akhirPesan.current?.scrollIntoView({ behavior: "smooth" });
  }, [pesan.length, aktif]);

  // tutup menu titik 3 saat klik di luar
  useEffect(() => {
    if (!menuBuka) return;
    const tutup = () => setMenuBuka(null);
    document.addEventListener("click", tutup);
    return () => document.removeEventListener("click", tutup);
  }, [menuBuka]);

  // muat daftar bintang dari localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem("forumly-chat-bintang");
      if (raw) setBintang(JSON.parse(raw));
      const sembunyi = localStorage.getItem("forumly-chat-disembunyi");
      if (sembunyi) setDisembunyi(JSON.parse(sembunyi));
    } catch {}
  }, []);

  const toggleBintang = (username: string) => {
    setBintang((prev) => {
      const baru = prev.includes(username)
        ? prev.filter((u) => u !== username)
        : [...prev, username];
      try {
        localStorage.setItem("forumly-chat-bintang", JSON.stringify(baru));
      } catch {}
      return baru;
    });
  };

  const pilih = (username: string) => {
    setAktif(username);
    setCari("");
    setEditId(null);
    setIsiPesan("");
    setTampilStiker(false);
  };

  const kirimTeks = async (isi: string) => {
    if (!aktif) return false;
    try {
      const res = await fetch("/api/chat/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to: aktif, text: isi }),
      });
      if (res.status === 401) {
        router.push("/login");
        return false;
      }
      return res.ok;
    } catch {
      return false;
    }
  };

  const kirim = async (e: FormEvent) => {
    e.preventDefault();
    const isi = isiPesan.trim();
    if (!aktif || !isi) return;

    // mode edit
    if (editId !== null) {
      try {
        const res = await fetch("/api/chat/messages", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: editId, text: isi }),
        });
        if (res.status === 401) return router.push("/login");
        if (!res.ok) return;
        setEditId(null);
        setIsiPesan("");
        await muatPesan(aktif);
        await muatPercakapan();
      } catch {}
      return;
    }

    if (!(await kirimTeks(isi))) return;
    setIsiPesan("");
    await muatPesan(aktif);
    await muatPercakapan();
  };

  const kirimStiker = async (emoji: string) => {
    if (!aktif) return;
    setTampilStiker(false);
    if (!(await kirimTeks(emoji))) return;
    await muatPesan(aktif);
    await muatPercakapan();
  };

  const mulaiEdit = (p: Pesan) => {
    setEditId(p.id);
    setIsiPesan(p.text);
    setTampilStiker(false);
    inputRef.current?.focus();
  };

  const batalEdit = () => {
    setEditId(null);
    setIsiPesan("");
  };

  const hapusPesan = async (p: Pesan) => {
    if (!aktif || !confirm(t.konfirmasiPesan)) return;
    try {
      const res = await fetch("/api/chat/messages", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: p.id }),
      });
      if (res.status === 401) return router.push("/login");
      if (!res.ok) return;
      if (editId === p.id) batalEdit();
      await muatPesan(aktif);
      await muatPercakapan();
    } catch {}
  };

  const hapusPercakapan = async () => {
    if (!aktif || !confirm(`${t.konfirmasiChat} ${aktif}?`)) return;
    try {
      const res = await fetch("/api/chat/messages", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ with: aktif }),
      });
      if (res.status === 401) return router.push("/login");
      if (!res.ok) return;
      setPesan([]);
      setAktif(null);
      batalEdit();
      await muatPercakapan();
    } catch {}
  };

  // hapus user dari daftar chat (pesan di server tetap ada);
  // muncul lagi otomatis kalau ada pesan baru
  const hapusUser = () => {
    if (!aktif || !confirm(t.konfirmasiUser(aktif))) return;
    const baru = { ...disembunyi, [aktif]: Date.now() };
    setDisembunyi(baru);
    try {
      localStorage.setItem("forumly-chat-disembunyi", JSON.stringify(baru));
    } catch {}
    setAktif(null);
    batalEdit();
  };

  const mencari = cari.trim().length > 0;
  const urut = percakapan
    .filter((c) => !(disembunyi[c.partner] && c.createdAt <= disembunyi[c.partner]))
    .sort(
    (a, b) => Number(bintang.includes(b.partner)) - Number(bintang.includes(a.partner))
  );

  return (
    <div className={styles.halaman} translate="no">
      <div className={styles.wadah}>
        <aside className={styles.daftarKontak}>
          <h2 className={styles.judul}>{t.judul}</h2>
          <input
            className={styles.cari}
            placeholder={t.cari}
            value={cari}
            onChange={(e) => setCari(e.target.value)}
          />

          {mencari &&
            hasil.map((u) => (
              <button
                key={u.username}
                className={styles.kontak}
                onClick={() => pilih(u.username)}
              >
                <div className={styles.avatar}>{u.username.charAt(0).toUpperCase()}</div>
                <div className={styles.infoKontak}>
                  <b>{u.username}</b>
                  <span>{t.mulaiChat}</span>
                </div>
              </button>
            ))}

          {mencari && hasil.length === 0 && (
            <p className={styles.kosong}>{t.tidakDitemukan}</p>
          )}

          {!mencari &&
            urut.map((c) => (
              <button
                key={c.partner}
                className={`${styles.kontak} ${c.partner === aktif ? styles.aktif : ""}`}
                onClick={() => pilih(c.partner)}
              >
                <div className={styles.avatar}>{c.partner.charAt(0).toUpperCase()}</div>
                <div className={styles.infoKontak}>
                  <b>
                    {c.partner}
                    {bintang.includes(c.partner) && (
                      <span className={styles.bintang} title={t.penting}> ★</span>
                    )}
                  </b>
                  <span>{c.text}</span>
                </div>
              </button>
            ))}

          {!mencari && urut.length === 0 && (
            <p className={styles.kosong}>{t.kosongDaftar}</p>
          )}
        </aside>

        <section className={styles.panelChat}>
          {aktif && (
            <header className={styles.header}>
              <div className={styles.avatar}>{aktif.charAt(0).toUpperCase()}</div>
              <b>
                {aktif}
                {bintang.includes(aktif) && (
                  <span className={styles.bintang} title={t.penting}> ★</span>
                )}
              </b>
              <div className={styles.headerMenu}>
                <MenuTitikTiga
                  id="header"
                  terbuka={menuBuka}
                  setTerbuka={setMenuBuka}
                  label={t.menu}
                  items={[
                    {
                      label: bintang.includes(aktif) ? t.hapusBintang : t.bintangi,
                      onClick: () => toggleBintang(aktif),
                    },
                    { label: t.hapusChat, onClick: hapusPercakapan, bahaya: true },
                    { label: `${t.hapus} ${aktif}`, onClick: hapusUser, bahaya: true },
                  ]}
                />
              </div>
            </header>
          )}

          <div className={styles.isiPesan}>
            {!aktif && <p className={styles.kosong}>{t.pilih}</p>}

            {aktif && pesan.length === 0 && (
              <p className={styles.kosong}>{t.mulai}</p>
            )}

            {pesan.map((p) => {
              const stiker = hanyaEmoji(p.text);
              return (
                <div
                  key={p.id}
                  className={`${styles.bubble} ${p.mine ? styles.saya : styles.lawan} ${
                    stiker ? styles.bubbleStiker : ""
                  }`}
                >
                  {p.mine && (
                    <div className={styles.menuPesan}>
                      <MenuTitikTiga
                        id={`pesan-${p.id}`}
                        terbuka={menuBuka}
                        setTerbuka={setMenuBuka}
                        label={t.menu}
                        items={[
                          // stiker/emoji tidak perlu diedit
                          ...(stiker ? [] : [{ label: t.edit, onClick: () => mulaiEdit(p) }]),
                          { label: t.hapus, onClick: () => hapusPesan(p), bahaya: true },
                        ]}
                      />
                    </div>
                  )}
                  <p className={stiker ? styles.teksStiker : undefined}>{p.text}</p>
                  <span className={styles.waktu}>
                    {jam(p.createdAt)}
                    {p.edited ? ` · ${t.diedit}` : ""}
                  </span>
                </div>
              );
            })}
            <div ref={akhirPesan} />
          </div>

          {aktif && (
            <>
              {tampilStiker && (
                <div className={styles.panelStiker} aria-label={t.stiker}>
                  {STIKER.map((s) => (
                    <button
                      key={s}
                      type="button"
                      className={styles.stikerBtn}
                      onClick={() => kirimStiker(s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}

              {editId !== null && (
                <div className={styles.infoEdit}>
                  <span>{t.mengedit}</span>
                  <button type="button" onClick={batalEdit}>
                    {t.batal}
                  </button>
                </div>
              )}

              <form className={styles.formKirim} onSubmit={kirim}>
                <button
                  type="button"
                  className={styles.tombolStiker}
                  aria-label={t.stiker}
                  aria-pressed={tampilStiker}
                  onClick={() => setTampilStiker((v) => !v)}
                >
                  😊
                </button>
                <input
                  ref={inputRef}
                  className={styles.inputPesan}
                  placeholder={t.tulis}
                  value={isiPesan}
                  onChange={(e) => setIsiPesan(e.target.value)}
                />
                <button type="submit" className={styles.tombolKirim}>
                  {editId !== null ? t.simpan : t.kirim}
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
}