import { booking, proposal, future } from "@/lib/model";
import { db, failure, HttpError, notify, reply } from "@/lib/server";
export async function GET() {
  try {
    const slots = await db()
      .collection("slots")
      .where("open", "==", true)
      .get();
    return reply({
      slots: slots.docs
        .map((s) => s.id)
        .filter(future)
        .sort(),
    });
  } catch (e) {
    return failure(e);
  }
}
export async function POST(req: Request) {
  try {
    const form = await req.formData(),
      data = Object.fromEntries(form);
    if (data.mode === "booking") {
      const v = booking.parse(data),
        ref = db().doc("slots/" + v.slot),
        b = db().doc("bookings/" + v.slot);
      await db().runTransaction(async (t) => {
        const [s, existing] = await t.getAll(ref, b);
        if (!s.get("open") || existing.exists || !future(v.slot))
          throw new HttpError(
            409,
            "That time is unavailable. Please choose another.",
          );
        t.create(b, { ...v, created: new Date().toISOString() });
        t.update(ref, { open: false });
        await notify(t, db().collection("mail").doc().id, "consultation");
      });
      return reply({ saved: true }, 201);
    }
    const v = proposal.parse(data);
    const f = form.get("attachment");
    let attachment = null;
    if (f instanceof File && f.size) {
      if (
        f.size > 500000 ||
        !["application/pdf", "image/png", "image/jpeg"].includes(f.type)
      )
        throw new HttpError(400, "Use a PDF, PNG or JPG up to 500 KB.");
      attachment = {
        name: f.name.slice(0, 150),
        type: f.type,
        base64: Buffer.from(await f.arrayBuffer()).toString("base64"),
      };
    }
    const ref = db().collection("inquiries").doc();
    await db().runTransaction(async (t) => {
      t.create(ref, { ...v, attachment, created: new Date().toISOString() });
      await notify(t, ref.id, "proposal request");
    });
    return reply({ saved: true }, 201);
  } catch (e) {
    return failure(e);
  }
}
