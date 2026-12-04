"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { type FormEvent, type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import {
  type BookingGroup,
  type Service,
  bookingRequest,
  links,
  phone,
  services,
  site,
} from "@/content/site";
import { jumpToY } from "@/lib/scroll";
import { slug } from "@/lib/slug";

/* ---------- Data ---------- */

const GROUPS: BookingGroup[] = ["Classes", "Private sessions", "Memberships"];
const BOOKABLE = services.filter((service) => service.group);

const TIMES = [
  { label: "Morning", hint: "Before 12pm" },
  { label: "Afternoon", hint: "12 – 5pm" },
  { label: "Evening", hint: "After 5pm" },
] as const;

/** Days ahead that can be picked, and the most guests per session. */
const DAYS_AHEAD = 28;
const MAX_GUESTS = 4;

/** The three stages shown in the progress bar. */
const STAGES = ["Sessions", "Your details", "Review"] as const;

type Phase = "choose" | "schedule" | "basket" | "details" | "review" | "sent";
const STAGE_OF: Record<Phase, number> = { choose: 0, schedule: 0, basket: 0, details: 1, review: 2, sent: 2 };

type Session = {
  id: number;
  service: Service;
  /** The offering picked for a class pack. */
  option: string | null;
  date: Date | null;
  time: string | null;
  guests: number;
};

type Details = {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  firstVisit: "" | "Yes" | "No";
  notes: string;
  guestNames: string[];
};

const EMPTY_DETAILS: Details = {
  firstName: "",
  lastName: "",
  phone: "",
  email: "",
  firstVisit: "",
  notes: "",
  guestNames: [],
};

/* ---------- Helpers ---------- */

const naira = new Intl.NumberFormat("en-NG", { maximumFractionDigits: 0 });
const formatNaira = (amount: number) => `₦${naira.format(amount)}`;

/** "₦23,000 per session" → 23000. */
const amountOf = (price: string | undefined) => Number(price?.match(/₦([\d,]+)/)?.[1].replace(/,/g, "") ?? 0);

function unitPrice(service: Service, option: string | null) {
  const price = service.options ? service.options.find((o) => o.label === option)?.price : service.price;
  return amountOf(price);
}

const sessionTotal = (s: Session) => unitPrice(s.service, s.option) * (1 + s.guests);
const isMembership = (service: Service) => service.group === "Memberships";
const isComplete = (s: Session) =>
  (!s.service.options || s.option !== null) && s.date !== null && (isMembership(s.service) || s.time !== null);

const dayKey = (date: Date) => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
const shortDate = (date: Date) => date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
const longDate = (date: Date) => date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

const people = (guests: number) => (guests === 0 ? "Just you" : `You + ${guests} guest${guests > 1 ? "s" : ""}`);
const serviceTitle = (s: Pick<Session, "service" | "option">) => `${s.service.name}${s.option ? ` · ${s.option}` : ""}`;
const when = (s: Session) =>
  s.date ? [shortDate(s.date), isMembership(s.service) ? "start date" : s.time].filter(Boolean).join(" · ") : "";

let lastSessionId = 0;
const newDraft = (service: Service | null): Session | null =>
  service ? { id: ++lastSessionId, service, option: null, date: null, time: null, guests: 0 } : null;

/* ---------- Flow ---------- */

/**
 * Booking request in the style of an online booking page: build a basket of
 * sessions (each with its own date, time of day and guests), add your
 * details and guests' names, review, then send. The last step opens
 * WhatsApp with the request written out for the studio, which confirms.
 */
