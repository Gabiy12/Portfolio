import { test, expect } from "@playwright/test";
import { initializeApp, getApps } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { randomUUID } from "node:crypto";
const id = "demo-jght",
  authHost = "127.0.0.1:19099",
  dbHost = "127.0.0.1:18080";
test.skip(
  process.env.QA_FIREBASE !== "1",
  "Requires isolated demo-jght emulators and the test server.",
);
test("administrator sign-in, editing, public submissions, transaction contention and security rules", async ({
  page,
  request,
}) => {
  process.env.FIREBASE_AUTH_EMULATOR_HOST = authHost;
  const auth = getAuth(getApps()[0] ?? initializeApp({ projectId: id }));
  const password = randomUUID();
  const email = "admin@example.test";
  try {
    await auth.updateUser("qa-admin", { password });
  } catch {
    await auth.createUser({ uid: "qa-admin", email, password });
  }
  async function signIn(email: string, password: string) {
    const response = await request.post(
      "http://" +
        authHost +
        "/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo",
      { data: { email, password, returnSecureToken: true } },
    );
    return (await response.json()).idToken as string;
  }
  const token = await signIn(email, password),
    headers = { Authorization: "Bearer " + token };
  const get = async () =>
    await (await request.get("/api/admin", { headers })).json();
  const post = (data: unknown) => request.post("/api/admin", { data, headers });
  expect((await request.get("/api/admin")).status()).toBe(401);
  const stranger = await auth.createUser({
    email: randomUUID() + "@example.test",
    password,
  });
  const other = await signIn(stranger.email!, password);
  expect(
    (
      await request.get("/api/admin", {
        headers: { Authorization: "Bearer " + other },
      })
    ).status(),
  ).toBe(403);
  await page.goto("/admin");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Save changes" }),
  ).toBeVisible();
  const profile = await get();
  await page.getByLabel("Location", { exact: true }).fill("QA location");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("status")).toContainText("Changes published");
  expect((await get()).content.location).toBe("QA location");
  await page
    .getByLabel("Location", { exact: true })
    .fill(profile.content.location);
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect
    .poll(async () => (await get()).content.location)
    .toBe(profile.content.location);
  const original = await get();
  const entry = {
    ...original.content.projects[0],
    slug: "qa-" + randomUUID(),
    title: "QA fixture",
  };
  const c = {
    ...original.content,
    projects: [...original.content.projects, entry],
  };
  expect(
    (
      await post({ action: "publish", content: c, version: original.version })
    ).ok(),
  ).toBe(true);
  expect((await request.get("/projects/" + entry.slug)).ok()).toBe(true);
  entry.title = "Edited fixture";
  expect(
    (
      await post({
        action: "publish",
        content: c,
        version: original.version + 1,
      })
    ).ok(),
  ).toBe(true);
  expect(await (await request.get("/projects/" + entry.slug)).text()).toContain(
    "Edited fixture",
  );
  expect(
    (
      await post({
        action: "publish",
        content: original.content,
        version: original.version + 2,
      })
    ).ok(),
  ).toBe(true);
  expect((await request.get("/projects/" + entry.slug)).status()).toBe(404);
  await page.goto("/#proposal");
  await page.getByLabel("Full name").fill("QA Visitor");
  await page.getByLabel("Email address").fill("visitor@example.test");
  await page.getByLabel("Phone number").fill("+63 000 000");
  await page.getByLabel("Project type").selectOption("Website Development");
  await page
    .getByLabel("Project description")
    .fill("A portfolio test project request.");
  await page
    .getByLabel("Estimated budget")
    .selectOption("Custom currency and amount");
  await page.getByLabel("Currency and budget").fill("USD 2000");
  await page
    .getByLabel("Attachment (optional")
    .setInputFiles({
      name: "brief.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("%PDF-1.4\n%%EOF"),
    });
  await page.getByRole("button", { name: "Send proposal request" }).click();
  await expect(page.locator("#contact").getByRole("status")).toContainText(
    "has been saved",
  );
  const s = "2099-01-15T09:00";
  await post({ action: "cancel", slot: s });
  expect((await post({ action: "open", slot: s })).ok()).toBe(true);
  await page.getByRole("button", { name: "Book a Consultation" }).click();
  await page.getByRole("button", { name: "2099-01-15", exact: true }).click();
  await page.getByRole("button", { name: "09:00", exact: true }).click();
  await page.getByLabel("Full name").fill("QA Visitor");
  await page.getByLabel("Email address").fill("visitor@example.test");
  await page.getByLabel("Phone number").fill("+63 000 000");
  await page.getByLabel("Consultation topic").fill("Project discussion");
  await page
    .getByRole("button", { name: "Book consultation", exact: true })
    .click();
  await expect(
    page.getByRole("status").filter({ hasText: "Your consultation is booked" }),
  ).toBeVisible();
  await post({ action: "cancel", slot: s });
  await post({ action: "open", slot: s });
  const form = {
    mode: "booking",
    name: "QA Visitor",
    email: "visitor@example.test",
    phone: "12345678",
    business: "",
    topic: "Project requirements",
    slot: s,
  };
  const concurrent = await Promise.all([
    request.post("/api/contact", { multipart: form }),
    request.post("/api/contact", { multipart: form }),
  ]);
  expect(concurrent.map((r) => r.status()).sort()).toEqual([201, 409]);
  const records = await get();
  expect(
    records.bookings.filter((r: { id: string }) => r.id === s),
  ).toHaveLength(1);
  expect(records.inquiries[0].custom).toBe("USD 2000");
  expect(records.inquiries[0].attachment.name).toBe("brief.pdf");
  await post({ action: "cancel", slot: s });
  const db =
    "http://" +
    dbHost +
    "/v1/projects/" +
    id +
    "/databases/(default)/documents/inquiries/" +
    records.inquiries[0].id;
  for (const h of [{}, { Authorization: "Bearer " + other }]) {
    expect(
      (
        await request.get(db, { headers: h as Record<string, string> })
      ).status(),
    ).toBe(403);
  }
  expect(
    (
      await request.patch(db, {
        headers: { Authorization: "Bearer " + other },
        data: { fields: { name: { stringValue: "QA" } } },
      })
    ).status(),
  ).toBe(403);
  const file = await request.post("/api/admin", {
    headers,
    multipart: {
      file: {
        name: "sample.pdf",
        mimeType: "application/pdf",
        buffer: Buffer.from("%PDF-1.4\n%%EOF"),
      },
    },
  });
  expect(file.ok()).toBe(true);
  expect((await request.get((await file.json()).url)).ok()).toBe(true);
  const storage = await request.post(
    "http://127.0.0.1:19199/v0/b/demo-jght.appspot.com/o?name=private-test",
    {
      headers: {
        Authorization: "Bearer " + other,
        "Content-Type": "application/octet-stream",
      },
      data: "test",
    },
  );
  expect([401, 403]).toContain(storage.status());
});
