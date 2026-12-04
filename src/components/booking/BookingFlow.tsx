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

const GROUPS: BookingGroup[] = ["Classes", "Private sessions", "Memberships"];
const BOOKABLE = services.filter((service) => service.group);

const STEPS = ["Service", "Date & time", "Your details", "Review"] as const;
type Step = 0 | 1 | 2 | 3;

const TIMES = [
  { label: "Morning", hint: "Before 12pm" },
  { label: "Afternoon", hint: "12pm – 5pm" },
  { label: "Evening", hint: "After 5pm" },
] as const;

/** How many days ahead can be picked. */
const DAYS_AHEAD = 28;

type Details = {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  firstVisit: "" | "Yes" | "No";
  notes: string;
};

const EMPTY_DETAILS: Details = { firstName: "", lastName: "", phone: "", email: "", firstVisit: "", notes: "" };

const dayKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const fullDate = (date: Date) =>
  date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

/** The price the visitor will see for a service and (for packs) the offering picked. */
function priceOf(service: Service, option: string | null) {
  if (service.options) return service.options.find((o) => o.label === option)?.price ?? service.price;
  return service.price;
}

/**
 * Step-by-step booking request: pick a service, a day and time of day, add
 * your details, then review. The last step opens WhatsApp with the request
 * written out for the studio, which confirms the spot.
 */
