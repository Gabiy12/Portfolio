"use client";
import { sitePath } from "@/lib/site-path";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Sun,
  Moon,
  Menu,
  X,
  MessagesSquare,
  Send,
  ArrowUpRight,
} from "lucide-react";
export const nav = ["Projects", "Services", "About", "Contact"];
export function Header({ name }: { name: string }) {
  const [open, setOpen] = useState(false),
    [active, mark] = useState("");
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) mark(e.target.id);
      },
      { rootMargin: "-8% 0px -55% 0px" },
    );
    document
      .querySelectorAll("main section[id]")
      .forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);
  function theme() {
    const el = document.documentElement;
    el.dataset.theme = el.dataset.theme === "dark" ? "light" : "dark";
    try {
      localStorage.setItem("jght-theme", el.dataset.theme);
    } catch {}
  }
  return (
    <header>
      <div className="wrap head">
        <Link className="brand" href="/">
          <img className="brandLogo" src={sitePath("/jght-logo.svg")} alt="" width={57} height={38} />
          <span>
            {name}
            <small>Software Developer</small>
          </span>
        </Link>
        <nav className={open ? "open" : ""} aria-label="Main navigation">
          {nav.map((n) => (
            <a
              key={n}
              href={sitePath("/#" + n.toLowerCase())}
              className={active === n.toLowerCase() ? "current" : ""}
              onClick={() => setOpen(false)}
            >
              {n}
            </a>
          ))}
        </nav>
        <div className="headerActions">
          <button
            className="icon theme"
            onClick={theme}
            aria-label="Toggle light and dark mode"
          >
            <Moon size={17} />
            <Sun size={17} />
          </button>
          <Link className="button primary headerProposal" href="/#proposal">
            Request a Proposal <ArrowUpRight size={14} />
          </Link>
          <button
            className="icon menu"
            aria-expanded={open}
            aria-label="Toggle navigation"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
export function Assistant() {
  return process.env.NEXT_PUBLIC_SITE_BASE_PATH ? null : <AssistantPanel />;
}
function AssistantPanel() {
  const [open, toggle] = useState(false),
    [log, setLog] = useState<{ q: string; a: string }[]>([]),
    [q, setQ] = useState(""),
    [busy, setBusy] = useState(false);
  async function ask(question: string) {
    if (!question.trim() || busy) return;
    setBusy(true);
    setQ("");
    let a = "The assistant is unavailable. Please try again.";
    try {
      const r = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      if (r.ok) a = (await r.json()).answer;
    } catch {
      /* Keep the retry message. */
    } finally {
      setLog((v) => [...v, { q: question, a }]);
      setBusy(false);
    }
  }
  useEffect(() => {
    const box = document.querySelector(".chatBody");
    if (box) box.scrollTop = box.scrollHeight;
  }, [log, busy]);
  useEffect(() => {
    function close(e: KeyboardEvent) {
      if (e.key === "Escape") toggle(false);
    }
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);
  return (
    <aside className="assistant">
      {open && (
        <section className="chat">
          <div className="row between">
            <b>John’s Portfolio Assistant</b>
            <button
              className="icon"
              aria-label="Close assistant"
              onClick={() => toggle(false)}
            >
              <X size={16} />
            </button>
          </div>
          <div className="chatBody" aria-live="polite">
            <p>
              Hi! I&apos;m John&apos;s portfolio assistant. I can help you
              explore his projects, services, and software development
              solutions. What are you planning to build?
            </p>
            {!log.length &&
              [
                "How much does a website cost?",
                "Can you develop a mobile application?",
                "What business systems do you offer?",
                "How long does development take?",
                "Can I request a proposal?",
                "Tell me about John.",
              ].map((s) => (
                <button
                  disabled={busy}
                  className="quick"
                  key={s}
                  onClick={() => ask(s)}
                >
                  {s}
                </button>
              ))}
            {log.map((x, i) => (
              <div key={i}>
                <strong>{x.q}</strong>
                <p>{x.a}</p>
              </div>
            ))}
            {busy && <p>Looking that up…</p>}
          </div>
          <form
            className="row"
            onSubmit={(e) => {
              e.preventDefault();
              ask(q);
            }}
          >
            <input
              aria-label="Your question"
              placeholder="Ask a question"
              value={q}
              maxLength={600}
              onChange={(e) => setQ(e.target.value)}
            />
            <button disabled={busy} className="icon" aria-label="Send question">
              <Send size={17} />
            </button>
          </form>
          <Link href="/#proposal" onClick={() => toggle(false)}>
            Request a proposal
          </Link>
        </section>
      )}
      <button
        className="chatToggle"
        aria-label="Toggle portfolio assistant"
        aria-expanded={open}
        onClick={() => toggle(!open)}
      >
        {open ? <X size={20} /> : <MessagesSquare size={20} />}
      </button>
    </aside>
  );
}
export function Footer({ name }: { name: string }) {
  return (
    <footer>
      <div className="wrap row between">
        <div>
          <strong>{name}</strong>
          <small>Software Developer · 2ycho tech</small>
        </div>
        <a href="#main">Back to top ↑</a>
      </div>
    </footer>
  );
}
