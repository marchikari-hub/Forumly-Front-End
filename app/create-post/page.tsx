"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { useForumContent } from "../components/ForumContent";
import "./create-post.css";

type Tab = "text" | "media" | "link";
const MAX_IMAGE = 10 * 1024 * 1024;
const MAX_VIDEO = 50 * 1024 * 1024;

export default function CreatePostPage() {
  const router = useRouter();
  const { t } = useForumContent();
  const [community, setCommunity] = useState("");
  const [tab, setTab] = useState<Tab>("text");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [link, setLink] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [saving, setSaving] = useState(false);
  const [communities, setCommunities] = useState<string[]>([]);

  useEffect(() => {
    fetch("/api/communities", { cache: "no-store" })
      .then((r) => r.json())
      .then(setCommunities)
      .catch(() => setCommunities([]));
  }, []);

  const pickFile = (f: File | undefined) => {
    setFile(null);
    setPreview("");
    if (!f) return;
    const isImage = f.type.startsWith("image/");
    const isVideo = f.type.startsWith("video/");
    if (!isImage && !isVideo) {
      return alert(t("Hanya file gambar atau video yang bisa diunggah.", "Only image or video files can be uploaded."));
    }
    if (f.size > (isImage ? MAX_IMAGE : MAX_VIDEO)) {
      return alert(
        isImage
          ? t("Ukuran file terlalu besar. Maksimal 10 MB untuk gambar.", "File is too large. Maximum 10 MB for images.")
          : t("Ukuran file terlalu besar. Maksimal 50 MB untuk video.", "File is too large. Maximum 50 MB for videos.")
      );
    }
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!community) return alert(t("Tolong pilih komunitas terlebih dahulu!", "Please choose a community first!"));
    if (tab === "link" && !/^https?:\/\/\S+$/i.test(link.trim())) {
      return alert(t("Masukkan URL yang valid (diawali http:// atau https://).", "Enter a valid URL (starting with http:// or https://)."));
    }
    if (tab === "media" && !file) {
      return alert(t("Pilih gambar atau video terlebih dahulu.", "Choose an image or video first."));
    }

    const fd = new FormData();
    fd.set("community", community);
    fd.set("title", title.trim());
    fd.set("kind", tab);
    fd.set("content", tab === "link" ? link.trim() : tab === "text" ? body : "");
    if (tab === "media" && file) fd.set("file", file);

    setSaving(true);
    const res = await fetch("/api/posts", { method: "POST", body: fd });
    setSaving(false);
    if (res.status === 401) return router.push("/login");
    if (!res.ok) return alert((await res.json()).error || t("Gagal membuat post.", "Failed to create post."));
    alert(t(`Post berhasil dibuat di ${community}!`, `Post created in ${community}!`));
    router.push("/search?q=" + encodeURIComponent(title.trim()));
  };

  const tabs: [Tab, string][] = [
    ["text", t("Postingan", "Post")],
    ["media", t("Gambar & Video", "Images & Video")],
    ["link", t("Tautan", "Link")],
  ];

  return (
    <div className="fm-page">
      <main className="cp-container">
        <h2>{t("Buat postingan", "Create a post")}</h2>

        <div className="cp-select-wrapper">
          <select value={community} onChange={(e) => setCommunity(e.target.value)} required>
            <option value="" disabled>{t("Pilih komunitas", "Choose a community")}</option>
            {communities.map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
        </div>

        <div className="cp-card">
          <div className="cp-tabs">
            {tabs.map(([key, label]) => (
              <button key={key} type="button" className={`cp-tab-btn${tab === key ? " active" : ""}`} onClick={() => setTab(key)}>
                {label}
              </button>
            ))}
          </div>

          <form onSubmit={submit}>
            <div className="cp-form-group">
              <input
                type="text"
                placeholder={t("Judul", "Title")}
                maxLength={300}
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <span className="cp-char-count">{title.length}/300</span>
            </div>

            <div className={`cp-tab-content${tab === "text" ? " active" : ""}`}>
              <textarea placeholder={t("Teks", "Text")} rows={8} value={body} onChange={(e) => setBody(e.target.value)} />
            </div>

            <div className={`cp-tab-content${tab === "media" ? " active" : ""}`}>
              <div className="cp-upload-box">
                <input type="file" accept="image/*,video/*" onChange={(e) => pickFile(e.target.files?.[0])} />
                <p>
                  {t("Seret dan lepas gambar atau video, atau ", "Drag and drop an image or video, or ")}
                  <span>{t("Unggah", "Upload")}</span>
                </p>
                <div id="cp-image-preview">
                  {preview && file?.type.startsWith("image/") && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={preview} alt="Preview" />
                  )}
                  {preview && file?.type.startsWith("video/") && <video muted preload="metadata" src={preview + "#t=0.1"} />}
                </div>
              </div>
            </div>

            <div className={`cp-tab-content${tab === "link" ? " active" : ""}`}>
              <input type="url" placeholder="URL (https://...)" value={link} onChange={(e) => setLink(e.target.value)} />
            </div>

            <div className="cp-form-footer">
              <button type="button" className="cp-cancel-btn" onClick={() => router.back()}>{t("Batal", "Cancel")}</button>
              <button type="submit" className="cp-submit-btn" disabled={saving}>{t("Posting", "Post")}</button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}