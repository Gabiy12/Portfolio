import { content } from "@/lib/server";
export const dynamic = "force-dynamic";
export default async function sitemap() {
  const p = await content(),
    base = process.env.SITE_URL || "http://localhost:3000";
  return ["", ...p.projects.map((i) => "/projects/" + i.slug)].map((path) => ({
    url: base + path,
  }));
}
