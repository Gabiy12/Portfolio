"use client";
import { useEffect, useState } from "react";
type Activity = {
  repos: { name: string; html_url: string }[];
  events: { type: string; repo: { name: string } }[];
  days: { date: string; contributionCount: number }[];
};
export function GithubActivity({ username }: { username: string }) {
  const [data, setData] = useState<Activity>(),
    [error, fail] = useState(false);
  useEffect(() => {
    fetch("/api/github")
      .then(async (r) => {
        if (!r.ok) throw Error();
        setData(await r.json());
      })
      .catch(() => fail(true));
  }, []);
  return (
    <section>
      <h2>GitHub activity.</h2>
      <a href={"https://github.com/" + username}>View {username} on GitHub</a>
      {error ? (
        <p>GitHub activity is temporarily unavailable.</p>
      ) : !data ? (
        <p>Loading public activity…</p>
      ) : (
        <>
          <h3>Contribution calendar</h3>
          {data.days.length ? (
            <div className="heatmap">
              {data.days.map((d) => (
                <span
                  key={d.date}
                  style={{
                    opacity: d.contributionCount
                      ? Math.min(1, 0.4 + d.contributionCount / 12)
                      : 0.12,
                  }}
                  title={
                    d.date + " · " + d.contributionCount + " contributions"
                  }
                />
              ))}
            </div>
          ) : (
            <p>Contribution history is unavailable.</p>
          )}
          <h3>Public repositories</h3>
          {data.repos.length ? (
            data.repos.map((r) => (
              <p key={r.name}>
                <a href={r.html_url}>{r.name}</a>
              </p>
            ))
          ) : (
            <p>No public repositories to display.</p>
          )}
          <h3>Recent activity</h3>
          {data.events.length ? (
            data.events.map((e, i) => (
              <p key={i}>
                {e.type.replace(/Event$/, "")} · {e.repo.name}
              </p>
            ))
          ) : (
            <p>No recent public activity available.</p>
          )}
        </>
      )}
    </section>
  );
}
