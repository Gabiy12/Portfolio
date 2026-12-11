"use client";
import { useEffect, useRef, useState } from "react";
import { initializeApp, getApps } from "firebase/app";
import {
  connectAuthEmulator,
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import { templates, statuses, type Portfolio } from "@/lib/model";
const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
};
function auth() {
  const a = getAuth(getApps().length ? getApps()[0] : initializeApp(config));
  if (process.env.NEXT_PUBLIC_AUTH_EMULATOR_URL && !a.emulatorConfig)
    connectAuthEmulator(a, process.env.NEXT_PUBLIC_AUTH_EMULATOR_URL, {
      disableWarnings: true,
    });
  return a;
}
type Json = string | string[] | { [key: string]: Json } | Json[];
type Entry = {
  id: string;
  attachment?: { type: string; base64: string; name: string };
  [key: string]: unknown;
};
type State = {
  content: Portfolio;
  version: number;
  slots: string[];
  inquiries: Entry[];
  bookings: Entry[];
};
const labels: Record<string, string> = {
  seoTitle: "SEO title",
  seoDescription: "SEO description",
  github: "GitHub username",
  bio: "About paragraphs",
  resume: "Résumé",
  portrait: "Profile picture",
  cover: "Cover image",
  pdf: "Certificate PDF",
  gallery: "Screenshot gallery",
  slug: "Page slug",
  organization: "Organization or school",
};
const label = (key: string) =>
  labels[key] || key[0].toUpperCase() + key.slice(1);
