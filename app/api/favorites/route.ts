import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getUser, unauthorized } from "@/lib/auth";
import { ITEM_COLUMNS, rowToItem } from "@/lib/items";

export const dynamic = "force-dynamic";

// GET /api/favorites          -> { items }  full posts the user favorited, newest favorite first
// GET /api/favorites?lite=1   -> { ids, sourceIds }  just the keys, for marking buttons in the feed
export async function GET(req: Request) {
  const me = await getUser();
  if (!me) return unauthorized();

  if (new URL(req.url).searchParams.get("lite") === "1") {
    const rows = db
      .prepare("SELECT i.id, i.source_id FROM favorites f JOIN items i ON i.id = f.item_id WHERE f.user = ?")
      .all(me) as { id: number; source_id: string | null }[];
    return NextResponse.json({
      ids: rows.map((r) => r.id),
      sourceIds: rows.flatMap((r) => (r.source_id ? [r.source_id] : [])),
    });
  }

  const rows = db
    .prepare(
      `SELECT ${ITEM_COLUMNS}
       FROM favorites fav JOIN items i ON i.id = fav.item_id
       WHERE fav.user = ?
       ORDER BY fav.created_at DESC`
    )
    .all(me, me, me, me, me);
  return NextResponse.json({ items: rows.map((r) => rowToItem(r, me)) });
}
