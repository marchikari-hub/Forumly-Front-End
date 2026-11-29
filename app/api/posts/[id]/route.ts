import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getUser, unauthorized } from "@/lib/auth";
import { findItemId, notFound } from "@/lib/validate";

type PostRow = { author: string | null; kind: string; source_id: string | null };

const forbidden = () => NextResponse.json({ error: "Bukan postinganmu." }, { status: 403 });

function loadOwnedPost(id: number, me: string): PostRow | null {
  const post = db.prepare("SELECT author, kind, source_id FROM items WHERE id = ?").get(id) as PostRow | undefined;
  if (!post || post.source_id !== null || post.author !== me) return null;
  return post;
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const me = await getUser();
  if (!me) return unauthorized();

  const id = findItemId(params.id, "posts");
  if (id === null) return notFound();

  const post = loadOwnedPost(id, me);
  if (!post) return forbidden();

  const body = await req.json();
  const title = String(body.title || "").trim().slice(0, 300);
  if (!title) return NextResponse.json({ error: "Judul wajib diisi." }, { status: 400 });

  if (post.kind === "media") {
    db.prepare("UPDATE items SET title = ? WHERE id = ?").run(title, id);
    return NextResponse.json({ ok: true });
  }

  const content = String(body.content || "").trim();
  if (post.kind === "link" && !/^https?:\/\/\S+$/i.test(content)) {
    return NextResponse.json({ error: "URL tidak valid." }, { status: 400 });
  }

  db.prepare("UPDATE items SET title = ?, content = ? WHERE id = ?").run(title, content, id);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const me = await getUser();
  if (!me) return unauthorized();

  const id = findItemId(params.id, "posts");
  if (id === null) return notFound();

  if (!loadOwnedPost(id, me)) return forbidden();

  db.exec("BEGIN");
  try {
    db.prepare("DELETE FROM comments WHERE item_id = ?").run(id);
    db.prepare("DELETE FROM reactions WHERE item_id = ?").run(id);
    db.prepare("DELETE FROM joined WHERE item_id = ?").run(id);
    db.prepare("DELETE FROM favorites WHERE item_id = ?").run(id);
    db.prepare("DELETE FROM notifications WHERE item_id = ?").run(id);
    db.prepare("DELETE FROM items WHERE id = ?").run(id);
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
  return NextResponse.json({ ok: true });
}