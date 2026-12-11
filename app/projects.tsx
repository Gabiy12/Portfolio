"use client";
import { sitePath } from "@/lib/site-path";
import { useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import { type Project } from "@/lib/model";
const photoDescriptions: Record<string, string> = {
  payroll: "An accountant's workspace",
  pickleball: "A pickleball paddle and ball on a court",
  pos: "A code being scanned at checkout",
  hiram: "Camera equipment arranged on a table",
  market: "Fresh fish displayed at a market",
  bin: "Recycling bins along a street",
  tourism: "A visitor walking along a beach",
  healfund: "Financial charts on a laptop screen",
  fleet: "An aerial view of parked container trucks",
};

export function Cover({ p }: { p: Project }) {
  const [failed, setFailed] = useState("");
  const preview =
    p.cover ||
    (p.website &&
    [
      "tech",
      "jmec-trading",
      "pcs-enterprises",
      "cervantes-freight-forwarding",
    ].includes(p.slug)
      ? "/previews/" + p.slug + ".webp"
      : "");
  if (preview && failed !== preview)
    return (
      <img
        className="cover"
        src={sitePath(preview)}
        alt={p.title + " cover"}
        onError={() => setFailed(preview)}
      />
    );
  const description = photoDescriptions[p.slug];
  if (description)
    return (
      <figure className="projectPhoto">
        <img
          className="cover"
          src={sitePath("/project-photos/" + p.slug + ".webp")}
          alt={description}
          width={960}
          height={600}
          loading="lazy"
        />
        <figcaption>Illustrative photo</figcaption>
      </figure>
    );
  return (
    <img
      className="cover"
      src={sitePath("/concepts/tech.svg")}
      alt="Conceptual technology illustration"
    />
  );
}
export function Projects({
  items,
  categories,
}: {
  items: Project[];
  categories: string[];
}) {
  const [q, search] = useState(""),
    [category, filter] = useState("Live websites");
  const company = items.find((p) => p.slug === "tech");
  const companyUrl =
    company?.website && URL.canParse(company.website)
      ? company.website
      : "https://2yco.tech/";
  const directory = items.filter((p) => p !== company);
  const filtered = directory.filter(
    (p) =>
      (category === "Live websites"
        ? URL.canParse(p.website)
        : category === "All Projects" || p.categories.includes(category)) &&
      [p.title, p.website, p.industry, p.overview, ...p.technologies]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase().trim()),
  );
  return (
    <section className="section wrap" id="projects">
      <h2>Projects</h2>
      {company && (
        <article className="companySite">
          {company.cover && (
            <img
              className="companyPreview"
              src={sitePath(company.cover)}
              alt={company.title + " homepage"}
              width={1440}
              height={900}
              loading="lazy"
            />
          )}
          <div>
            <p className="eyebrow">My company</p>
            <h3>{company.title}</h3>
          </div>
          <a className="button primary" href={sitePath(companyUrl)}>
            Visit {new URL(companyUrl).hostname}
            <ArrowUpRight size={16} />
          </a>
        </article>
      )}
      <div className="row between galleryTitle">
        <h3>Project directory</h3>
        <label className="search">
          <Search size={17} />
          <input
            placeholder="Search projects or technologies"
            aria-label="Search projects"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
        </label>
      </div>
      <div className="filters">
        {["Live websites", "All Projects", ...categories].map((c) => (
          <button
            key={c}
            aria-pressed={category === c}
            onClick={() => filter(c)}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="grid cards">
        {filtered.map((p) =>
          URL.canParse(p.website) ? (
            <a className="card liveSite" href={sitePath(p.website)} key={p.slug}>
              <Cover p={p} />
              <div>
                <small>{p.industry}</small>
                <h3>{p.title}</h3>
                <span className="inline">
                  {new URL(p.website).hostname.replace(/^www\./, "")}{" "}
                  <ArrowUpRight size={16} />
                </span>
              </div>
            </a>
          ) : (
            <a className="card" href={sitePath("/projects/" + p.slug)} key={p.slug}>
              <Cover p={p} />
              <div>
                <small>{p.industry}</small>
                <h3>
                  {p.title} <ArrowUpRight size={18} />
                </h3>
                <p>{p.overview}</p>
                {p.status && <small>{p.status}</small>}
              </div>
            </a>
          ),
        )}
      </div>
      {!filtered.length && (
        <p role="status">
          No matching projects.{" "}
          <button
            onClick={() => {
              search("");
              filter("All Projects");
            }}
          >
            Clear filters
          </button>
        </p>
      )}
    </section>
  );
}
