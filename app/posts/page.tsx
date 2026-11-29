"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Comment, Item } from "@/lib/types";
import { useForumContent } from "../components/ForumContent";
import "../search/search.css";

type Tab = "all" | "mine";
type Sort = "newest" | "popular" | "commented";

export default function PostsPage() {
  const router = useRouter();
  const { t, lang } = useForumContent();
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("all");
  const [sort, setSort] = useState<Sort>("newest");
  const [thread, setThread] = useState<Item | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [text, setText] = useState("");
  const [reportItem, setReportItem] = useState<Item | null>(null);
  const [reason, setReason] = useState("spam");
  const [editItem, setEditItem] = useState<Item | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [toast, setToast] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/search?q=", { cache: "no-store" });
    const data = await res.json();
    setItems((data.items as Item[]).filter((i) => i.category === "posts"));
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const showToast = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(""), 2500);
  };

  const post = async (url: string, body?: unknown) => {
    const res = await fetch(url, { method: "POST", body: body ? JSON.stringify(body) : undefined });
    if (res.status === 401) router.push("/login");
    return res;
  };

  const react = async (it: Item, type: "like" | "dislike") => {
    await post(`/api/items/${it.id}/react`, { type });
    load();
  };

  const favorite = async (it: Item) => {
    await post(`/api/items/${it.id}/favorite`);
    load();
  };

  const loadComments = async (id: number) => {
    const res = await fetch(`/api/items/${id}/comments`, { cache: "no-store" });
    setComments(await res.json());
    load();
  };

  const openThread = (it: Item) => {
    setThread(it);
    loadComments(it.id);
  };

  const sendComment = async () => {
    if (!thread || !text.trim()) return;
    await post(`/api/items/${thread.id}/comments`, { text: text.trim() });
    setText("");
    loadComments(thread.id);
  };

  const delComment = async (id: number) => {
    await fetch(`/api/comments/${id}`, { method: "DELETE" });
    if (thread) loadComments(thread.id);
  };

  const sendReport = async () => {
    if (!reportItem) return;
    await post(`/api/items/${reportItem.id}/report`, { reason });
    setReportItem(null);
    showToast(t("Laporan berhasil dikirim.", "Report submitted."));
  };

  const openEdit = (it: Item) => {
    setEditItem(it);
    setEditTitle(it.title);
    setEditContent(it.content);
  };

  const saveEdit = async () => {
    if (!editItem) return;
    const res = await fetch(`/api/posts/${editItem.id}`, {
      method: "PATCH",
      body: JSON.stringify({ title: editTitle, content: editContent }),
    });
    if (res.status === 401) return router.push("/login");
    if (!res.ok)
      return alert((await res.json()).error || t("Gagal menyimpan perubahan.", "Failed to save changes."));
    setEditItem(null);
    showToast(t("Postingan berhasil diperbarui.", "Post updated."));
    load();
  };

  const deletePost = async (it: Item) => {
    if (!confirm(t("Hapus postingan ini? Tindakan ini tidak bisa dibatalkan.", "Delete this post? This cannot be undone.")))
      return;
    const res = await fetch(`/api/posts/${it.id}`, { method: "DELETE" });
    if (res.status === 401) return router.push("/login");
    if (!res.ok)
      return alert((await res.json()).error || t("Gagal menghapus postingan.", "Failed to delete post."));
    showToast(t("Postingan berhasil dihapus.", "Post deleted."));
    load();
  };

  const titleOf = (it: Item) => (lang === "en" ? it.titleEn : it.title);
  const metaOf = (it: Item) => (lang === "en" ? it.metaEn : it.meta);

  const body = (it: Item) => {
    const content = lang === "en" ? it.contentEn : it.content;
    if (it.imageUrl)
      return (
        <>
          {content}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={it.imageUrl} alt={titleOf(it)} />
        </>
      );
    if (it.videoUrl)
      return (
        <>
          {content}
          <video controls preload="metadata" src={it.videoUrl} />
        </>
      );
    if (it.hasMedia)
      return it.mediaType?.startsWith("video/") ? (
        <video controls preload="metadata" src={`/api/media/${it.id}`} />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/api/media/${it.id}`} alt={it.mediaName || it.title} />
      );
    if (it.kind === "link" && /^https?:\/\/\S+$/i.test(it.content))
      return (
        <a href={it.content} target="_blank" rel="noopener noreferrer">
          {it.content}
        </a>
      );
    return content;
  };

  const base = tab === "mine" ? items.filter((i) => i.mine) : items;
  const shown =
    sort === "popular"
      ? [...base].sort((a, b) => b.likes - a.likes)
      : sort === "commented"
        ? [...base].sort((a, b) => b.commentCount - a.commentCount)
        : base;

  return (
    <div className="fm-page">
      <main className="sr-container">
        <h2 className="feed-title">{t("Postingan", "Posts")}</h2>

        <div className="sr-filter-tabs">
          <button type="button" className={`sr-tab${tab === "all" ? " active" : ""}`} onClick={() => setTab("all")}>
            {t("Semua", "All")} ({items.length})
          </button>
          <button type="button" className={`sr-tab${tab === "mine" ? " active" : ""}`} onClick={() => setTab("mine")}>
            {t("Postingan Saya", "My Posts")} ({items.filter((i) => i.mine).length})
          </button>
          <Link href="/create-post" className="sr-tab" style={{ textDecoration: "none", marginLeft: "auto" }}>
            + {t("Buat Post", "Create Post")}
          </Link>
        </div>

        <div className="sr-sort-row">
          <label htmlFor="po-sort">{t("Urutkan", "Sort by")}</label>
          <select id="po-sort" className="sr-sort-select" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
            <option value="newest">{t("Terbaru", "Newest")}</option>
            <option value="popular">{t("Terpopuler", "Most liked")}</option>
            <option value="commented">{t("Terbanyak komentar", "Most commented")}</option>
          </select>
        </div>

        {!loading && shown.length === 0 && (
          <p className="sr-no-results show">
            {tab === "mine"
              ? t("Kamu belum membuat postingan.", "You haven't created any posts yet.")
              : t("Belum ada postingan.", "No posts yet.")}
          </p>
        )}

        <div className="sr-results">
          {shown.map((it) => (
            <div key={it.id} className="sr-card">
              <div className="sr-card-header">
                <span className="sr-subreddit">{it.community}</span>
                <span className="sr-author"> • {metaOf(it).trim()}</span>
              </div>
              <h3 className="sr-title">{titleOf(it)}</h3>
              <p className="sr-snippet">{body(it)}</p>
              <div className="sr-card-footer">
                <button type="button" className={`btn-action btn-like${it.liked ? " active" : ""}`} onClick={() => react(it, "like")}>
                  ♥ {t("Suka", "Like")} ({it.likes})
                </button>
                <button type="button" className={`btn-action btn-dislike${it.disliked ? " active" : ""}`} onClick={() => react(it, "dislike")}>
                  {t("Tidak Suka", "Dislike")} ({it.dislikes})
                </button>
                <button type="button" className="btn-action btn-comment" onClick={() => openThread(it)}>
                  {t("Komentar", "Comments")} ({it.commentCount})
                </button>
                <button type="button" className={`btn-action btn-fav${it.favorited ? " active" : ""}`} onClick={() => favorite(it)}>
                  {it.favorited ? `★ ${t("Tersimpan", "Saved")}` : `☆ ${t("Favorit", "Favorite")}`}
                </button>
                <button type="button" className="btn-action btn-report" onClick={() => setReportItem(it)}>
                  {t("Laporkan", "Report")}
                </button>
                {it.mine && (
                  <>
                    <button type="button" className="btn-action btn-edit" onClick={() => openEdit(it)}>
                      {t("Edit", "Edit")}
                    </button>
                    <button type="button" className="btn-action btn-delete" onClick={() => deletePost(it)}>
                      {t("Hapus", "Delete")}
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Komentar */}
      <div className={`sr-modal${thread ? " show" : ""}`} onClick={(e) => e.target === e.currentTarget && setThread(null)}>
        <div className="sr-modal-card">
          <div className="sr-modal-header">
            <h3>{thread ? titleOf(thread) : ""}</h3>
            <button type="button" onClick={() => setThread(null)}>&times;</button>
          </div>
          <div>
            {comments.length === 0 && <p className="sr-empty-comment">{t("Belum ada komentar.", "No comments yet.")}</p>}
            {comments.map((c) => (
              <div key={c.id} className="sr-comment">
                <strong>{c.author}</strong>
                <p>{c.text}</p>
                {c.mine && (
                  <button type="button" className="sr-comment-del" onClick={() => delComment(c.id)}>
                    {t("Hapus", "Delete")}
                  </button>
                )}
              </div>
            ))}
          </div>
          <div className="sr-comment-form">
            <input
              type="text"
              placeholder={t("Tulis komentar...", "Write a comment...")}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendComment()}
            />
            <button type="button" onClick={sendComment}>{t("Kirim", "Send")}</button>
          </div>
        </div>
      </div>

      {/* Laporkan */}
      <div className={`sr-modal${reportItem ? " show" : ""}`} onClick={(e) => e.target === e.currentTarget && setReportItem(null)}>
        <div className="sr-modal-card">
          <div className="sr-modal-header">
            <h3>{t("Laporkan Konten", "Report Content")}</h3>
            <button type="button" onClick={() => setReportItem(null)}>&times;</button>
          </div>
          <p>{reportItem ? `${t("Laporkan", "Report")}: ${titleOf(reportItem)}` : ""}</p>
          <select className="sr-report-select" value={reason} onChange={(e) => setReason(e.target.value)}>
            <option value="spam">{t("Spam / Penipuan", "Spam / Scam")}</option>
            <option value="hate">{t("Ujaran Kebencian / SARA", "Hate Speech")}</option>
            <option value="inappropriate">{t("Konten Tidak Layak", "Inappropriate Content")}</option>
          </select>
          <button type="button" className="sr-report-submit" onClick={sendReport}>{t("Kirim Laporan", "Submit Report")}</button>
        </div>
      </div>

      {/* Edit */}
      <div className={`sr-modal${editItem ? " show" : ""}`} onClick={(e) => e.target === e.currentTarget && setEditItem(null)}>
        <div className="sr-modal-card">
          <div className="sr-modal-header">
            <h3>{t("Edit Postingan", "Edit Post")}</h3>
            <button type="button" onClick={() => setEditItem(null)}>&times;</button>
          </div>
          <input
            className="sr-edit-input"
            maxLength={300}
            placeholder={t("Judul", "Title")}
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
          />
          {editItem?.kind === "text" && (
            <textarea
              className="sr-edit-textarea"
              placeholder={t("Teks", "Text")}
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
            />
          )}
          {editItem?.kind === "link" && (
            <input
              className="sr-edit-input"
              placeholder="URL (https://...)"
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
            />
          )}
          <div className="sr-edit-actions">
            <button type="button" className="sr-edit-cancel" onClick={() => setEditItem(null)}>{t("Batal", "Cancel")}</button>
            <button type="button" className="sr-edit-save" onClick={saveEdit}>{t("Simpan", "Save")}</button>
          </div>
        </div>
      </div>

      <div className={`sr-toast${toast ? " show" : ""}`}>{toast}</div>
    </div>
  );
}