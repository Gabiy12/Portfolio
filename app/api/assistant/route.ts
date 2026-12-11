import { content, reply, failure } from "@/lib/server";
import { z } from "zod";
export async function POST(req: Request) {
  try {
    const { question } = z
      .object({ question: z.string().trim().min(1).max(600) })
      .parse(await req.json());
    const p = await content();
    const biography =
      p.bio.find(Boolean) ||
      [p.name, p.role, p.location].filter(Boolean).join(" · ");
    const facts = [
      biography,
      ...p.services.map((s) => s.name + ". " + s.description),
      ...p.projects.map((s) => s.title + ". " + s.overview),
      "Pricing depends on scope. Use Request a Proposal to share your requirements and budget.",
      "John confirms delivery dates after reviewing your requirements.",
      "You can request a proposal in the contact section. Include your project type, description and preferred budget.",
      "Services include " + p.services.map((s) => s.name).join(", ") + ".",
      "I can help with John’s projects, services and proposal process. What would you like to explore?",
    ];
    const q = question.toLowerCase();
    let answer = facts.at(-1)!;
    if (/cost|pric|budget|how much/.test(q)) answer = facts.at(-5)!;
    else if (/long|time|deadline|fast/.test(q)) answer = facts.at(-4)!;
    else if (/proposal|quote|contact/.test(q)) answer = facts.at(-3)!;
    else if (/business systems/.test(q)) answer = facts.at(-2)!;
    else if (/john|who are you/.test(q)) answer = biography;
    else {
      const words =
        q
          .match(/[a-z]{3,}/g)
          ?.filter(
            (w) =>
              ![
                "you",
                "can",
                "the",
                "what",
                "does",
                "tell",
                "offer",
                "develop",
                "about",
                "are",
                "how",
              ].includes(w),
          ) ?? [];
      const hits = facts
        .slice(1, -5)
        .map((f) => ({
          f,
          n: words.filter((w) => f.toLowerCase().includes(w)).length,
        }))
        .sort((a, b) => b.n - a.n);
      if (hits[0]?.n) answer = hits[0].f;
    }
    if (process.env.AI_API_KEY) {
      try {
        const r = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          signal: AbortSignal.timeout(7000),
          headers: {
            Authorization: "Bearer " + process.env.AI_API_KEY,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: process.env.AI_MODEL || "gpt-4o-mini",
            messages: [
              {
                role: "system",
                content:
                  "Select the best matching verified answer. Return only its zero-based integer index. " +
                  JSON.stringify(facts),
              },
              { role: "user", content: question },
            ],
            max_tokens: 8,
          }),
        });
        if (r.ok) {
          const raw = (await r.json()).choices?.[0]?.message?.content?.trim();
          if (/^\d+$/.test(raw) && facts[Number(raw)])
            answer = facts[Number(raw)];
        }
      } catch {
        /* FAQ response remains available. */
      }
    }
    return reply({ answer });
  } catch (e) {
    return failure(e);
  }
}
