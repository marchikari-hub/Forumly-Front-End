import { db } from "@/lib/db";

export function GET(req: Request, { params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) return new Response("Not found", { status: 404 });

  const r = db.prepare("SELECT media, media_type FROM items WHERE id=?").get(id) as
    | { media: Buffer | null; media_type: string | null }
    | undefined;
  if (!r?.media) return new Response("Not found", { status: 404 });

  const buf = new Uint8Array(r.media);
  const total = buf.length;
  const type = r.media_type || "application/octet-stream";
  const base = {
    "Content-Type": type,
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=31536000, immutable",
  };

  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range") || "");
  if (!m) return new Response(buf, { headers: { ...base, "Content-Length": String(total) } });

  let start = m[1] ? parseInt(m[1], 10) : 0;
  let end = m[2] ? parseInt(m[2], 10) : total - 1;
  if (!m[1] && m[2]) {
    start = Math.max(0, total - parseInt(m[2], 10));
    end = total - 1;
  }
  end = Math.min(end, total - 1);
  if (start > end || start >= total) {
    return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${total}` } });
  }

  return new Response(buf.slice(start, end + 1), {
    status: 206,
    headers: {
      ...base,
      "Content-Range": `bytes ${start}-${end}/${total}`,
      "Content-Length": String(end - start + 1),
    },
  });
}