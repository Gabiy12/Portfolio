import { getStorage } from "firebase-admin/storage";
import { firebase } from "@/lib/server";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!/^[a-f0-9-]{36}\.(jpg|png|webp|pdf|mp4)$/.test(id))
    return new Response(null, { status: 404 });
  try {
    const f = getStorage(firebase())
      .bucket()
      .file("published/" + id);
    const [meta] = await f.getMetadata();
    const [bytes] = await f.download();
    return new Response(new Uint8Array(bytes), {
      headers: {
        "Content-Type": meta.contentType ?? "application/octet-stream",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public,max-age=31536000,immutable",
        "Content-Security-Policy": "sandbox",
      },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}
