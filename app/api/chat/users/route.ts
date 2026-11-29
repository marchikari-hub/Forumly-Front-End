import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getUser, unauthorized } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const me = await getUser();
  if (!me) return unauthorized();

  const q = (new URL(req.url).searchParams.get("q") || "").trim();
  if (!q) return NextResponse.json([]);

  const rows = db
    .prepare(
      "SELECT username FROM users WHERE username != ? AND username LIKE ? ORDER BY username LIMIT 20"
    )
    .all(me, `%${q}%`) as { username: string }[];

  return NextResponse.json(rows.map((r) => ({ username: r.username })));
}