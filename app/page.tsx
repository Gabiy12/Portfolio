import { sitePath } from "@/lib/site-path";
import { content } from "@/lib/server";
import { Header, Footer, Assistant } from "./ui";
import { Reveal } from "./reveal";
import { Projects } from "./projects";
import { Contact } from "./contact";
import { GithubActivity } from "./github";
import { techIcons } from "@/lib/tech-icons";
import {
  MapPin,
  ArrowUpRight,
  ArrowDown,
  Download,
  Check,
  Store,
  Truck,
  Palmtree,
  Landmark,
  Activity,
  BriefcaseBusiness,
  Code2,
  Smartphone,
  Layers,
  Boxes,
  Wallet,
  CalendarDays,
  Workflow,
  Cpu,
  Cctv,
} from "lucide-react";
const sectors = [
  ["Retail", Store],
  ["Logistics", Truck],
  ["Tourism", Palmtree],
  ["Local Government", Landmark],
  ["Sports and Recreation", Activity],
  ["Business Management", BriefcaseBusiness],
] as const;
const icons = [
  Code2,
  Smartphone,
  Layers,
  Boxes,
  Wallet,
  CalendarDays,
  Workflow,
  Cpu,
  Cctv,
];
export default async function Page() {
  const p = await content(),
    resume = p.resume || "/john-gabriel-toyco-resume.pdf";
  return (
    <>
      <Header name={p.name} />
      <main id="main">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Person",
                  name: p.name,
                  jobTitle: p.role,
                  homeLocation: p.location,
                  sameAs: p.socials.map((s) => s.url),
                },
                ...p.services.map((s) => ({
                  "@type": "Service",
                  name: s.name,
                  description: s.description,
                  provider: { "@type": "Person", name: p.name },
                })),
              ],
            }).replace(/</g, "\\u003c"),
          }}
        />
        <section className="hero wrap" id="intro">
          <div>
            <h1>
              Custom digital solutions built for{" "}
              <em>
                <span className="whitespace-nowrap">real-world</span>{" "}
                businesses.
              </em>
            </h1>
            <p className="heroText">
              I design and develop websites, mobile applications, and customized
              business systems that help organizations simplify operations,
              improve productivity, and grow through technology.
            </p>
            <ul className="values">
              {[
                "Customized solutions based on your business requirements.",
                "Direct communication throughout development.",
                "Ongoing technical support and maintenance options.",
              ].map((v) => (
                <li key={v}>
                  <Check size={15} />
                  {v}
                </li>
              ))}
            </ul>
            <div className="actions">
              <a className="button primary" href="#proposal">
                Request a Proposal <ArrowUpRight size={16} />
              </a>
              <a className="button" href="#projects">
                View My Projects <ArrowDown size={15} />
              </a>
            </div>
            <a className="resume" href={sitePath(resume)} download>
              <Download size={14} /> Download Résumé
            </a>
          </div>
          <Reveal>
            <figure className="identity">
              <img
                fetchPriority="high"
                src={sitePath(p.portrait || "/identity.svg")}
                alt={
                  p.portrait
                    ? p.name
                    : "JGHT personal monogram on a drafting grid"
                }
              />
              <figcaption>
                <h2>{p.name}</h2>
                <p>{p.role}</p>
                <div className="location">
                  <MapPin size={14} />
                  {p.location}
                </div>
              </figcaption>
            </figure>
          </Reveal>
        </section>
        {p.statistics.length > 0 && (
          <div className="wrap stats">
            {p.statistics.map((x) => (
              <div key={x.label}>
                <b>{x.value}</b> {x.label}
              </div>
            ))}
          </div>
        )}
        <section className="industry">
          <div className="wrap">
            <h2>Building solutions for different industries.</h2>
            <div className="sectors">
              {p.clients.length
                ? p.clients.map((c) => (
                    <img key={c.name} src={sitePath(c.image)} alt={c.name} />
                  ))
                : sectors.map(([n, I]) => (
                    <span key={n}>
                      <I size={20} />
                      {n}
                    </span>
                  ))}
            </div>
          </div>
        </section>
        {p.certificates.length > 0 && (
          <section
            className="wrap certificateSection"
            id="certificates"
            aria-label="Certificates"
          >
            {p.certificates.map((c) => (
              <article className="certificateFeature" key={c.title}>
                {c.image && (
                  <img
                    src={sitePath(c.image)}
                    loading="lazy"
                    alt={c.title + " certificate preview"}
                  />
                )}
                <div>
                  <h2>{c.title}</h2>
                  <p>{c.kind}</p>
                  {(c.pdf || c.image) && (
                    <a className="button" href={sitePath(c.pdf || c.image)}>
                      View certificate{c.pdf ? " (PDF)" : ""}
                    </a>
                  )}
                </div>
              </article>
            ))}
          </section>
        )}
        <Projects items={p.projects} categories={p.categories} />
        <section className="tint" id="services">
          <div className="wrap section">
            <div className="eyebrow">Services</div>
            <h2>Software and technology services.</h2>
            <div className="grid services">
              {p.services.map((s, i) => {
                const Icon = icons[i % icons.length];
                return (
                  <article key={s.name}>
                    <Icon size={24} />
                    <h3>{s.name}</h3>
                    <p>{s.description}</p>
                    <a
                      className="inline"
                      href="#proposal"
                      data-project-type={s.name}
                    >
                      Request a Proposal <ArrowUpRight size={14} />
                    </a>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
        <section className="wrap section" id="about">
          <div className="eyebrow">About</div>
          <h2>Meet the developer behind the solutions.</h2>
          <div className="about">
            <div>
              <img
                loading="lazy"
                src={sitePath(p.portrait || "/identity.svg")}
                alt={p.portrait ? p.name : "JGHT identity artwork"}
              />
              <p>
                <MapPin size={15} /> {p.location}
              </p>
              <a className="inline" href={sitePath(resume)} download>
                <Download size={15} /> Download Résumé
              </a>
              {p.socials.map((s) => (
                <p key={s.name}>
                  <a href={sitePath(s.url)}>{s.name}</a>
                </p>
              ))}
            </div>
            <div>
              {p.bio.map((t) => (
                <p key={t}>{t}</p>
              ))}
            </div>
          </div>
          <h2>My journey in technology.</h2>
          <div className="timeline">
            {p.experience.map((e, i) => (
              <article key={i}>
                <small>{e.date || e.organization}</small>
                <h3>
                  {e.title}
                  {e.date && e.organization && " · " + e.organization}
                </h3>
                <p>{e.details}</p>
              </article>
            ))}
            <article>
              <small>Education</small>
              <h3>Information Technology Graduate</h3>
              <p>
                {[p.education, p.school, p.graduation]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </article>
          </div>
          <h2>Technology stack.</h2>
          <div className="stack">
            {p.technologies.map((g) => (
              <div key={g.group}>
                <h3>{g.group}</h3>
                <div className="filters">
                  {g.tools.map((t) => (
                    <span key={t}>
                      {techIcons[t] ? (
                        <img width={18} height={18} src={sitePath(techIcons[t])} alt="" />
                      ) : (
                        <Cpu size={17} />
                      )}{" "}
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
          {p.github && <GithubActivity username={p.github} />}
        </section>
        <Contact services={p.services.map((s) => s.name)} />
      </main>
      <Footer name={p.name} />
      <Assistant />
    </>
  );
}
