import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { COOKIE_NAME, createSessionToken, sessionCookieOptions } from "@/lib/session";

export const runtime = "nodejs";

const USERNAME_RE = /^[A-Za-z0-9_.]{3,20}$/;

export async function POST(req: Request) {
  let body: { username?: unknown; password?: unknown };
  try { body = await req.json(); } catch { body = {}; }
  const username = typeof body.username === "string" ? body.username.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!USERNAME_RE.test(username)) {
    return NextResponse.json(
      { error: "Username 3–20 karakter: huruf, angka, titik, atau garis bawah." },
      { status: 400 }
    );
  }
  if (password.length < 6 || password.length > 128) {
    return NextResponse.json({ error: "Password minimal 6 karakter." }, { status: 400 });
  }

  let id: number;
  try {
    const r = db.prepare("INSERT INTO users (username,password_hash,created_at) VALUES (?,?,?)")
      .run(username, hashPassword(password), Date.now());
    id = Number(r.lastInsertRowid);
  } catch (e) {
    // username column is UNIQUE (case-insensitive)
    if (String((e as Error).message).includes("UNIQUE")) {
      return NextResponse.json({ error: "Username sudah dipakai." }, { status: 409 });
    }
    throw e;
  }

  // Log the new user in right away.
  const res = NextResponse.json({ ok: true, username });
  res.cookies.set(COOKIE_NAME, await createSessionToken(id), sessionCookieOptions());
  return res;
}
