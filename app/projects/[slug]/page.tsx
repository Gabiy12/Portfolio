import { sitePath } from "@/lib/site-path";
import Link from "next/link";
import { content } from "@/lib/server";
import { notFound } from "next/navigation";
import { Header, Footer, Assistant } from "../../ui";
import { Cover } from "../../projects";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params,
    p = (await content()).projects.find((i) => i.slug === slug);
  return { title: p?.title + " | JGHT", description: p?.overview };
}
export default async function Case({ params }: Props) {
  const { slug } = await params,
    data = await content(),
    p = data.projects.find((i) => i.slug === slug);
  if (!p) notFound();
  const related = data.projects
    .filter((i) => i.slug !== slug)
    .sort(
      (a, b) =>
        Number(b.categories.some((c) => p.categories.includes(c))) -
        Number(a.categories.some((c) => p.categories.includes(c))),
    )
    .slice(0, 3);
  return (
    <>
      <Header name={data.name} />
      <main id="main" className="wrap section case">
        <Link href="/#projects">← All projects</Link>
        <div className="eyebrow">{p.industry}</div>
        <h1>{p.title}</h1>
        {p.status && <p>{p.status}</p>}
        <Cover p={p} />
        <h2>Project overview</h2>
        <p>{p.overview}</p>
        {[
          ["Business problem", p.problem],
          ["Solution", p.solution],
          ["Key features", p.features],
          ["Technology stack", p.technologies],
          ["Development process", p.process],
          ["Challenges and lessons learned", p.lessons],
        ].map(
          ([label, val]) =>
            val.length > 0 && (
              <section key={String(label)}>
                <h2>{label}</h2>
                {Array.isArray(val) ? (
                  <ul>
                    {val.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                ) : (
                  <p>{val}</p>
                )}
              </section>
            ),
        )}
        {p.gallery.length > 0 && (
          <>
            <h2>Screenshot gallery</h2>
            {p.gallery.map((s, i) => (
              <a href={sitePath(s)} key={s}>
                <img src={sitePath(s)} alt={p.title + " screenshot " + (i + 1)} />
              </a>
            ))}
          </>
        )}
        {p.video && (
          <p>
            <a href={sitePath(p.video)}>Watch video demonstration</a>
          </p>
        )}
        {p.repository && (
          <p>
            <a href={sitePath(p.repository)}>GitHub repository</a>
          </p>
        )}
        {p.website && (
          <p>
            <a href={sitePath(p.website)}>Visit website</a>
          </p>
        )}
        <Link className="button primary" href="/#proposal">
          Request a Similar Project
        </Link>
        <h2>Related projects</h2>
        <div className="filters">
          {related.map((r) => (
            <a key={r.slug} href={sitePath("/projects/" + r.slug)}>
              {r.title}
            </a>
          ))}
        </div>
      </main>
      <Footer name={data.name} />
      <Assistant />
    </>
  );
}
