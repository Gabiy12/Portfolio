"use client";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { budgets, proposal, booking } from "@/lib/model";
import {
  CalendarDays,
  FileText,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
function Calendar({
  slots,
  chosen,
  choose,
}: {
  slots: string[];
  chosen: string;
  choose: (s: string) => void;
}) {
  const [month, move] = useState(
      () =>
        new Date(
          (slots[0]?.slice(0, 10) ||
            new Date().toLocaleDateString("en-CA", {
              timeZone: "Asia/Manila",
            })) + "T12:00:00Z",
        ),
    ),
    [day, pick] = useState("");
  const y = month.getUTCFullYear(),
    m = month.getUTCMonth(),
    start = new Date(Date.UTC(y, m, 1)),
    end = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return (
    <div className="calendar">
      <div className="row between">
        <button
          type="button"
          className="icon"
          aria-label="Previous month"
          onClick={() => move(new Date(Date.UTC(y, m - 1, 1)))}
        >
          <ChevronLeft size={16} />
        </button>
        <b>
          {month.toLocaleString("en", {
            month: "long",
            year: "numeric",
            timeZone: "UTC",
          })}
        </b>
        <button
          type="button"
          className="icon"
          aria-label="Next month"
          onClick={() => move(new Date(Date.UTC(y, m + 1, 1)))}
        >
          <ChevronRight size={16} />
        </button>
      </div>
      <div className="days">
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((n) => (
          <small key={n}>{n}</small>
        ))}
        {Array.from({ length: start.getUTCDay() }, (_, i) => (
          <span key={"space" + i} />
        ))}
        {Array.from({ length: end }, (_, i) => {
          const date = new Date(Date.UTC(y, m, i + 1))
            .toISOString()
            .slice(0, 10);
          return (
            <button
              type="button"
              key={date}
              disabled={!slots.some((s) => s.startsWith(date))}
              aria-label={date}
              aria-pressed={day === date}
              onClick={() => {
                pick(date);
                choose("");
              }}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
      <small>Philippine time (UTC+8)</small>
      <div className="filters">
        {slots
          .filter((s) => s.startsWith(day || "!"))
          .map((s) => (
            <button
              type="button"
              key={s}
              aria-pressed={chosen === s}
              onClick={() => choose(s)}
            >
              {s.slice(11)}
            </button>
          ))}
      </div>
    </div>
  );
}
export function Contact({ services }: { services: string[] }) {
  const [mode, tab] = useState("proposal"),
    [slots, setSlots] = useState<string[]>([]),
    [slot, setSlot] = useState(""),
    [msg, say] = useState(""),
    [status, setStatus] = useState(""),
    [reload, refresh] = useState(0);
  const {
    register,
    handleSubmit,
    setValue,
    control,
    reset,
    formState: { isSubmitting },
  } = useForm<Record<string, string>>({
    defaultValues: { custom: "", deadline: "", business: "" },
  });
  const budget = useWatch({ control, name: "budget" });
  function change(next: string) {
    tab(next);
    say("");
  }
  useEffect(() => {
    function hash(event?: Event) {
      const a =
        event?.type === "click"
          ? (event.target as HTMLElement).closest("a")
          : null;
      const h = a ? new URL(a.href).hash.slice(1) : location.hash.slice(1);
      if (event?.type === "click" && !a) return;
      if (h.startsWith("proposal")) {
        tab("proposal");
        say("");
        const type =
          a?.dataset.projectType ||
          new URLSearchParams(h.split("?")[1]).get("type");
        if (type) setValue("type", type);
        document.getElementById("contact")?.scrollIntoView();
      }
    }
    hash();
    window.addEventListener("hashchange", hash);
    document.addEventListener("click", hash);
    return () => {
      window.removeEventListener("hashchange", hash);
      document.removeEventListener("click", hash);
    };
  }, [setValue]);
  useEffect(() => {
    if (mode !== "booking") return;
    let current = true;
    fetch("/api/contact")
      .then(async (r) => {
        const json = await r.json();
        if (current) {
          setSlots(json.slots || []);
          setStatus(
            r.ok
              ? json.slots.length
                ? ""
                : "No consultation times are currently published."
              : "Online booking is currently unavailable.",
          );
        }
      })
      .catch(() => {
        if (current) setStatus("Unable to load consultation times.");
      });
    return () => {
      current = false;
    };
  }, [mode, reload]);
  async function submit(
    _: Record<string, string>,
    event?: React.BaseSyntheticEvent,
  ) {
    const form = event?.target as HTMLFormElement;
    if (!form) return;
    const data = new FormData(form);
    data.set("mode", mode);
    data.set("slot", slot);
    if (!data.has("custom")) data.set("custom", "");
    const valid = (mode === "booking" ? booking : proposal).safeParse(
      Object.fromEntries(data),
    );
    if (!valid.success) {
      say(
        valid.error.issues
          .map((i) => i.path.join(" ") + ": " + i.message)
          .join(" · "),
      );
      return;
    }
    try {
      const r = await fetch("/api/contact", { method: "POST", body: data });
      const result = await r.json();
      if (!r.ok || !result.saved) {
        say(result.error || "Your request could not be saved.");
        if (r.status === 409) {
          setSlot("");
          refresh((n) => n + 1);
        }
        return;
      }
      say(
        mode === "booking"
          ? "Your consultation is booked."
          : "Your proposal request has been saved.",
      );
      reset();
      form.reset();
      setSlot("");
      refresh((n) => n + 1);
    } catch {
      say("Your request could not be confirmed. Please try again.");
    }
  }
  return (
    <section className="tint" id="contact">
      <div className="wrap section contactLayout">
        <div>
          <div className="eyebrow">Contact</div>
          <h2>Let’s build something that works for your business.</h2>
          <p>
            Share your project requirements or choose a consultation time to
            discuss them with John.
          </p>
        </div>
        <div className="formCard" id="proposal">
          <div className="tabs">
            {[
              ["booking", "Book a Consultation", CalendarDays],
              ["proposal", "Request a Proposal", FileText],
            ].map((row) => {
              const [id, label, Icon] = row as [
                string,
                string,
                typeof FileText,
              ];
              return (
                <button
                  key={id}
                  aria-pressed={mode === id}
                  onClick={() => change(id)}
                >
                  <Icon size={16} />
                  {label}
                </button>
              );
            })}
          </div>
          <form onSubmit={handleSubmit(submit)}>
            {mode === "booking" && (
              <>
                <Calendar
                  key={slots[0] || "none"}
                  slots={slots}
                  chosen={slot}
                  choose={setSlot}
                />
                <p role="status">{status}</p>
              </>
            )}
            <div className="fields">
              {[
                ["name", "Full name", "text"],
                ["email", "Email address", "email"],
                ["phone", "Phone number", "tel"],
                ["business", "Business name (optional)", "text"],
              ].map(([key, label, type]) => (
                <label key={key}>
                  {label}
                  <input
                    {...register(key)}
                    required={key !== "business"}
                    type={type}
                    maxLength={200}
                  />
                </label>
              ))}
            </div>
            {mode === "proposal" ? (
              <>
                <label>
                  Project type
                  <select required {...register("type")}>
                    <option value="">Choose a project type</option>
                    {[...services, "Other"].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Project description
                  <textarea
                    {...register("description")}
                    required
                    minLength={10}
                    maxLength={4000}
                  />
                </label>
                <div className="fields">
                  <label>
                    Estimated budget
                    <select {...register("budget")} required>
                      <option value="">Select a budget</option>
                      {budgets.map((b) => (
                        <option key={b}>{b}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Preferred deadline (optional)
                    <input type="date" {...register("deadline")} />
                  </label>
                </div>
                {budget === budgets.at(-1) && (
                  <label>
                    Currency and budget
                    <input
                      required
                      placeholder="e.g. USD 2,000"
                      {...register("custom")}
                    />
                  </label>
                )}
                <label>
                  Attachment (optional, PDF, JPG or PNG up to 500 KB)
                  <input
                    type="file"
                    name="attachment"
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                </label>
              </>
            ) : (
              <label>
                Consultation topic
                <textarea {...register("topic")} required minLength={3} />
              </label>
            )}
            <button
              disabled={
                isSubmitting || (mode === "booking" && !slots.includes(slot))
              }
              className="button primary"
            >
              {isSubmitting
                ? "Saving…"
                : mode === "proposal"
                  ? "Send proposal request"
                  : "Book consultation"}
            </button>
            <p role="status">{msg}</p>
          </form>
        </div>
      </div>
    </section>
  );
}
