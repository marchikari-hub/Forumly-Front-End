import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const me = await getUser();
  if (!me) return NextResponse.json({ count: 0 });

  const row = db
    .prepare("SELECT COUNT(*) AS c FROM notifications WHERE user = ? AND is_read = 0")
    .get(me) as { c: number };
  return NextResponse.json({ count: row.c });
}