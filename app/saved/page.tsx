"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Item } from "@/lib/types";
import { useForumContent } from "../components/ForumContent";
import "../search/search.css";

export default function SavedPage() {
  const router = useRouter();
  const { t, lang } = useForumContent();
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const res = await fetch("/api/favorites", { cache: "no-store" });
    if (res.status === 401) return router.push("/login");
    const data = await res.json();
    setItems(data.items);
    setLoading(false);
  }, [router]);

  useEffect(() => {
    load();
  }, [load]);

  const unfavorite = async (it: Item) => {
    const res = await fetch(`/api/items/${it.id}/favorite`, { method: "POST" });
    if (res.status === 401) return router.push("/login");
    load();
  };

  const titleOf = (it: Item) => (lang === "en" ? it.titleEn : it.title);
  const metaOf = (it: Item) => (lang === "en" ? it.metaEn : it.meta);
  const contentOf = (it: Item) => (lang === "en" ? it.contentEn : it.content);

  return (
    <div className="fm-page">
      <main className="sr-container">
        <h2 className="feed-title">{t("Postingan Tersimpan", "Saved Posts")}</h2>

        {!loading && items.length === 0 && (
          <p className="sr-no-results show">
            {t(
              "Belum ada postingan favorit. Tekan ☆ Favorit pada sebuah postingan untuk menyimpannya.",
              "No favorites yet. Press ☆ Favorite on a post to save it."
            )}
          </p>
        )}

        <div className="sr-results">
          {items.map((it) => (
            <div key={it.id} className="sr-card">
              <div className="sr-card-header">
                <span className="sr-subreddit">{it.community}</span>
                <span className="sr-author"> • {metaOf(it).trim()}</span>
              </div>
              <h3 className="sr-title">{titleOf(it)}</h3>
              <p className="sr-snippet">
                {contentOf(it)}
                {it.imageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={it.imageUrl} alt={titleOf(it)} />
                )}
                {it.videoUrl && <video controls preload="metadata" src={it.videoUrl} />}
                {it.hasMedia &&
                  (it.mediaType?.startsWith("video/") ? (
                    <video controls preload="metadata" src={`/api/media/${it.id}`} />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={`/api/media/${it.id}`} alt={it.mediaName || it.title} />
                  ))}
              </p>
              <div className="sr-card-footer">
                <button type="button" className="btn-action active" onClick={() => unfavorite(it)}>
                  ★ {t("Hapus dari favorit", "Remove from favorites")}
                </button>
                <button
                  type="button"
                  className="btn-action"
                  onClick={() => router.push("/search?q=" + encodeURIComponent(it.title))}
                >
                  {t("Buka post", "Open post")}
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
