"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { Comment, CommentHit, Item, UserHit } from "@/lib/types";
import { useForumContent } from "../components/ForumContent";
import "./search.css";

type Tab = "all" | "posts" | "community" | "comments" | "users";
type Sort = "newest" | "oldest" | "popular" | "commented" | "az" | "mostPosts" | "mostComments";

function SearchView() {
  const router = useRouter();
  const { t, lang } = useForumContent();
  const q = (useSearchParams().get("q") || "").trim();
  const [input, setInput] = useState(q);
  const [items, setItems] = useState<Item[]>([]);
  const [users, setUsers] = useState<UserHit[]>([]);
  const [commentHits, setCommentHits] = useState<CommentHit[]>([]);
  const [tab, setTab] = useState<Tab>("all");
  const [thread, setThread] = useState<Item | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [text, setText] = useState("");
  const [reportItem, setReportItem] = useState<Item | null>(null);
  const [reason, setReason] = useState("spam");
  const [toast, setToast] = useState("");
  const [sort, setSort] = useState<Sort>("newest");
  const [editItem, setEditItem] = useState<Item | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/search?q=" + encodeURIComponent(q), { cache: "no-store" });
    const data = await res.json();
    setItems(data.items);
    setUsers(data.users);
    setCommentHits(data.comments);
  }, [q]);

  useEffect(() => {
    setInput(q);
    load();
  }, [q, load]);

  const post = async (url: string, body?: unknown) => {
    const res = await fetch(url, { method: "POST", body: body ? JSON.stringify(body) : undefined });
    if (res.status === 401) router.push("/login");
    return res;
  };

  const react = async (it: Item, type: "like" | "dislike") => {
    await post(`/api/items/${it.id}/react`, { type });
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

  const showToast = (message: string) => {
    setToast(message);
    setTimeout(() => setToast(""), 2500);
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
    if (!res.ok) return alert((await res.json()).error || t("Gagal menyimpan perubahan.", "Failed to save changes."));
    setEditItem(null);
    showToast(t("Postingan berhasil diperbarui.", "Post updated."));
    load();
  };

  const deletePost = async (it: Item) => {
    if (!confirm(t("Hapus postingan ini? Tindakan ini tidak bisa dibatalkan.", "Delete this post? This cannot be undone."))) return;
    const res = await fetch(`/api/posts/${it.id}`, { method: "DELETE" });
    if (res.status === 401) return router.push("/login");
    if (!res.ok) return alert((await res.json()).error || t("Gagal menghapus postingan.", "Failed to delete post."));
    showToast(t("Postingan berhasil dihapus.", "Post deleted."));
    load();
  };

  const sendReport = async () => {
    if (!reportItem) return;
    await post(`/api/items/${reportItem.id}/report`, { reason });
    setReportItem(null);
    showToast(t("Laporan berhasil dikirim.", "Report submitted."));
  };

  const favorite = async (it: Item) => {
    await post(`/api/items/${it.id}/favorite`);
    load();
  };

  const join = async (it: Item) => {
    await post(`/api/items/${it.id}/join`);
    load();
  };

  const countOf = (c: Item["category"]) => items.filter((i) => i.category === c).length;
  const tabs: [Tab, string, number][] = [
    ["all", t("Semua", "All"), items.length + commentHits.length + users.length],
    ["posts", t("Postingan", "Posts"), countOf("posts")],
    ["community", t("Komunitas", "Communities"), countOf("community")],
    ["comments", t("Komentar", "Comments"), commentHits.length],
    ["users", t("Pengguna", "Users"), users.length],
  ];

  const filteredItems =
    tab === "all" ? items : tab === "posts" || tab === "community" ? items.filter((i) => i.category === tab) : [];

  // Opsi urutan menyesuaikan tab yang sedang aktif.
  const sortOptions: [Sort, string][] =
    tab === "users"
      ? [
          ["az", t("Nama A–Z", "Name A–Z")],
          ["mostPosts", t("Terbanyak postingan", "Most posts")],
          ["mostComments", t("Terbanyak komentar", "Most comments")],
        ]
      : tab === "comments"
        ? [
            ["newest", t("Terbaru", "Newest")],
            ["oldest", t("Terlama", "Oldest")],
            ["az", t("Penulis A–Z", "Author A–Z")],
          ]
        : tab === "community"
          ? [
              ["newest", t("Terbaru", "Newest")],
              ["az", t("Nama A–Z", "Name A–Z")],
            ]
          : [
              ["newest", t("Terbaru", "Newest")],
              ["popular", t("Terpopuler", "Most liked")],
              ["commented", t("Terbanyak komentar", "Most commented")],
            ];
  // Kalau opsi yang dipilih tidak ada di tab ini, pakai opsi pertama.
  const activeSort: Sort = sortOptions.some(([k]) => k === sort) ? sort : sortOptions[0][0];

  const sortKey = (it: Item) =>
    it.category === "community" ? it.community : lang === "en" ? it.titleEn : it.title;

  const shownItems = [...filteredItems].sort((a, b) => {
    if (activeSort === "popular") return b.likes - a.likes;
    if (activeSort === "commented") return b.commentCount - a.commentCount;
    if (activeSort === "az") return sortKey(a).localeCompare(sortKey(b));
    return 0; // "newest": urutan dari server sudah terbaru dulu
  });

  const shownComments = [...commentHits].sort((a, b) =>
    activeSort === "oldest"
      ? a.id - b.id
      : activeSort === "az"
        ? a.author.localeCompare(b.author)
        : b.id - a.id
  );

  const shownUsers = [...users].sort((a, b) =>
    activeSort === "mostPosts"
      ? b.posts - a.posts
      : activeSort === "mostComments"
        ? b.comments - a.comments
        : a.username.localeCompare(b.username)
  );

  const showComments = tab === "all" || tab === "comments";
  const showUsers = tab === "all" || tab === "users";
  const isEmpty =
    shownItems.length === 0 &&
    (!showComments || commentHits.length === 0) &&
    (!showUsers || users.length === 0);

  const titleOf = (it: Item) => (lang === "en" ? it.titleEn : it.title);
  const metaOf = (it: Item) => (lang === "en" ? it.metaEn : it.meta);

  const body = (it: Item) => {
    const content = lang === "en" ? it.contentEn : it.content;
    if (it.imageUrl) {
      return (
        <>
          {content}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={it.imageUrl} alt={titleOf(it)} />
        </>
      );
    }
    if (it.videoUrl) {
      return (
        <>
          {content}
          <video controls preload="metadata" src={it.videoUrl} />
        </>
      );
    }
    if (it.hasMedia) {
      return it.mediaType?.startsWith("video/") ? (
        <video controls preload="metadata" src={`/api/media/${it.id}`} />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/api/media/${it.id}`} alt={it.mediaName || it.title} />
      );
    }
    if (it.kind === "link" && /^https?:\/\/\S+$/i.test(it.content)) {
      return <a href={it.content} target="_blank" rel="noopener noreferrer">{it.content}</a>;
    }
    return content;
  };

  const viewPost = (title: string) => {
    setTab("posts");
    router.push("/search?q=" + encodeURIComponent(title));
  };

  return (
    <div className="fm-page">
      <main className="sr-container">
        <form
          className="sr-search-form"
          onSubmit={(e) => {
            e.preventDefault();
            router.push("/search?q=" + encodeURIComponent(input.trim()));
          }}
        >
          <input
            className="sr-search-input"
            name="q"
            placeholder={t("Cari post, komunitas, komentar, atau pengguna...", "Search posts, communities, comments, or users...")}
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button type="submit" className="sr-search-btn">{t("Cari", "Search")}</button>
        </form>

        <div className="sr-filter-tabs">
          {tabs.map(([key, label, n]) => (
            <button key={key} type="button" className={`sr-tab${tab === key ? " active" : ""}`} onClick={() => setTab(key)}>
              {label} ({n})
            </button>
          ))}
        </div>

        <div className="sr-sort-row">
          <label htmlFor="sr-sort">{t("Urutkan", "Sort by")}</label>
          <select id="sr-sort" className="sr-sort-select" value={activeSort} onChange={(e) => setSort(e.target.value as Sort)}>
            {sortOptions.map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </div>

        <div className="sr-results">
          {shownItems.map((it) => (
            <div key={it.id} className="sr-card">
              <div className="sr-card-header">
                <span className="sr-subreddit">{it.community}</span>
                <span className="sr-author">{" "}• {metaOf(it).trim()}</span>
              </div>
              <h3 className="sr-title">{titleOf(it)}</h3>
              <p className="sr-snippet">{body(it)}</p>
              <div className="sr-card-footer">
                {it.category === "community" ? (
                  <button type="button" className="sr-join-btn" onClick={() => join(it)}>
                    {it.joined ? t("Bergabung", "Joined") : t("Gabung", "Join")}
                  </button>
                ) : (
                  <>
                    <button type="button" className={`btn-action btn-like${it.liked ? " active" : ""}`} onClick={() => react(it, "like")}>
                      ♥ {t("Suka", "Like")} ({it.likes})
                    </button>
                    <button type="button" className={`btn-action btn-dislike${it.disliked ? " active" : ""}`} onClick={() => react(it, "dislike")}>
                      {t("Tidak Suka", "Dislike")} ({it.dislikes})
                    </button>
                    {it.category === "posts" && (
                      <button type="button" className="btn-action btn-comment" onClick={() => openThread(it)}>
                        {t("Komentar", "Comments")} ({it.commentCount})
                      </button>
                    )}
                    {it.category === "posts" && (
                      <button type="button" className={`btn-action btn-fav${it.favorited ? " active" : ""}`} onClick={() => favorite(it)}>
                        {it.favorited ? `★ ${t("Tersimpan", "Saved")}` : `☆ ${t("Favorit", "Favorite")}`}
                      </button>
                    )}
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
                  </>
                )}
              </div>
            </div>
          ))}

          {showComments &&
            shownComments.map((c) => (
              <div key={`c-${c.id}`} className="sr-card">
                <div className="sr-card-header">
                  <span className="sr-subreddit">{c.author}</span>
                  <span className="sr-author">{" "}• {t("komentar di", "comment on")} &quot;{c.postTitle}&quot;</span>
                </div>
                <p className="sr-snippet">{c.text}</p>
                <div className="sr-card-footer">
                  <button type="button" className="sr-join-btn" onClick={() => viewPost(c.postTitle)}>
                    {t("Lihat post", "View post")}
                  </button>
                </div>
              </div>
            ))}

          {showUsers &&
            shownUsers.map((u) => (
              <div key={u.username} className="sr-card">
                <div className="sr-card-header">
                  <span className="sr-subreddit">u/{u.username}</span>
                </div>
                <p className="sr-snippet">
                  {u.posts} {t("postingan", "posts")} • {u.comments} {t("komentar", "comments")}
                </p>
                <div className="sr-card-footer">
                  <button type="button" className="sr-join-btn" onClick={() => viewPost(u.username)}>
                    {t("Lihat post", "View posts")}
                  </button>
                </div>
              </div>
            ))}
        </div>

        <p className={`sr-no-results${isEmpty ? " show" : ""}`}>{t("Tidak ada hasil yang cocok.", "No matching results.")}</p>
      </main>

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

      <div className={`sr-modal${reportItem ? " show" : ""}`} onClick={(e) => e.target === e.currentTarget && setReportItem(null)}>
        <div className="sr-modal-card">
          <div className="sr-modal-header">
            <h3>{t("Laporkan Konten", "Report Content")}</h3>
            <button type="button" onClick={() => setReportItem(null)}>&times;</button>
          </div>
          <p>
            {reportItem
              ? `${t("Laporkan", "Report")}: ${titleOf(reportItem)}`
              : t("Pilih alasan melaporkan:", "Choose a reason:")}
          </p>
          <select className="sr-report-select" value={reason} onChange={(e) => setReason(e.target.value)}>
            <option value="spam">{t("Spam / Penipuan", "Spam / Scam")}</option>
            <option value="hate">{t("Ujaran Kebencian / SARA", "Hate Speech")}</option>
            <option value="inappropriate">{t("Konten Tidak Layak", "Inappropriate Content")}</option>
          </select>
          <button type="button" className="sr-report-submit" onClick={sendReport}>{t("Kirim Laporan", "Submit Report")}</button>
        </div>
      </div>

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

export default function SearchPage() {
  return (
    <Suspense>
      <SearchView />
    </Suspense>
  );
}