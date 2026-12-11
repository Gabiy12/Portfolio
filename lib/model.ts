import { z } from "zod";
const line = z.string().max(4000),
  list = z.array(line).max(120);
const url = z
  .string()
  .max(1500)
  .refine(
    (x) =>
      !x ||
      x === "/graduation-portrait.webp" ||
      /^https:\/\/[^\s]+$/.test(x) ||
      /^\/(?:media|concepts|previews|certificates)\/[\w.-]+$/.test(x),
    "Use an HTTPS URL or an uploaded asset",
  );
export const statuses = [
  "Live",
  "Completed",
  "In Development",
  "Prototype",
  "Concept",
  "Private Project",
  "Video Demo Available",
] as const;
export const projectSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: line.min(1),
  industry: line,
  overview: line,
  categories: list,
  status: z.union([z.literal(""), z.enum(statuses)]),
  cover: url,
  problem: line,
  solution: line,
  features: list,
  technologies: list,
  process: line,
  lessons: line,
  gallery: z.array(url),
  video: url,
  repository: url,
  website: url,
});
export const projectTemplate = {
  slug: "new-project",
  title: "New project",
  industry: "",
  overview: "",
  categories: [] as string[],
  status: "" as const,
  cover: "",
  problem: "",
  solution: "",
  features: [] as string[],
  technologies: [] as string[],
  process: "",
  lessons: "",
  gallery: [] as string[],
  video: "",
  repository: "",
  website: "",
};
export const templates = {
  projects: projectTemplate,
  services: { name: "New service", description: "" },
  experience: { title: "New role", organization: "", date: "", details: "" },
  technologies: { group: "New group", tools: [""] },
  clients: { name: "", image: "" },
  certificates: { title: "", kind: "", image: "", pdf: "" },
  statistics: { label: "", value: "" },
  socials: { name: "", url: "" },
};
export const schema = z
  .object({
    name: line.min(1),
    role: line,
    location: line,
    availability: line,
    portrait: url,
    resume: url,
    bio: list,
    school: line,
    graduation: line,
    education: line,
    github: z.string().regex(/^$|^[a-z\d-]{1,39}$/i),
    seoTitle: line,
    seoDescription: line,
    categories: list,
    projects: z.array(projectSchema).max(150),
    services: z.array(z.object({ name: line, description: line })),
    experience: z.array(
      z.object({ title: line, organization: line, date: line, details: line }),
    ),
    technologies: z.array(z.object({ group: line, tools: list })),
    clients: z.array(
      z.object({
        name: line.trim().min(1),
        image: url.refine(Boolean, "Choose a logo"),
      }),
    ),
    certificates: z.array(
      z.object({ title: line.trim().min(1), kind: line, image: url, pdf: url }),
    ),
    statistics: z.array(
      z.object({ label: line.trim().min(1), value: line.trim().min(1) }),
    ),
    socials: z.array(
      z.object({
        name: line.trim().min(1),
        url: url.refine(Boolean, "Enter a profile URL"),
      }),
    ),
  })
  .refine(
    (d) => new Set(d.projects.map((p) => p.slug)).size === d.projects.length,
    "Project slugs must be unique",
  );
export type Portfolio = z.infer<typeof schema>;
export type Project = z.infer<typeof projectSchema>;
export const budgets = [
  "Below ₱10,000",
  "₱10,000–₱25,000",
  "₱25,000–₱50,000",
  "₱50,000–₱100,000",
  "Above ₱100,000",
  "Open for discussion",
  "Custom currency and amount",
];
export const common = z.object({
  name: line.min(2).max(150),
  email: z.email().max(254),
  phone: line.min(5).max(60),
  business: line.max(200),
});
export const proposal = common
  .extend({
    type: line.min(1),
    description: line.min(10),
    budget: z.enum(budgets as [string, ...string[]]),
    custom: line.max(100),
    deadline: z.string().regex(/^$|^\d{4}-\d{2}-\d{2}$/),
  })
  .refine(
    (d) => d.budget !== budgets.at(-1) || !!d.custom.trim(),
    "Enter a currency and amount",
  );
export const slot = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d$/)
  .refine((s) => {
    const t = Date.parse(s + "Z");
    return Number.isFinite(t) && new Date(t).toISOString().slice(0, 16) === s;
  }, "Invalid slot");
export const booking = common.extend({ topic: line.min(3), slot });
export const future = (s: string) => Date.parse(s + ":00+08:00") > Date.now();
