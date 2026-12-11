import { test, expect } from "@playwright/test";
import { mkdirSync } from "node:fs";
mkdirSync("qa/screenshots", { recursive: true });
for (const [device, width, height] of [
  ["desktop", 1440, 960],
  ["tablet", 800, 1024],
  ["mobile", 390, 844],
] as const) {
  test(device + " layout, navigation and themes", async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await expect(page.locator("h1")).toContainText("real-world businesses");
    await page
      .locator(".identity img")
      .evaluate((i: HTMLImageElement) => i.decode());
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: "qa/screenshots/" + device + ".png" });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    const broken = await page.locator("img").evaluateAll(async (nodes) =>
      (
        await Promise.all(
          nodes.map(async (node) => {
            const i = node as HTMLImageElement;
            i.loading = "eager";
            try {
              await i.decode();
              return "";
            } catch {
              return i.src;
            }
          }),
        )
      ).filter(Boolean),
    );
    expect(broken).toEqual([]);
    await page
      .getByRole("button", { name: "Toggle light and dark mode" })
      .click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.screenshot({ path: "qa/screenshots/" + device + "-dark.png" });
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    for (const section of ["Projects", "Services", "About", "Contact"]) {
      if (
        await page
          .getByRole("button", { name: "Toggle navigation" })
          .isVisible()
      )
        await page.getByRole("button", { name: "Toggle navigation" }).click();
      await page
        .getByRole("navigation")
        .getByRole("link", { name: new RegExp(section) })
        .click();
      await expect(page).toHaveURL(
        new RegExp("#" + section.toLowerCase() + "$"),
      );
    }
  });
}
test("search, categories, live websites, case studies and downloads", async ({
  page,
  request,
}) => {
  await page.goto("/");
  await expect(page.locator(".companySite a")).toHaveAttribute(
    "href",
    "https://2yco.tech/",
  );
  await expect(page.locator(".cards a")).toHaveCount(3);
  for (const url of [
    "https://www.jmectrading.com/",
    "https://pcs.enterprises/",
    "https://cervantesfreightforwarding.com/",
  ]) {
    await expect(
      page.locator(`.cards a[href="${url}"]`),
    ).toBeVisible();
  }
  await page.getByRole("button", { name: "IoT", exact: true }).click();
  await expect(page.locator(".cards .card")).toHaveCount(2);
  await page.getByRole("button", { name: "All Projects", exact: true }).click();
  const covers = page.locator(".cards .card img");
  await expect(covers).toHaveCount(await page.locator(".cards .card").count());
  await covers.evaluateAll(async nodes => {
    await Promise.all(nodes.map(async node => {
      const image = node as HTMLImageElement;
      image.loading = "eager";
      await image.decode();
    }));
  });
  await page
    .getByRole("textbox", { name: "Search projects" })
    .fill("cash advance");
  await expect(page.locator(".cards .card")).toHaveCount(1);
  await expect(page.locator(".cards")).toContainText("Cervantes");
  await page.getByRole("textbox", { name: "Search projects" }).fill("");
  for (const link of await page
    .locator('.cards a[href^="/projects/"]')
    .evaluateAll((a) => a.map((x) => x.getAttribute("href")!))) {
    const r = await request.get(link);
    expect(r.status()).toBe(200);
    expect(await r.text()).toContain("Project overview");
  }
  expect((await request.get("/projects/missing-project")).status()).toBe(404);
  expect(
    (await request.get("/john-gabriel-toyco-resume.pdf")).headers()[
      "content-type"
    ],
  ).toContain("pdf");
  await page.goto("/projects/payroll");
  await page.screenshot({ path: "qa/screenshots/case-study.png" });
});
test("assistant and contact tabs", async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Toggle portfolio assistant" })
    .click();
  await page
    .getByRole("button", { name: "How much does a website cost?" })
    .click();
  await expect(page.locator(".chatBody")).toContainText(
    "Pricing depends on scope",
  );
  await page.getByRole("button", { name: "Close assistant" }).click();
  await page.locator("#services article").first().getByRole("link").click();
  await expect(page.getByLabel("Project type")).toHaveValue(
    "Website Development",
  );
  await page.getByRole("button", { name: "Book a Consultation" }).click();
  await expect(page.locator(".calendar")).toBeVisible();
  await page
    .locator(".tabs")
    .getByRole("button", { name: "Request a Proposal" })
    .click();
  await expect(page.getByLabel("Project description")).toBeVisible();
});