export function BookingFlow() {
  const params = useSearchParams();
  const preselected = BOOKABLE.find((s) => slug(s.name) === params.get("service")) ?? null;


  const [basket, setBasket] = useState<Session[]>([]);
  const [draft, setDraft] = useState<Session | null>(() => newDraft(preselected));
  const [phase, setPhase] = useState<Phase>(preselected && !preselected.options ? "schedule" : "choose");
  const [tab, setTab] = useState<BookingGroup>(preselected?.group ?? "Classes");
  const [details, setDetails] = useState<Details>(EMPTY_DETAILS);
  const top = useRef<HTMLDivElement>(null);

  const guestCount = Math.max(0, ...basket.map((s) => s.guests));
  /** One name per guest; names typed for a guest who is later removed are kept in case they come back. */
  const guestNames = Array.from({ length: guestCount }, (_, i) => details.guestNames[i] ?? "");
  const setGuestName = (index: number, name: string) => {
    const next = [...guestNames];
    next[index] = name;
    setDetails({ ...details, guestNames: [...next, ...details.guestNames.slice(guestCount)] });
  };

  const editing = draft !== null && basket.some((s) => s.id === draft.id);
  const total = basket.reduce((sum, s) => sum + sessionTotal(s), 0);

  // Back to the top of the flow whenever the screen changes.
  useEffect(() => {
    const y = (top.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 96;
    if (window.scrollY > y) jumpToY(Math.max(0, y));
  }, [phase]);


  const days = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Array.from({ length: DAYS_AHEAD }, (_, i) => {
      const day = new Date(today);
      day.setDate(today.getDate() + i);
      return day;
    });
  }, []);

  const detailsValid = details.firstName.trim() !== "" && details.phone.replace(/\D/g, "").length >= 7;

  /* Actions */

  const chooseService = (service: Service) => {
    if (draft?.service === service) return;
    setDraft(
      draft
        ? { ...draft, service, option: null, time: isMembership(service) ? null : draft.time }
        : newDraft(service),
    );
  };

  const saveDraft = () => {
    if (!draft || !isComplete(draft)) return;
    setBasket((b) => (editing ? b.map((s) => (s.id === draft.id ? draft : s)) : [...b, draft]));
    setDraft(null);
    setPhase("basket");
  };

  const addAnother = () => {
    setDraft(null);
    setPhase("choose");
  };

  const editSession = (session: Session) => {
    setDraft({ ...session });
    setTab(session.service.group ?? "Classes");
    setPhase("schedule");
  };

  const removeSession = (id: number) => {
    const rest = basket.filter((s) => s.id !== id);
    setBasket(rest);
    if (rest.length === 0) setPhase("choose");
  };

  const setGuests = (id: number, guests: number) =>
    setBasket((b) => b.map((s) => (s.id === id ? { ...s, guests } : s)));

  const submitDetails = (event: FormEvent) => {
    event.preventDefault();
    if (detailsValid) setPhase("review");
  };

  // The React Compiler memoises this; no useMemo needed.
  const message = (() => {
    const name = `${details.firstName.trim()} ${details.lastName.trim()}`.trim();
    const guests = guestNames.map((g, i) => g.trim() || `Guest ${i + 1}`);
    return [
      `Hi ${site.name}, I’d like to book:`,
      "",
      ...basket.map(
        (s, i) =>
          `${i + 1}. ${serviceTitle(s)} — ${s.date ? longDate(s.date) : ""}${isMembership(s.service) ? " (start)" : `, ${s.time}`} — ${s.guests ? `Me + ${s.guests} guest${s.guests > 1 ? "s" : ""}` : "Just me"} — ${formatNaira(sessionTotal(s))}`,
      ),
      "",
      `Total: ${formatNaira(total)}`,
      "",
      `Name: ${name}`,
      `Phone: ${details.phone.trim()}`,
      ...(details.email.trim() ? [`Email: ${details.email.trim()}`] : []),
      ...(details.firstVisit ? [`First visit: ${details.firstVisit}`] : []),
      ...(guests.length ? [`Guests: ${guests.join(", ")}`] : []),
      ...(details.notes.trim() ? [`Notes: ${details.notes.trim()}`] : []),
    ].join("\n");
  })();

  const whatsappHref = `https://wa.me/${bookingRequest.whatsappNumber}?text=${encodeURIComponent(message)}`;

  /* Primary and back actions for the current screen */

  type Action = { label: string; onClick?: () => void; href?: string; form?: string; disabled?: boolean };
  const primary: Action = {
    choose: { label: "Continue", onClick: () => setPhase("schedule"), disabled: !draft || (!!draft.service.options && !draft.option) },
    schedule: { label: editing ? "Save changes" : "Add to booking", onClick: saveDraft, disabled: !draft || !isComplete(draft) },
    basket: { label: "Continue", onClick: () => setPhase("details"), disabled: basket.length === 0 },
    details: { label: "Review booking", form: "details", disabled: !detailsValid },
    review: { label: "Send request", href: whatsappHref },
    sent: { label: "Open WhatsApp again", href: whatsappHref },
  }[phase];

  const back: (() => void) | null = {
    choose: basket.length ? () => setPhase("basket") : null,
    schedule: editing ? () => (setDraft(null), setPhase("basket")) : () => setPhase("choose"),
    basket: null,
    details: () => setPhase("basket"),
    review: () => setPhase("details"),
    sent: null,
  }[phase];

  /* Screens */

  let screen: ReactNode = null;

  if (phase === "choose") {
    screen = (
      <Screen
        title={basket.length ? "Add another session" : "Choose a session"}
        intro="Classes, one-on-one sessions and class packs. You can add more than one."
      >
        <div role="tablist" aria-label="Type" className="mb-5 inline-flex rounded-full bg-ink/[0.06] p-1">
          {GROUPS.map((group) => (
            <button
              key={group}
              role="tab"
              type="button"
              aria-selected={tab === group}
              onClick={() => setTab(group)}
              className={`rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors sm:px-4 ${
                tab === group ? "bg-white text-ink shadow-[0_1px_3px_rgba(58,47,39,0.12)]" : "text-ink/60 hover:text-ink"
              }`}
            >
              {group}
            </button>
          ))}
        </div>

        <Panel>
          <ul className="divide-y divide-ink/[0.07]">
            {BOOKABLE.filter((s) => s.group === tab).map((s) => {
              const selected = draft?.service === s;
              const inBasket = basket.filter((b) => b.service === s).length;
              return (
                <li key={s.name}>
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() => chooseService(s)}
                    className="flex w-full items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-ink/[0.02]"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2 text-[15px] font-semibold">
                        {s.name}
                        {inBasket > 0 && (
                          <span className="rounded-full bg-[#dfe4dc] px-2 py-0.5 text-[11px] font-medium text-[#2f352e]">
                            {inBasket} added
                          </span>
                        )}
                      </span>
                      <span className="mt-0.5 block text-[13px] text-ink/55">
                        {[s.category, s.duration].filter(Boolean).join(" · ")}
                      </span>
                    </span>
                    <span className="shrink-0 text-right text-[14px] font-medium">
                      {s.price?.replace(/ per (private )?session/, "")}
                    </span>
                    <Check on={selected} />
                  </button>
                  {selected && (
                    <div className="animate-fade-in px-5 pb-5">
                      <p className="text-[14px] leading-relaxed text-ink/70">{s.description}</p>
                      {s.options && (
                        <div className="mt-4">
                          <p className="mb-2 text-[13px] font-medium">Choose your offering</p>
                          <div className="flex flex-wrap gap-2">
                            {s.options.map((o) => (
                              <Pill
                                key={o.label}
                                on={draft?.option === o.label}
                                onClick={() => draft && setDraft({ ...draft, option: o.label })}
                              >
                                {o.label} <span className="opacity-60">{o.price}</span>
                              </Pill>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </Panel>
      </Screen>
    );
  }

  if (phase === "schedule" && draft) {
    const membership = isMembership(draft.service);
    screen = (
      <Screen title={membership ? "Pick a start date" : "Pick a day and time"}>
        <Panel className="mb-3 flex items-center justify-between gap-4 px-5 py-4">
          <div className="min-w-0">
            <p className="truncate text-[15px] font-semibold">{serviceTitle(draft)}</p>
            <p className="text-[13px] text-ink/55">{draft.service.price}</p>
          </div>
          <button type="button" onClick={() => setPhase("choose")} className="shrink-0 text-[13px] font-medium underline underline-offset-4">
            Change
          </button>
        </Panel>

        <Panel className="p-5">
          <Label>{membership ? "Start date" : "Day"}</Label>
          <DatePicker days={days} value={draft.date} onChange={(date) => setDraft({ ...draft, date })} />

          {!membership && (
            <>
              <Divider />
              <Label>Time of day</Label>
              <div className="grid grid-cols-3 gap-2">
                {TIMES.map((t) => {
                  const on = draft.time === t.label;
                  return (
                    <button
                      key={t.label}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setDraft({ ...draft, time: t.label })}
                      className={`rounded-xl px-2 py-3 text-center transition-colors ${
                        on ? "bg-ink text-cream" : "bg-ink/[0.04] hover:bg-ink/[0.08]"
                      }`}
                    >
                      <span className="block text-[14px] font-semibold">{t.label}</span>
                      <span className={`block text-[12px] ${on ? "text-cream/65" : "text-ink/50"}`}>{t.hint}</span>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          <Divider />
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[14px] font-semibold">Guests</p>
              <p className="text-[13px] text-ink/55">Bringing someone? Each guest pays the same price.</p>
            </div>
            <Stepper value={draft.guests} onChange={(guests) => setDraft({ ...draft, guests })} />
          </div>
        </Panel>

        <Hint>
          {membership
            ? "Packs are valid for one month from your start date."
            : "We’ll confirm the exact class time when we reply."}
        </Hint>
      </Screen>
    );
  }

  if (phase === "basket") {
    screen = (
      <Screen title="Your booking" intro="Add another session, or continue when you’re ready.">
        <Panel>
          <ul className="divide-y divide-ink/[0.07]">
            {basket.map((s) => (
              <li key={s.id} className="px-5 py-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-[15px] font-semibold">{serviceTitle(s)}</p>
                    <p className="mt-0.5 text-[13px] text-ink/55">{when(s)}</p>
                  </div>
                  <p className="shrink-0 text-[14px] font-medium">{formatNaira(sessionTotal(s))}</p>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Stepper small value={s.guests} onChange={(g) => setGuests(s.id, g)} />
                    <span className="text-[13px] text-ink/60">{people(s.guests)}</span>
                  </div>
                  <div className="flex gap-4 text-[13px] font-medium">
                    <button type="button" onClick={() => editSession(s)} className="underline underline-offset-4">
                      Edit
                    </button>
                    <button type="button" onClick={() => removeSession(s.id)} className="text-ink/55 underline underline-offset-4 hover:text-ink">
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={addAnother}
            className="flex w-full items-center gap-3 border-t border-ink/[0.07] px-5 py-4 text-left text-[14px] font-semibold transition-colors hover:bg-ink/[0.02]"
          >
            <span aria-hidden className="grid h-7 w-7 place-items-center rounded-full bg-ink text-cream">+</span>
            Add another session
          </button>
        </Panel>
      </Screen>
    );
  }

  if (phase === "details") {
    screen = (
      <Screen title="Your details">
        <form id="details" onSubmit={submitDetails}>
          <Panel className="grid gap-4 p-5 sm:grid-cols-2">
            <Field label="First name" required>
              <input autoComplete="given-name" required value={details.firstName} onChange={(e) => setDetails({ ...details, firstName: e.target.value })} className={INPUT} />
            </Field>
            <Field label="Last name">
              <input autoComplete="family-name" value={details.lastName} onChange={(e) => setDetails({ ...details, lastName: e.target.value })} className={INPUT} />
            </Field>
            <Field label="Phone number" required>
              <input type="tel" inputMode="tel" autoComplete="tel" required placeholder="0803 000 0000" value={details.phone} onChange={(e) => setDetails({ ...details, phone: e.target.value })} className={INPUT} />
            </Field>
            <Field label="Email">
              <input type="email" autoComplete="email" value={details.email} onChange={(e) => setDetails({ ...details, email: e.target.value })} className={INPUT} />
            </Field>
            <div className="sm:col-span-2">
              <p className="mb-2 text-[13px] font-medium">First time at {site.name}?</p>
              <div className="flex gap-2">
                {(["Yes", "No"] as const).map((v) => (
                  <Pill key={v} on={details.firstVisit === v} onClick={() => setDetails({ ...details, firstVisit: v })}>
                    {v}
                  </Pill>
                ))}
              </div>
            </div>
            <Field label="Anything we should know?" className="sm:col-span-2">
              <textarea rows={3} placeholder="Injuries, pregnancy, or anything that helps us prepare" value={details.notes} onChange={(e) => setDetails({ ...details, notes: e.target.value })} className={`${INPUT} resize-none`} />
            </Field>
          </Panel>

          <Panel className="mt-3 p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[14px] font-semibold">Guests</p>
                <p className="text-[13px] text-ink/55">
                  {guestCount ? "Who’s coming with you?" : "Bringing someone? Add a guest to your sessions."}
                </p>
              </div>
              <button
                type="button"
                disabled={guestCount >= MAX_GUESTS}
                onClick={() => setBasket((b) => b.map((s) => ({ ...s, guests: Math.min(MAX_GUESTS, Math.max(s.guests, guestCount) + 1) })))}
                className="shrink-0 rounded-full border border-ink/15 px-4 py-2 text-[13px] font-medium transition-colors hover:border-ink disabled:opacity-40"
              >
                + Add a guest
              </button>
            </div>
            {guestCount > 0 && (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {guestNames.map((name, i) => (
                  <Field key={i} label={`Guest ${i + 1} name`}>
                    <input
                      value={name}
                      onChange={(e) => setGuestName(i, e.target.value)}
                      className={INPUT}
                    />
                  </Field>
                ))}
              </div>
            )}
            {guestCount > 0 && <p className="mt-3 text-[12px] text-ink/50">Adding a guest here adds them to every session; change it per session in your booking.</p>}
          </Panel>
        </form>
      </Screen>
    );
  }

  if (phase === "review") {
    const guests = guestNames.map((g, i) => g.trim() || `Guest ${i + 1}`);
    screen = (
      <Screen title="Review and send">
        <Panel>
          <ReviewBlock title="Sessions" onEdit={() => setPhase("basket")}>
            <ul className="grid gap-3">
              {basket.map((s) => (
                <li key={s.id} className="flex justify-between gap-4 text-[14px]">
                  <span className="min-w-0">
                    <span className="block font-medium">{serviceTitle(s)}</span>
                    <span className="block text-ink/55">
                      {when(s)} · {people(s.guests)}
                    </span>
                  </span>
                  <span className="shrink-0">{formatNaira(sessionTotal(s))}</span>
                </li>
              ))}
            </ul>
          </ReviewBlock>
          <ReviewBlock title="Your details" onEdit={() => setPhase("details")}>
            <p className="text-[14px]">{`${details.firstName} ${details.lastName}`.trim()}</p>
            <p className="text-[14px] text-ink/55">{[details.phone, details.email].filter(Boolean).join(" · ")}</p>
            {guests.length > 0 && <p className="mt-2 text-[14px] text-ink/55">Guests: {guests.join(", ")}</p>}
            {details.notes.trim() && <p className="mt-2 text-[14px] text-ink/55">“{details.notes.trim()}”</p>}
          </ReviewBlock>
          <div className="flex items-center justify-between border-t border-ink/[0.07] px-5 py-4 text-[16px] font-semibold">
            <span>Total</span>
            <span>{formatNaira(total)}</span>
          </div>
        </Panel>
        <Hint>
          Sending opens WhatsApp with your request written out. {bookingRequest.note}
        </Hint>
      </Screen>
    );
  }

  if (phase === "sent") {
    screen = (
      <Screen title="Nearly done" intro="Press send in WhatsApp and we’ll reply to confirm your booking.">
        <Panel className="p-5">
          <p className="text-[14px] leading-relaxed text-ink/70">{bookingRequest.note}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href={phone.href} className={buttonClass("outline")}>
              Call {phone.display}
            </a>
            <Link href={links.home.href} className={buttonClass("ghost")}>
              Back to home
            </Link>
          </div>
        </Panel>
      </Screen>
    );
  }

  const actionButton = (full = false) => {
    const className = `${buttonClass("solid", primary.disabled)} ${full ? "w-full" : ""}`;
    if (primary.href) {
      return (
        <a
          href={primary.href}
          target="_blank"
          rel="noopener noreferrer"
          data-transition="none"
          onClick={() => setPhase("sent")}
          className={className}
        >
          {primary.label}
        </a>
      );
    }
    return (
      <button
        type={primary.form ? "submit" : "button"}
        form={primary.form}
        onClick={primary.form ? undefined : primary.onClick}
        aria-disabled={primary.disabled}
        className={className}
      >
        {primary.label}
      </button>
    );
  };

  const summaryItems = draft && phase !== "basket" && !editing ? [...basket, draft] : basket;

  return (
    <div ref={top} className="mx-auto grid max-w-5xl gap-10 pb-32 md:grid-cols-[minmax(0,1fr)_320px] md:pb-0">
      <div className="min-w-0">
        <div className="mb-8 flex items-center gap-4">
          {back ? (
            <button type="button" onClick={back} aria-label="Back" className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-ink/15 transition-colors hover:border-ink">
              ←
            </button>
          ) : (
            <Link href={links.book.href} aria-label="All classes and prices" className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-ink/15 transition-colors hover:border-ink">
              ←
            </Link>
          )}
          <Progress stage={STAGE_OF[phase]} />
        </div>
        <div key={phase} className="animate-fade-in">
          {screen}
        </div>
      </div>

      {/* Desktop: summary with the main button. */}
      <aside className="hidden md:block">
        <div className="sticky top-24 rounded-2xl border border-ink/[0.08] bg-white p-5">
          <p className="text-[13px] font-medium text-ink/55">Booking summary</p>
          {summaryItems.length === 0 ? (
            <p className="mt-4 text-[14px] text-ink/55">Nothing added yet.</p>
          ) : (
            <ul className="mt-4 grid gap-3">
              {summaryItems.map((s) => (
                <li key={s.id} className="flex justify-between gap-3 text-[14px]">
                  <span className="min-w-0">
                    <span className="block font-medium">{serviceTitle(s)}</span>
                    <span className="block text-[13px] text-ink/55">
                      {[when(s) || "Day not picked", s.guests ? `+${s.guests} guest${s.guests > 1 ? "s" : ""}` : null].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                  <span className="shrink-0">{unitPrice(s.service, s.option) ? formatNaira(sessionTotal(s)) : "—"}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-5 flex justify-between border-t border-ink/[0.07] pt-4 text-[15px] font-semibold">
            <span>Total</span>
            <span>{formatNaira(summaryItems.reduce((sum, s) => sum + sessionTotal(s), 0))}</span>
          </div>
          {phase !== "sent" && <div className="mt-5">{actionButton(true)}</div>}
          <p className="mt-4 text-center text-[12px] text-ink/50">
            Questions? Call{" "}
            <a href={phone.href} className="underline underline-offset-2">
              {phone.display}
            </a>
          </p>
        </div>
      </aside>

      {/* Phones: running total and the main button along the bottom. */}
      {phase !== "sent" && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/[0.08] bg-cream/95 px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur md:hidden">
          <div className="flex items-center gap-4">
            <div className="min-w-0 flex-1">
              <p className="text-[12px] text-ink/55">
                {summaryItems.length
                  ? `${summaryItems.length} session${summaryItems.length > 1 ? "s" : ""}`
                  : "Nothing added yet"}
              </p>
              <p className="text-[16px] font-semibold">
                {formatNaira(summaryItems.reduce((sum, s) => sum + sessionTotal(s), 0))}
              </p>
            </div>
            {actionButton()}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- Pieces ---------- */

const INPUT =
  "w-full rounded-xl border border-ink/12 bg-white px-4 py-3 text-[15px] outline-none transition-colors placeholder:text-ink/30 focus:border-ink";

function buttonClass(kind: "solid" | "outline" | "ghost", disabled = false) {
  const base =
    "inline-flex items-center justify-center rounded-full px-6 py-3.5 text-[14px] font-semibold whitespace-nowrap transition-[color,background-color,border-color,transform,opacity] duration-200 active:scale-[0.98]";
  if (kind === "outline") return `${base} border border-ink/20 hover:border-ink`;
  if (kind === "ghost") return `${base} text-ink/70 hover:text-ink`;
  return `${base} bg-ink text-cream hover:bg-umber ${disabled ? "pointer-events-none opacity-30" : ""}`;
}

function Progress({ stage }: { stage: number }) {
  return (
    <div className="flex-1">
      <div className="flex gap-1.5">
        {STAGES.map((label, i) => (
          <span key={label} className={`h-1 flex-1 rounded-full transition-colors duration-500 ${i <= stage ? "bg-ink" : "bg-ink/10"}`} />
        ))}
      </div>
      <p className="mt-2 text-[12px] text-ink/55">
        Step {stage + 1} of {STAGES.length} · {STAGES[stage]}
      </p>
    </div>
  );
}

function Screen({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-[28px] leading-tight font-semibold tracking-[-0.025em] md:text-[34px]">{title}</h2>
      {intro && <p className="mt-2 text-[15px] text-ink/60">{intro}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}

function Panel({ className = "", children }: { className?: string; children: ReactNode }) {
  return <div className={`overflow-hidden rounded-2xl border border-ink/[0.08] bg-white ${className}`}>{children}</div>;
}

function Label({ children }: { children: ReactNode }) {
  return <p className="mb-3 text-[13px] font-medium text-ink/55">{children}</p>;
}

function Divider() {
  return <hr className="my-5 border-ink/[0.07]" />;
}

function Hint({ children }: { children: ReactNode }) {
  return <p className="mt-4 px-1 text-[13px] leading-relaxed text-ink/55">{children}</p>;
}

function Check({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden
      className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border text-[12px] transition-colors ${
        on ? "border-ink bg-ink text-cream" : "border-ink/20 text-transparent"
      }`}
    >
      ✓
    </span>
  );
}

function Pill({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`rounded-full px-4 py-2 text-[13px] font-medium transition-colors ${
        on ? "bg-ink text-cream" : "bg-ink/[0.05] hover:bg-ink/[0.1]"
      }`}
    >
      {children}
    </button>
  );
}

function Stepper({ value, onChange, small = false }: { value: number; onChange: (value: number) => void; small?: boolean }) {
  const size = small ? "h-8 w-8" : "h-10 w-10";
  return (
    <div className="flex items-center gap-1 rounded-full bg-ink/[0.05] p-1">
      <button type="button" aria-label="Remove a guest" disabled={value <= 0} onClick={() => onChange(value - 1)} className={`${size} grid place-items-center rounded-full bg-white text-[16px] shadow-[0_1px_2px_rgba(58,47,39,0.1)] disabled:opacity-35`}>
        −
      </button>
      <span aria-live="polite" className="w-6 text-center text-[14px] font-semibold">
        {value}
      </span>
      <button type="button" aria-label="Add a guest" disabled={value >= MAX_GUESTS} onClick={() => onChange(value + 1)} className={`${size} grid place-items-center rounded-full bg-white text-[16px] shadow-[0_1px_2px_rgba(58,47,39,0.1)] disabled:opacity-35`}>
        +
      </button>
    </div>
  );
}

function Field({ label, required, className = "", children }: { label: string; required?: boolean; className?: string; children: ReactNode }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-[13px] font-medium">
        {label}
        {!required && <span className="font-normal text-ink/40"> · optional</span>}
      </span>
      {children}
    </label>
  );
}

function ReviewBlock({ title, onEdit, children }: { title: string; onEdit: () => void; children: ReactNode }) {
  return (
    <div className="border-b border-ink/[0.07] px-5 py-4 last:border-b-0">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-[13px] font-medium text-ink/55">{title}</p>
        <button type="button" onClick={onEdit} className="text-[13px] font-medium underline underline-offset-4">
          Edit
        </button>
      </div>
      {children}
    </div>
  );
}

/** Days a week at a time, with arrows to move between weeks. */
function DatePicker({ days, value, onChange }: { days: Date[]; value: Date | null; onChange: (date: Date) => void }) {
  const [week, setWeek] = useState(() => {
    const index = value ? days.findIndex((d) => dayKey(d) === dayKey(value)) : 0;
    return Math.max(0, Math.floor(index / 7));
  });
  const weeks = Math.ceil(days.length / 7);
  const shown = days.slice(week * 7, week * 7 + 7);
  const month = shown[0].toLocaleDateString("en-GB", { month: "long", year: "numeric" });

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-[15px] font-semibold">{month}</p>
        <div className="flex gap-1">
          {[
            { label: "Previous week", glyph: "‹", to: week - 1 },
            { label: "Next week", glyph: "›", to: week + 1 },
          ].map((arrow) => (
            <button
              key={arrow.label}
              type="button"
              aria-label={arrow.label}
              disabled={arrow.to < 0 || arrow.to >= weeks}
              onClick={() => setWeek(arrow.to)}
              className="grid h-8 w-8 place-items-center rounded-full text-[20px] leading-none transition-colors hover:bg-ink/[0.06] disabled:opacity-25 disabled:hover:bg-transparent"
            >
              {arrow.glyph}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1">
        {shown.map((day) => {
          const on = value !== null && dayKey(value) === dayKey(day);
          return (
            <button
              key={dayKey(day)}
              type="button"
              aria-pressed={on}
              aria-label={longDate(day)}
              onClick={() => onChange(day)}
              className="group flex flex-col items-center gap-1.5 py-1"
            >
              <span className="text-[11px] font-medium text-ink/50 uppercase">
                {day.toLocaleDateString("en-GB", { weekday: "short" }).slice(0, 2)}
              </span>
              <span
                className={`grid h-10 w-10 place-items-center rounded-full text-[15px] font-semibold transition-colors ${
                  on ? "bg-ink text-cream" : "group-hover:bg-ink/[0.06]"
                }`}
              >
                {day.getDate()}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
