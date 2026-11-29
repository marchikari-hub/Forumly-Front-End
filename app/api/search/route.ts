import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { ITEM_COLUMNS, rowToItem } from "@/lib/items";
import type { CommentHit, Item, UserHit } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const me = (await getUser()) ?? "";
  const q = (new URL(req.url).searchParams.get("q") || "").trim().toLowerCase();
  const like = `%${q.replace(/[\\%_]/g, "\\$&")}%`;

  const rows = db
    .prepare(
      `SELECT ${ITEM_COLUMNS}
       FROM items i
       WHERE (? = '' OR lower(i.title || ' ' || ifnull(i.content,'') || ' ' || ifnull(i.title_en,'') || ' ' || ifnull(i.content_en,'') || ' ' || ifnull(i.community,'') || ' ' || ifnull(i.meta,'')) LIKE ? ESCAPE '\\')
       ORDER BY i.created_at DESC, i.id DESC`
    )
    .all(me, me, me, me, q, like) as any[];

  const items: Item[] = rows.map((r) => rowToItem(r, me));

  const users = db
    .prepare(
      `SELECT u.username,
        (SELECT COUNT(*) FROM items i WHERE i.author = u.username AND i.category = 'posts') AS posts,
        (SELECT COUNT(*) FROM comments c WHERE c.author = u.username) AS comments
       FROM users u
       WHERE (? = '' OR lower(u.username) LIKE ? ESCAPE '\\')
       ORDER BY u.username`
    )
    .all(q, like) as UserHit[];

  const commentRows = db
    .prepare(
      `SELECT c.id, c.author, c.text, i.id AS post_id, i.title AS post_title
       FROM comments c
       JOIN items i ON i.id = c.item_id
       WHERE (? = '' OR lower(c.text || ' ' || c.author) LIKE ? ESCAPE '\\')
       ORDER BY c.created_at DESC, c.id DESC`
    )
    .all(q, like) as any[];

  const comments: CommentHit[] = commentRows.map((c) => ({
    id: c.id,
    author: c.author,
    text: c.text,
    postId: c.post_id,
    postTitle: c.post_title,
  }));

  return NextResponse.json({ items, users, comments });
}