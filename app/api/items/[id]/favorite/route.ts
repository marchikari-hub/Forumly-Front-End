import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getUser, unauthorized } from "@/lib/auth";
import { findItemId, notFound } from "@/lib/validate";

// Toggle favorite on a post. `id` is the numeric item id, or the post's
// source id (e.g. "post-1") for posts that come from the static feed.
function resolvePostId(raw: string): number | null {
  if (/^\d+$/.test(raw)) return findItemId(raw, "posts");
  const row = db.prepare("SELECT id FROM items WHERE source_id = ? AND category = 'posts'").get(raw) as
    | { id: number }
    | undefined;
  return row?.id ?? null;
}

export async function POST(_: Request, { params }: { params: { id: string } }) {
  const me = await getUser();
  if (!me) return unauthorized();

  const id = resolvePostId(params.id);
  if (id === null) return notFound();

  const has = db.prepare("SELECT 1 FROM favorites WHERE user=? AND item_id=?").get(me, id);
  if (has) db.prepare("DELETE FROM favorites WHERE user=? AND item_id=?").run(me, id);
  else db.prepare("INSERT INTO favorites (user,item_id,created_at) VALUES (?,?,?)").run(me, id, Date.now());
  return NextResponse.json({ ok: true, favorited: !has });
}
