import "server-only";
import sharp from "sharp";
import {
  getApps,
  initializeApp,
  applicationDefault,
  cert,
} from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";
import { getStorage } from "firebase-admin/storage";
import { cache } from "react";
import { randomUUID } from "node:crypto";
import { schema } from "./model";
import { seed } from "./seed";
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export function firebase() {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  if (!projectId)
    throw new HttpError(503, "This service is awaiting configuration.");
  return (
    getApps()[0] ??
    initializeApp({
      projectId,
      credential: process.env.FIREBASE_PRIVATE_KEY
        ? cert({
            projectId,
            clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
            privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
          })
        : applicationDefault(),
      storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
    })
  );
}
export const db = () => getFirestore(firebase());
export const content = cache(async () => {
  if (!process.env.FIREBASE_PROJECT_ID) return seed;
  const snap = await db().doc("portfolio/published").get();
  return snap.exists ? schema.parse(snap.get("content")) : seed;
});
export async function admin(req: Request) {
  const token = req.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
  if (!token) throw new HttpError(401, "Please sign in.");
  let uid;
  try {
    uid = (await getAuth(firebase()).verifyIdToken(token, true)).uid;
  } catch {
    throw new HttpError(401, "Your sign-in could not be verified.");
  }
  if (!process.env.ADMIN_UID || uid !== process.env.ADMIN_UID)
    throw new HttpError(403, "Administrator access required.");
}
export const reply = (value: unknown, status = 200) =>
  Response.json(value, { status, headers: { "Cache-Control": "no-store" } });
export function failure(e: unknown) {
  if (e instanceof HttpError) return reply({ error: e.message }, e.status);
  if (e instanceof Error && e.name === "ZodError")
    return reply(
      { error: "Check the required fields and their formats." },
      400,
    );
  console.error(
    "Portfolio request failed",
    e instanceof Error ? e.name : "unknown",
  );
  return reply(
    { error: "The service is unavailable. Please try again later." },
    503,
  );
}
export async function upload(file: File) {
  const types: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "application/pdf": "pdf",
    "video/mp4": "mp4",
  };
  const ext = types[file.type];
  if (!ext || file.size > 10 * 1024 * 1024 || !file.size)
    throw new HttpError(
      400,
      "Choose a JPG, PNG, WebP, PDF or MP4 under 10 MB.",
    );
  let bytes: Buffer = Buffer.from(await file.arrayBuffer());
  const image = file.type.startsWith("image/");
  if (image) {
    try {
      bytes = await sharp(bytes, { limitInputPixels: 48000000 })
        .rotate()
        .resize({
          width: 1800,
          height: 1800,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: 85 })
        .toBuffer();
    } catch {
      throw new HttpError(400, "Choose a valid image under 48 megapixels.");
    }
  }
  const id = randomUUID() + "." + (image ? "webp" : ext);
  await getStorage(firebase())
    .bucket()
    .file("published/" + id)
    .save(bytes, { contentType: image ? "image/webp" : file.type });
  return "/media/" + id;
}
export async function notify(
  transaction: FirebaseFirestore.Transaction,
  id: string,
  kind: string,
) {
  if (process.env.NOTIFY_EMAIL)
    transaction.set(db().doc("mail/" + id), {
      to: [process.env.NOTIFY_EMAIL],
      message: {
        subject: "New portfolio " + kind,
        text:
          "Open the private portfolio dashboard to review the " + kind + ".",
      },
    });
}