function Editor({
  field,
  value,
  change,
  fileUpload,
}: {
  field: string;
  value: Json;
  change: (v: Json) => void;
  fileUpload: (f: File) => Promise<string>;
}) {
  const media = [
    "resume",
    "portrait",
    "cover",
    "image",
    "pdf",
    "gallery",
    "video",
  ].includes(field);
  if (typeof value === "string")
    return (
      <div>
        <label>
          {label(field)}
          {field === "status" ? (
            <select value={value} onChange={(e) => change(e.target.value)}>
              <option value="">Unconfirmed · hidden</option>
              {statuses.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          ) : value.length > 95 ||
            [
              "overview",
              "description",
              "details",
              "process",
              "lessons",
              "problem",
              "solution",
            ].includes(field) ? (
            <textarea value={value} onChange={(e) => change(e.target.value)} />
          ) : (
            <input value={value} onChange={(e) => change(e.target.value)} />
          )}
        </label>
        {media && (
          <label className="upload">
            Upload {label(field)}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,application/pdf,video/mp4"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f) {
                  const u = await fileUpload(f);
                  if (u) change(u);
                }
              }}
            />
          </label>
        )}
      </div>
    );
  if (Array.isArray(value)) {
    const template = templates[field as keyof typeof templates];
    return (
      <fieldset>
        <legend>{label(field)}</legend>
        {value.map((item, i) => (
          <details key={i}>
            <summary>
              {typeof item === "string"
                ? item || "New item"
                : String(
                    (item as Record<string, Json>).title ||
                      (item as Record<string, Json>).name ||
                      (item as Record<string, Json>).label ||
                      (item as Record<string, Json>).group ||
                      "Item " + (i + 1),
                  )}
            </summary>
            <Editor
              field={field === "gallery" ? "image" : "value"}
              value={item}
              change={(next) =>
                change(value.map((old, j) => (j === i ? next : old)))
              }
              fileUpload={fileUpload}
            />
            <button
              type="button"
              onClick={() => change(value.filter((_, j) => i !== j))}
            >
              Remove item
            </button>
          </details>
        ))}
        <button
          type="button"
          onClick={() =>
            change([...value, template ? structuredClone(template) : ""])
          }
        >
          Add item
        </button>
      </fieldset>
    );
  }
  return (
    <div className="editor">
      {Object.entries(value).map(([k, v]) => (
        <Editor
          key={k}
          field={k}
          value={v}
          change={(next) => change({ ...value, [k]: next })}
          fileUpload={fileUpload}
        />
      ))}
    </div>
  );
}
export function Dashboard() {
  const [user, setUser] = useState<User | null>(null),
    [state, setState] = useState<State>(),
    [section, sectionTo] = useState("Profile"),
    [note, say] = useState(""),
    [busy, wait] = useState(false),
    [time, pick] = useState(""),
    [dirty, mark] = useState(false);
  const version = useRef(0);
  useEffect(() => {
    if (config.apiKey)
      return onAuthStateChanged(auth(), (u) => {
        setUser(u);
        if (!u) setState(undefined);
      });
  }, []);
  async function call(u: User, body?: object | FormData) {
    const headers: Record<string, string> = {
      Authorization: "Bearer " + (await u.getIdToken()),
    };
    if (body && !(body instanceof FormData))
      headers["Content-Type"] = "application/json";
    const r = await fetch("/api/admin", {
      method: body ? "POST" : "GET",
      headers,
      body:
        body instanceof FormData
          ? body
          : body
            ? JSON.stringify(body)
            : undefined,
    });
    const result = await r.json();
    if (!r.ok) throw Error(result.error);
    return result;
  }
  useEffect(() => {
    let current = true;
    if (user)
      call(user)
        .then((s) => {
          if (current) {
            setState(s);
            version.current = s.version;
            say("");
          }
        })
        .catch((e) => {
          if (current) say(e.message);
        });
    return () => {
      current = false;
    };
  }, [user]);
  async function task(fn: () => Promise<void>) {
    wait(true);
    say("");
    try {
      await fn();
    } catch (e) {
      say(e instanceof Error ? e.message : "Action failed.");
    } finally {
      wait(false);
    }
  }
  const groups = templates;
  const sections = [
    "Profile",
    ...Object.keys(groups),
    "categories",
    "Inquiries",
    "Appointments",
  ];
  async function fileUpload(f: File) {
    if (!user) return "";
    const form = new FormData();
    form.set("file", f);
    try {
      const r = await call(user, form);
      say("Uploaded. Save changes to publish.");
      return r.url;
    } catch (e) {
      say(e instanceof Error ? e.message : "Upload failed.");
      return "";
    }
  }
  return (
    <>
      {note && <p role="status">{note}</p>}
      {!config.apiKey ? (
        <p>Administrator sign-in is awaiting Firebase configuration.</p>
      ) : !user ? (
        <form
          className="formCard"
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            task(async () => {
              await signInWithEmailAndPassword(
                auth(),
                String(data.get("email")),
                String(data.get("password")),
              );
            });
          }}
        >
          <label>
            Email
            <input type="email" name="email" autoComplete="username" required />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              required
            />
          </label>
          <button className="button primary" disabled={busy}>
            Sign in
          </button>
        </form>
      ) : (
        <>
          <button onClick={() => signOut(auth())}>Sign out</button>
          {!state ? (
            <p>Waiting for authorized content.</p>
          ) : (
            <>
              <div className="filters">
                {sections.map((s) => (
                  <button
                    key={s}
                    aria-pressed={s === section}
                    onClick={() => sectionTo(s)}
                  >
                    {label(s)}
                  </button>
                ))}
              </div>
              {section === "Appointments" || section === "Inquiries" ? (
                <>
                  {section === "Appointments" && (
                    <>
                      <label>
                        New available time (Philippine time)
                        <input
                          type="datetime-local"
                          value={time}
                          onChange={(e) => pick(e.target.value)}
                        />
                      </label>
                      <button
                        disabled={busy || !time}
                        onClick={() =>
                          task(async () => {
                            await call(user, { action: "open", slot: time });
                            const n = await call(user);
                            setState({
                              ...state,
                              slots: n.slots,
                              bookings: n.bookings,
                            });
                            say("Schedule updated.");
                          })
                        }
                      >
                        Open time
                      </button>
                      <h3>Published times</h3>
                      {state.slots
                        .filter((s) => !state.bookings.some((b) => b.id === s))
                        .map((s) => (
                          <p key={s}>
                            {s}{" "}
                            <button
                              disabled={busy}
                              onClick={() =>
                                task(async () => {
                                  await call(user, {
                                    action: "close",
                                    slot: s,
                                  });
                                  setState({
                                    ...state,
                                    slots: state.slots.filter((x) => x !== s),
                                  });
                                })
                              }
                            >
                              Close time
                            </button>
                          </p>
                        ))}
                    </>
                  )}
                  {(section === "Appointments"
                    ? state.bookings
                    : state.inquiries
                  ).map((record) => (
                    <article key={record.id}>
                      <h3>{String(record.name)}</h3>
                      {Object.entries(record)
                        .filter(
                          ([k]) => !["attachment", "id", "name"].includes(k),
                        )
                        .map(([k, v]) => (
                          <p key={k}>
                            <b>{label(k)}</b> {String(v)}
                          </p>
                        ))}
                      {record.attachment && (
                        <a
                          download={record.attachment.name}
                          href={
                            "data:" +
                            record.attachment.type +
                            ";base64," +
                            record.attachment.base64
                          }
                        >
                          Download attachment
                        </a>
                      )}
                      {section === "Appointments" && (
                        <button
                          disabled={busy}
                          onClick={() => {
                            if (
                              confirm("Cancel this booking and close the time?")
                            )
                              task(async () => {
                                await call(user, {
                                  action: "cancel",
                                  slot: record.id,
                                });
                                setState({
                                  ...state,
                                  bookings: state.bookings.filter(
                                    (b) => b.id !== record.id,
                                  ),
                                  slots: state.slots.filter(
                                    (s) => s !== record.id,
                                  ),
                                });
                              });
                          }}
                        >
                          Cancel booking
                        </button>
                      )}
                    </article>
                  ))}
                  {!(
                    section === "Appointments"
                      ? state.bookings
                      : state.inquiries
                  ).length && <p>No records yet.</p>}
                </>
              ) : (
                <>
                  <div>
                    {Object.entries(state.content)
                      .filter(([k]) =>
                        section === "Profile"
                          ? !sections.includes(k)
                          : k === section,
                      )
                      .map(([k, v]) => (
                        <Editor
                          key={k}
                          field={k}
                          value={v}
                          change={(next) => {
                            setState({
                              ...state,
                              content: { ...state.content, [k]: next },
                            });
                            mark(true);
                          }}
                          fileUpload={fileUpload}
                        />
                      ))}
                  </div>
                  <button
                    className="button primary"
                    disabled={busy || !dirty}
                    onClick={() =>
                      task(async () => {
                        const r = await call(user, {
                          action: "publish",
                          version: version.current,
                          content: state.content,
                        });
                        version.current = r.version;
                        mark(false);
                        say("Changes published.");
                      })
                    }
                  >
                    Save changes
                  </button>
                </>
              )}
            </>
          )}
        </>
      )}
    </>
  );
}
