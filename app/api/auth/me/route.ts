import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

// Who is logged in? Never 401, so the sidebar can call it freely.
// -> { username: string | null, email: string | null, createdAt: number | null }
export async function GET() {
  const username = await getUser();
  if (!username) return NextResponse.json({ username: null, email: null, createdAt: null });
  const row = db.prepare("SELECT email, created_at FROM users WHERE username = ?").get(username) as
    | { email: string | null; created_at: number | null }
    | undefined;
  return NextResponse.json({ username, email: row?.email ?? null, createdAt: row?.created_at ?? null });
}
