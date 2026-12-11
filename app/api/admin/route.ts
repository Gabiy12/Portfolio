import { admin, db, failure, HttpError, reply, upload } from "@/lib/server";
import { future, schema, slot } from "@/lib/model";
import { seed } from "@/lib/seed";
import { z } from "zod";
export async function GET(req: Request) {
  try {
    await admin(req);
    const [p, s, i, b] = await Promise.all([
      db().doc("portfolio/published").get(),
      db().collection("slots").orderBy("__name__").get(),
      db().collection("inquiries").orderBy("created", "desc").get(),
      db().collection("bookings").orderBy("created", "desc").get(),
    ]);
    return reply({
      content: p.get("content") ?? seed,
      version: p.get("version") ?? 0,
      slots: s.docs.map((x) => x.id),
      inquiries: i.docs.map((x) => ({ id: x.id, ...x.data() })),
      bookings: b.docs.map((x) => ({ id: x.id, ...x.data() })),
    });
  } catch (e) {
    return failure(e);
  }
}
export async function POST(req: Request) {
  try {
    await admin(req);
    if (req.headers.get("content-type")?.includes("multipart/form-data")) {
      const f = (await req.formData()).get("file");
      if (!(f instanceof File)) throw new HttpError(400, "Choose a file.");
      return reply({ url: await upload(f) });
    }
    const v = await req.json();
    if (v.action === "publish") {
      const data = schema.parse(v.content);
      const ref = db().doc("portfolio/published");
      await db().runTransaction(async (t) => {
        const old = await t.get(ref);
        if ((old.get("version") ?? 0) !== v.version)
          throw new HttpError(
            409,
            "Content changed in another session. Reload before saving.",
          );
        t.set(ref, { content: data, version: v.version + 1 });
      });
      return reply({ version: v.version + 1 });
    }
    const id = slot.parse(v.slot);
    const ref = db().doc("slots/" + id),
      book = db().doc("bookings/" + id);
    const action = z.enum(["open", "close", "cancel"]).parse(v.action);
    await db().runTransaction(async (t) => {
      const b = await t.get(book);
      if (action === "cancel") {
        if (!b.exists) throw new HttpError(404, "Booking no longer exists.");
        t.delete(book);
        t.delete(ref);
      } else if (action === "close") {
        t.delete(ref);
      } else {
        if (b.exists || !future(id))
          throw new HttpError(409, "This time cannot be opened.");
        t.set(ref, { open: true });
      }
    });
    return reply({ saved: true });
  } catch (e) {
    return failure(e);
  }
}
