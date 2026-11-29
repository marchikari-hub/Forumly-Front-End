import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

function ago(ms: number, en: boolean): string {
  const m = Math.max(0, Math.floor((Date.now() - ms) / 60000));
  if (m < 1) return en ? "just now" : "baru saja";
  if (m < 60) return en ? `${m} min ago` : `${m} menit lalu`;
  const h = Math.floor(m / 60);
  if (h < 24) return en ? `${h} hours ago` : `${h} jam lalu`;
  const d = Math.floor(h / 24);
  return en ? `${d} days ago` : `${d} hari lalu`;
}

export async function GET() {
  const rows = db
    .prepare(
      `SELECT i.id, i.community, i.author, i.title, i.content, i.kind, i.media_type, i.created_at,
        (SELECT COUNT(*) FROM reactions r WHERE r.item_id=i.id AND r.type='like') AS likes,
        (SELECT COUNT(*) FROM reactions r WHERE r.item_id=i.id AND r.type='dislike') AS dislikes
       FROM items i
       WHERE i.category = 'posts' AND i.source_id IS NULL
       ORDER BY i.created_at DESC, i.id DESC
       LIMIT 100`
    )
    .all() as any[];

  return NextResponse.json(
    rows.map((r) => {
      const media = r.media_type ? `/api/media/${r.id}` : undefined;
      const isVideo = String(r.media_type || "").startsWith("video/");
      return {
        id: `db-${r.id}`,
        author: r.author || "Anonim",
        timeId: ago(r.created_at, false),
        timeEn: ago(r.created_at, true),
        genreSlug: "",
        genreId: r.community,
        genreEn: r.community,
        titleId: r.title,
        titleEn: r.title,
        excerptId: r.kind === "media" ? "" : r.content,
        excerptEn: r.kind === "media" ? "" : r.content,
        imageUrl: media && !isVideo ? media : undefined,
        videoUrl: media && isVideo ? media : undefined,
        likes: r.likes,
        dislikes: r.dislikes,
        comments: [],
      };
    })
  );
}