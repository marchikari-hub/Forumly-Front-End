import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getUser, unauthorized } from "@/lib/auth";
import { notify } from "@/lib/notify";

export const dynamic = "force-dynamic";

db.exec(`
  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sender TEXT NOT NULL COLLATE NOCASE,
    receiver TEXT NOT NULL COLLATE NOCASE,
    text TEXT NOT NULL,
    created_at INTEGER NOT NULL
  )
`);

// kolom penanda pesan yang sudah diedit (ditambahkan sekali, aman dijalankan ulang)
{
  const cols = db.prepare("PRAGMA table_info(messages)").all() as { name: string }[];
  if (!cols.some((c) => c.name === "edited")) {
    db.exec("ALTER TABLE messages ADD COLUMN edited INTEGER DEFAULT 0");
  }
}

type Row = {
  id: number;
  sender: string;
  receiver: string;
  text: string;
  created_at: number;
  edited?: number | null;
};

export async function GET(req: Request) {
  const me = await getUser();
  if (!me) return unauthorized();

  const other = new URL(req.url).searchParams.get("with");

  if (other) {
    const rows = db
      .prepare(
        "SELECT id, sender, receiver, text, created_at, edited FROM messages WHERE (sender = ? AND receiver = ?) OR (sender = ? AND receiver = ?) ORDER BY id"
      )
      .all(me, other, other, me) as Row[];
    return NextResponse.json({
      me,
      messages: rows.map((r) => ({
        id: r.id,
        mine: r.sender.toLowerCase() === me.toLowerCase(),
        text: r.text,
        createdAt: r.created_at,
        edited: !!r.edited,
      })),
    });
  }

  const rows = db
    .prepare(
      "SELECT id, sender, receiver, text, created_at FROM messages WHERE sender = ? OR receiver = ? ORDER BY id DESC"
    )
    .all(me, me) as Row[];

  const seen = new Set<string>();
  const conversations: { partner: string; text: string; createdAt: number }[] = [];
  for (const r of rows) {
    const partner = r.sender.toLowerCase() === me.toLowerCase() ? r.receiver : r.sender;
    const key = partner.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    conversations.push({ partner, text: r.text, createdAt: r.created_at });
  }

  return NextResponse.json({ me, conversations });
}

export async function POST(req: Request) {
  const me = await getUser();
  if (!me) return unauthorized();

  const body = await req.json();
  const to = String(body.to || "").trim();
  const text = String(body.text || "").trim().slice(0, 2000);
  if (!to || !text) return NextResponse.json({ error: "empty" }, { status: 400 });

  const target = db.prepare("SELECT username FROM users WHERE username = ?").get(to) as
    | { username: string }
    | undefined;
  if (!target) return NextResponse.json({ error: "user tidak ditemukan" }, { status: 404 });
  if (target.username.toLowerCase() === me.toLowerCase())
    return NextResponse.json({ error: "tidak bisa chat dengan diri sendiri" }, { status: 400 });

    db.prepare("INSERT INTO messages (sender, receiver, text, created_at) VALUES (?,?,?,?)").run(
    me,
    target.username,
    text,
    Date.now()
  );

  const snippet = text.slice(0, 120);
  const existing = db
    .prepare(
      "SELECT id FROM notifications WHERE user = ? AND actor = ? AND type = 'messages' AND is_read = 0"
    )
    .get(target.username, `u/${me}`) as { id: number } | undefined;

  if (existing) {
    db.prepare("UPDATE notifications SET snippet = ?, created_at = ? WHERE id = ?").run(
      snippet,
      Date.now(),
      existing.id
    );
  } else {
    notify({
      to: target.username,
      actor: me,
      icon: "💬",
      message: "sent you a direct message",
      snippet,
      type: "messages",
    });
  }
  return NextResponse.json({ ok: true });
}

// Edit pesan: hanya pengirim yang boleh mengedit pesannya sendiri
export async function PATCH(req: Request) {
  const me = await getUser();
  if (!me) return unauthorized();

  const body = await req.json().catch(() => ({}));
  const id = Number(body.id);
  const text = String(body.text || "").trim().slice(0, 2000);
  if (!Number.isInteger(id) || !text) {
    return NextResponse.json({ error: "data tidak valid" }, { status: 400 });
  }

  const res = db
    .prepare("UPDATE messages SET text = ?, edited = 1 WHERE id = ? AND sender = ?")
    .run(text, id, me);

  if (Number(res.changes) === 0) {
    return NextResponse.json({ error: "pesan tidak ditemukan" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}

// Hapus pesan:
//  - { id }   -> hapus satu pesan (hanya milik sendiri)
//  - { with } -> hapus seluruh percakapan dengan user itu (untuk kedua pihak)
export async function DELETE(req: Request) {
  const me = await getUser();
  if (!me) return unauthorized();

  const body = await req.json().catch(() => ({}));

  if (body.id !== undefined) {
    const id = Number(body.id);
    if (!Number.isInteger(id)) {
      return NextResponse.json({ error: "id tidak valid" }, { status: 400 });
    }
    const res = db.prepare("DELETE FROM messages WHERE id = ? AND sender = ?").run(id, me);
    if (Number(res.changes) === 0) {
      return NextResponse.json({ error: "pesan tidak ditemukan" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  }

  const other = String(body.with || "").trim();
  if (!other) return NextResponse.json({ error: "data tidak valid" }, { status: 400 });

  const res = db
    .prepare(
      "DELETE FROM messages WHERE (sender = ? AND receiver = ?) OR (sender = ? AND receiver = ?)"
    )
    .run(me, other, other, me);

  return NextResponse.json({ ok: true, deleted: Number(res.changes) });
}