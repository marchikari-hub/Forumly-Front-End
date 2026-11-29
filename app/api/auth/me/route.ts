import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

// Who is logged in? { username: string | null } - never 401, so the sidebar can call it freely.
export async function GET() {
  return NextResponse.json({ username: await getUser() });
}
