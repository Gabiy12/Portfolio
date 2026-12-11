import { content, reply, failure } from "@/lib/server";
export async function GET() {
  try {
    const { github } = await content();
    if (!github) return reply({ repos: [], events: [], days: [] });
    const headers: Record<string, string> = { "User-Agent": "JGHT-portfolio" };
    if (process.env.GITHUB_TOKEN)
      headers.Authorization = "Bearer " + process.env.GITHUB_TOKEN;
    const root = "https://api.github.com/users/" + github;
    const [repos, events] = await Promise.all(
      ["/repos?sort=updated&per_page=6", "/events/public?per_page=5"].map(
        async (path) => {
          const r = await fetch(root + path, {
            headers,
            next: { revalidate: 900 },
          });
          if (!r.ok) throw Error();
          return r.json();
        },
      ),
    );
    let days = [];
    if (process.env.GITHUB_TOKEN) {
      const r = await fetch("https://api.github.com/graphql", {
        method: "POST",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({
          query:
            "query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}",
          variables: { login: github },
        }),
        next: { revalidate: 900 },
      });
      if (r.ok)
        days =
          (
            await r.json()
          ).data?.user?.contributionsCollection?.contributionCalendar?.weeks?.flatMap(
            (w: { contributionDays: unknown[] }) => w.contributionDays,
          ) ?? [];
    }
    return reply({ repos, events, days });
  } catch (e) {
    return failure(e);
  }
}