export function BookingFlow() {
  const params = useSearchParams();
  const preselected = BOOKABLE.find((service) => slug(service.name) === params.get("service")) ?? null;

  const [step, setStep] = useState<Step>(
    // Skip to the date when the card already settles the choice; packs still need an offering.
    preselected && !preselected.options ? 1 : 0,
  );
  const [service, setService] = useState<Service | null>(preselected);
  const [option, setOption] = useState<string | null>(null);
  const [date, setDate] = useState<Date | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [details, setDetails] = useState<Details>(EMPTY_DETAILS);
  const [sent, setSent] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  const isMembership = service?.group === "Memberships";
  const days = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Array.from({ length: DAYS_AHEAD }, (_, i) => {
      const day = new Date(today);
      day.setDate(today.getDate() + i);
      return day;
    });
  }, []);

  // Back to the top of the flow whenever the step changes.
  useEffect(() => {
    const y = (top.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 96;
    if (window.scrollY > y) jumpToY(Math.max(0, y));
  }, [step, sent]);

  const canContinue = [
    service !== null && (!service.options || option !== null),
    date !== null && (isMembership || time !== null),
    details.firstName.trim() !== "" && details.phone.replace(/\D/g, "").length >= 7,
    true,
  ][step];

  const pickService = (next: Service) => {
    if (next !== service) {
      setOption(null);
      if (next.group === "Memberships") setTime(null);
    }
    setService(next);
  };

  const message = useMemo(() => {
    if (!service) return "";
    const lines = [
      `Hi ${site.name}, I’d like to book:`,
      "",
      `${service.name}${option ? ` (${option})` : ""} · ${service.category}`,
      `Price: ${priceOf(service, option) ?? ""}`,
      `${isMembership ? "Start date" : "Date"}: ${date ? fullDate(date) : ""}`,
      ...(!isMembership && time ? [`Preferred time: ${time}`] : []),
      "",
      `Name: ${details.firstName.trim()} ${details.lastName.trim()}`.trimEnd(),
      `Phone: ${details.phone.trim()}`,
      ...(details.email.trim() ? [`Email: ${details.email.trim()}`] : []),
      ...(details.firstVisit ? [`First visit: ${details.firstVisit}`] : []),
      ...(details.notes.trim() ? [`Notes: ${details.notes.trim()}`] : []),
    ];
    return lines.join("\n");
  }, [service, option, date, time, details, isMembership]);

  const whatsappHref = `https://wa.me/${bookingRequest.whatsappNumber}?text=${encodeURIComponent(message)}`;

  const next = (event?: FormEvent) => {
    event?.preventDefault();
    if (canContinue && step < 3) setStep((step + 1) as Step);
  };
  const back = () => step > 0 && setStep((step - 1) as Step);

  if (sent) {
    return (
      <div ref={top} className="mx-auto max-w-xl py-10 text-center">
        <p className="text-[12px] font-medium tracking-[0.06em] text-umber uppercase">Almost there</p>
        <h2 className="mt-4 text-4xl leading-[0.95] font-bold tracking-[-0.035em] uppercase md:text-6xl">
          Send it on WhatsApp
        </h2>
        <p className="mx-auto mt-5 max-w-md text-[15px] leading-relaxed text-umber">
          Your request is written out in WhatsApp. Press send there and we’ll reply to confirm your spot.{" "}
          {bookingRequest.note}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className={button("solid")}>
            Open WhatsApp again
          </a>
          <a href={phone.href} className={button("outline")}>
            Call {phone.display}
          </a>
        </div>
        <Link href={links.home.href} className="mt-8 inline-block text-sm text-umber underline underline-offset-4">
          Back to home
        </Link>
      </div>
    );
  }

  return (
    <div ref={top} className="mx-auto grid max-w-6xl gap-8 pb-28 md:grid-cols-[1fr_340px] md:gap-10 md:pb-0">
      <div>
        <Progress step={step} onJump={(s) => s < step && setStep(s)} />

        {step === 0 && (
          <StepBody title="Choose a service">
            {GROUPS.map((group) => (
              <fieldset key={group} className="mt-8 first:mt-0">
                <legend className="mb-3 text-[12px] font-medium tracking-[0.06em] text-umber uppercase">{group}</legend>
                <div className="grid gap-2">
                  {BOOKABLE.filter((s) => s.group === group).map((s) => {
                    const selected = s === service;
                    return (
                      <div key={s.name} className={`rounded-[10px] border transition-colors ${selected ? "border-ink bg-white" : "border-ink/12 bg-white/60 hover:border-ink/40"}`}>
                        <button
                          type="button"
                          aria-pressed={selected}
                          onClick={() => pickService(s)}
                          className="flex w-full items-start gap-4 p-4 text-left sm:p-5"
                        >
                          <Radio on={selected} />
                          <span className="min-w-0 flex-1">
                            <span className="flex items-baseline justify-between gap-3">
                              <span className="text-[16px] font-semibold tracking-[-0.01em]">{s.name}</span>
                              <span className="shrink-0 text-[14px] font-medium">{s.price?.replace(/ per (private )?session/, "")}</span>
                            </span>
                            <span className="mt-0.5 block text-[12px] font-medium tracking-[0.04em] text-umber uppercase">
                              {[s.category, s.price?.match(/per (private )?session/)?.[0], s.duration].filter(Boolean).join(" · ")}
                            </span>
                            {selected && <span className="mt-3 block text-[14px] leading-relaxed text-ink/80">{s.description}</span>}
                          </span>
                        </button>
                        {selected && s.options && (
                          <div className="-mt-1 px-4 pb-4 sm:px-5 sm:pb-5">
                            <p className="mb-2 pl-9 text-[13px] font-medium">Choose your offering</p>
                            <div className="flex flex-wrap gap-2 pl-9">
                              {s.options.map((o) => (
                                <Chip key={o.label} on={option === o.label} onClick={() => setOption(o.label)}>
                                  {o.label} · {o.price}
                                </Chip>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </fieldset>
            ))}
          </StepBody>
        )}

        {step === 1 && (
          <StepBody title={isMembership ? "When would you like to start?" : "Choose a date and time"}>
            <DatePicker days={days} value={date} onChange={setDate} />
            {!isMembership && (
              <div className="mt-8">
                <p className="mb-3 text-[12px] font-medium tracking-[0.06em] text-umber uppercase">Preferred time</p>
                <div className="grid grid-cols-3 gap-2">
                  {TIMES.map((t) => (
                    <button
                      key={t.label}
                      type="button"
                      aria-pressed={time === t.label}
                      onClick={() => setTime(t.label)}
                      className={`rounded-[10px] border px-3 py-4 text-center transition-colors ${
                        time === t.label ? "border-ink bg-ink text-cream" : "border-ink/12 bg-white/60 hover:border-ink/40"
                      }`}
                    >
                      <span className="block text-[15px] font-semibold">{t.label}</span>
                      <span className={`mt-1 block text-[12px] ${time === t.label ? "text-cream/70" : "text-umber"}`}>{t.hint}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            <p className="mt-6 text-[13px] leading-relaxed text-umber">
              {isMembership
                ? "Packs are valid for one month from your start date."
                : "Class times are confirmed by the studio when we reply to your request."}
            </p>
          </StepBody>
        )}

        {step === 2 && (
          <StepBody title="Your details">
            <form id="details" onSubmit={next} className="grid gap-4 sm:grid-cols-2">
              <Field label="First name" required>
                <input autoComplete="given-name" required value={details.firstName} onChange={(e) => setDetails({ ...details, firstName: e.target.value })} className={INPUT} />
              </Field>
              <Field label="Last name">
                <input autoComplete="family-name" value={details.lastName} onChange={(e) => setDetails({ ...details, lastName: e.target.value })} className={INPUT} />
              </Field>
              <Field label="Phone number" required>
                <input type="tel" inputMode="tel" autoComplete="tel" required placeholder="e.g. 0803 000 0000" value={details.phone} onChange={(e) => setDetails({ ...details, phone: e.target.value })} className={INPUT} />
              </Field>
              <Field label="Email">
                <input type="email" autoComplete="email" value={details.email} onChange={(e) => setDetails({ ...details, email: e.target.value })} className={INPUT} />
              </Field>
              <div className="sm:col-span-2">
                <p className="mb-2 text-[13px] font-medium">First time at {site.name}?</p>
                <div className="flex gap-2">
                  {(["Yes", "No"] as const).map((v) => (
                    <Chip key={v} on={details.firstVisit === v} onClick={() => setDetails({ ...details, firstVisit: v })}>
                      {v}
                    </Chip>
                  ))}
                </div>
              </div>
              <Field label="Anything we should know?" className="sm:col-span-2">
                <textarea rows={3} placeholder="Injuries, pregnancy, or anything else that helps us prepare" value={details.notes} onChange={(e) => setDetails({ ...details, notes: e.target.value })} className={`${INPUT} resize-none`} />
              </Field>
            </form>
          </StepBody>
        )}

        {step === 3 && service && (
          <StepBody title="Review your request">
            <dl className="divide-y divide-ink/10 rounded-[10px] border border-ink/12 bg-white px-5">
              <Row label="Service" value={`${service.name}${option ? ` · ${option}` : ""}`} onEdit={() => setStep(0)} />
              <Row label="Price" value={priceOf(service, option) ?? ""} />
              <Row label={isMembership ? "Start date" : "Date"} value={date ? fullDate(date) : ""} onEdit={() => setStep(1)} />
              {!isMembership && <Row label="Time" value={time ?? ""} onEdit={() => setStep(1)} />}
              <Row
                label="Your details"
                value={[`${details.firstName} ${details.lastName}`.trim(), details.phone, details.email].filter(Boolean).join(" · ")}
                onEdit={() => setStep(2)}
              />
              {details.notes.trim() && <Row label="Notes" value={details.notes.trim()} />}
            </dl>
            <p className="mt-5 text-[13px] leading-relaxed text-umber">{bookingRequest.note}</p>
          </StepBody>
        )}

        {/* Desktop buttons; phones use the bar fixed to the bottom. */}
        <div className="mt-10 hidden items-center gap-3 md:flex">
          {step > 0 && (
            <button type="button" onClick={back} className={button("outline")}>
              Back
            </button>
          )}
          <PrimaryAction step={step} canContinue={canContinue} whatsappHref={whatsappHref} onNext={() => next()} onSent={() => setSent(true)} />
        </div>
      </div>

      <aside className="hidden md:block">
        <div className="sticky top-24">
          <Summary service={service} option={option} date={date} time={isMembership ? null : time} membership={isMembership} />
        </div>
      </aside>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-cream/95 px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur md:hidden">
        <div className="flex items-center gap-3">
          {step > 0 && (
            <button type="button" onClick={back} aria-label="Back" className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-ink/20 text-lg">
              ←
            </button>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14px] font-semibold">{service ? `${service.name}${option ? ` · ${option}` : ""}` : "No service yet"}</p>
            <p className="truncate text-[12px] text-umber">{service ? priceOf(service, option) : `Step 1 of ${STEPS.length}`}</p>
          </div>
          <PrimaryAction step={step} canContinue={canContinue} whatsappHref={whatsappHref} onNext={() => next()} onSent={() => setSent(true)} compact />
        </div>
      </div>
    </div>
  );
}

const INPUT =
  "w-full rounded-[8px] border border-ink/15 bg-white px-4 py-3 text-[15px] outline-none transition-colors placeholder:text-ink/35 focus:border-ink";

function button(kind: "solid" | "outline", disabled = false) {
  const base =
    "inline-flex items-center justify-center rounded-full px-7 py-3.5 text-xs font-medium tracking-[0.06em] whitespace-nowrap uppercase transition-[color,background-color,border-color,transform,opacity] duration-300 active:scale-[0.97]";
  if (kind === "outline") return `${base} border border-ink text-ink hover:bg-ink hover:text-cream`;
  return `${base} bg-ink text-cream hover:bg-umber ${disabled ? "pointer-events-none opacity-35" : ""}`;
}

function PrimaryAction({
  step,
  canContinue,
  whatsappHref,
  onNext,
  onSent,
  compact = false,
}: {
  step: Step;
  canContinue: boolean;
  whatsappHref: string;
  onNext: () => void;
  onSent: () => void;
  compact?: boolean;
}) {
  if (step === 3) {
    return (
      <a href={whatsappHref} target="_blank" rel="noopener noreferrer" onClick={onSent} data-transition="none" className={button("solid")}>
        {compact ? "Send request" : "Send request on WhatsApp"}
      </a>
    );
  }
  return (
    <button
      type={step === 2 ? "submit" : "button"}
      form={step === 2 ? "details" : undefined}
      onClick={step === 2 ? undefined : onNext}
      aria-disabled={!canContinue}
      className={button("solid", !canContinue)}
    >
      Continue
    </button>
  );
}

function Progress({ step, onJump }: { step: Step; onJump: (step: Step) => void }) {
  return (
    <ol className="mb-8 grid grid-cols-4 gap-1.5">
      {STEPS.map((label, i) => (
        <li key={label}>
          <button type="button" disabled={i >= step} onClick={() => onJump(i as Step)} className="w-full text-left disabled:cursor-default">
            <span className={`block h-[3px] rounded-full transition-colors duration-500 ${i <= step ? "bg-ink" : "bg-ink/12"}`} />
            <span className={`mt-2 hidden text-[11px] font-medium tracking-[0.04em] uppercase sm:block ${i === step ? "text-ink" : "text-ink/45"}`}>
              {label}
            </span>
          </button>
        </li>
      ))}
    </ol>
  );
}

function StepBody({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="animate-fade-in">
      <h2 className="mb-6 text-3xl leading-[0.95] font-bold tracking-[-0.035em] uppercase md:text-5xl">{title}</h2>
      {children}
    </section>
  );
}

function Radio({ on }: { on: boolean }) {
  return (
    <span aria-hidden className={`mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full border ${on ? "border-ink" : "border-ink/30"}`}>
      {on && <span className="h-2.5 w-2.5 rounded-full bg-ink" />}
    </span>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`rounded-full border px-4 py-2 text-[13px] font-medium transition-colors ${
        on ? "border-ink bg-ink text-cream" : "border-ink/20 hover:border-ink/50"
      }`}
    >
      {children}
    </button>
  );
}

function Field({ label, required, className = "", children }: { label: string; required?: boolean; className?: string; children: ReactNode }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-2 block text-[13px] font-medium">
        {label}
        {required ? <span className="text-umber"> *</span> : <span className="text-ink/40"> (optional)</span>}
      </span>
      {children}
    </label>
  );
}

function Row({ label, value, onEdit }: { label: string; value: string; onEdit?: () => void }) {
  return (
    <div className="flex items-start justify-between gap-4 py-4">
      <div className="min-w-0">
        <dt className="text-[12px] font-medium tracking-[0.04em] text-umber uppercase">{label}</dt>
        <dd className="mt-1 text-[15px] break-words">{value}</dd>
      </div>
      {onEdit && (
        <button type="button" onClick={onEdit} className="shrink-0 text-[13px] underline underline-offset-4">
          Edit
        </button>
      )}
    </div>
  );
}

/** A month strip of days, a week at a time, with arrows to move between weeks. */
function DatePicker({ days, value, onChange }: { days: Date[]; value: Date | null; onChange: (date: Date) => void }) {
  const [week, setWeek] = useState(0);
  const weeks = Math.ceil(days.length / 7);
  const shown = days.slice(week * 7, week * 7 + 7);
  const month = shown[0].toLocaleDateString("en-GB", { month: "long", year: "numeric" });

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-[15px] font-semibold">{month}</p>
        <div className="flex gap-2">
          {[
            { label: "Previous week", glyph: "←", to: week - 1 },
            { label: "Next week", glyph: "→", to: week + 1 },
          ].map((arrow) => (
            <button
              key={arrow.label}
              type="button"
              aria-label={arrow.label}
              disabled={arrow.to < 0 || arrow.to >= weeks}
              onClick={() => setWeek(arrow.to)}
              className="grid h-9 w-9 place-items-center rounded-full border border-ink/20 transition-colors hover:border-ink disabled:opacity-30 disabled:hover:border-ink/20"
            >
              {arrow.glyph}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {shown.map((day) => {
          const on = value !== null && dayKey(value) === dayKey(day);
          return (
            <button
              key={dayKey(day)}
              type="button"
              aria-pressed={on}
              aria-label={fullDate(day)}
              onClick={() => onChange(day)}
              className={`flex flex-col items-center rounded-[10px] border py-3 transition-colors ${
                on ? "border-ink bg-ink text-cream" : "border-ink/12 bg-white/60 hover:border-ink/40"
              }`}
            >
              <span className={`text-[11px] font-medium uppercase ${on ? "text-cream/70" : "text-umber"}`}>
                {day.toLocaleDateString("en-GB", { weekday: "short" })}
              </span>
              <span className="mt-1 text-[18px] font-semibold">{day.getDate()}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Summary({
  service,
  option,
  date,
  time,
  membership,
}: {
  service: Service | null;
  option: string | null;
  date: Date | null;
  time: string | null;
  membership: boolean;
}) {
  return (
    <div className="rounded-[10px] bg-umber p-6 text-cream">
      <p className="text-[12px] font-medium tracking-[0.06em] text-cream/70 uppercase">Your booking</p>
      {service ? (
        <>
          <p className="mt-4 text-2xl leading-[1] font-bold tracking-[-0.03em] uppercase">{service.name}</p>
          <p className="mt-2 text-[13px] text-cream/75">{[service.category, option].filter(Boolean).join(" · ")}</p>
        </>
      ) : (
        <p className="mt-4 text-[15px] text-cream/75">Choose a service to get started.</p>
      )}
      <dl className="mt-6 grid gap-3 border-t border-cream/15 pt-5 text-[14px]">
        <div className="flex justify-between gap-4">
          <dt className="text-cream/70">{membership ? "Start" : "Date"}</dt>
          <dd className="text-right">{date ? date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }) : "—"}</dd>
        </div>
        {!membership && (
          <div className="flex justify-between gap-4">
            <dt className="text-cream/70">Time</dt>
            <dd>{time ?? "—"}</dd>
          </div>
        )}
        <div className="flex justify-between gap-4 border-t border-cream/15 pt-3 text-[16px] font-semibold">
          <dt>Total</dt>
          <dd>{service ? (priceOf(service, option) ?? "—") : "—"}</dd>
        </div>
      </dl>
      <p className="mt-5 text-[12px] leading-relaxed text-cream/60">
        Questions? Call <a href={phone.href} className="underline underline-offset-2">{phone.display}</a>.
      </p>
    </div>
  );
}
