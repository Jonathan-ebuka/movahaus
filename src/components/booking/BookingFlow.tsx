"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { DEPOSIT_PERCENT, TEST_MODE, paymentMethods } from "@/content/booking";
import { links, phone } from "@/content/site";
import {
  ANY_STAFF,
  type BookingState,
  type ConfirmedBooking,
  allItems,
  amounts,
  backend,
  bookable,
  emptyState,
  formatMinutes,
  hasTimed,
  loadCustomer,
  loadProgress,
  naira,
  newId,
  plan,
  saveCustomer,
  saveProgress,
  totalMinutes,
} from "@/lib/booking";
import { slug } from "@/lib/slug";
import { jumpToY } from "@/lib/scroll";
import { Confirmation } from "./Confirmation";
import { StepDetails, validateCustomer } from "./StepDetails";
import { StepPayment } from "./StepPayment";
import { StepSchedule } from "./StepSchedule";
import { StepServices } from "./StepServices";
import { Summary } from "./Summary";
import { buttonClass } from "./ui";

const STEPS = ["Services", "Time", "Details", "Payment"] as const;
type Step = 0 | 1 | 2 | 3;
type Saved = BookingState & { step?: Step };
type Checkout = null | "open" | "verifying" | "failed";

/** What the visitor had in progress, or a fresh booking (with ?service= and saved details applied). */
function initialState(serviceSlug: string | null): Saved {
  if (typeof window === "undefined") return emptyState();
  const saved = loadProgress() as Saved | null;
  const state: Saved = saved ?? { ...emptyState(), customer: loadCustomer() ?? emptyState().customer };
  const preselect = bookable.find((s) => slug(s.name) === serviceSlug);
  if (preselect && !preselect.options && allItems(state).length === 0) {
    state.guests = state.guests.map((g) =>
      g.id === "me" ? { ...g, items: [{ id: newId("item"), service: preselect.name, option: null, staffId: ANY_STAFF }] } : g,
    );
  }
  return state;
}

/**
 * Four-step booking: services and guests, instructors and time, review and
 * details, then payment and confirmation. Progress is kept in the tab, so
 * going back or refreshing loses nothing.
 */
export function BookingFlow() {
  const params = useSearchParams();
  const serviceSlug = params.get("service");

  const [state, setState] = useState<Saved>(() => initialState(serviceSlug));
  const [step, setStep] = useState<Step>(() => state.step ?? 0);
  const [returning] = useState(() => typeof window !== "undefined" && !loadProgress() && !!loadCustomer());
  const [activeGuest, setActiveGuest] = useState("me");
  const [existing, setExisting] = useState(() => (typeof window === "undefined" ? [] : backend.reservations()));
  const [notice, setNotice] = useState<string | null>(null);
  const [attempted, setAttempted] = useState(false);
  const [checkout, setCheckout] = useState<Checkout>(null);
  const [confirmed, setConfirmed] = useState<ConfirmedBooking | null>(null);
  const [sheet, setSheet] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  const update = (fn: (s: BookingState) => BookingState) => setState((s) => ({ ...fn(s), step: s.step }));
  const go = (next: Step) => {
    setStep(next);
    setState((s) => ({ ...s, step: next }));
    setSheet(false);
  };

  // Keep the booking in this tab until it's confirmed.
  useEffect(() => {
    saveProgress(confirmed ? null : state);
  }, [state, confirmed]);

  // Back to the top of the flow on each step.
  useEffect(() => {
    const y = (top.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 96;
    if (window.scrollY > y) jumpToY(Math.max(0, y));
  }, [step, confirmed]);

  const timed = hasTimed(state);
  const fit = state.date && state.time ? plan(state, state.date, state.time, existing) : null;
  const assignments = fit?.assignments ?? {};
  const errors = validateCustomer(state.customer);
  const money = amounts(state);
  const items = allItems(state);

  const ready: Record<Step, boolean> = {
    0: items.length > 0 && state.guests.every((g) => g.items.length === 0 || g.name.trim() !== ""),
    1: !!state.date && (!timed || !!fit),
    2: Object.keys(errors).length === 0,
    3: true,
  };

  const submitDetails = () => {
    setAttempted(true);
    if (!ready[2]) return;
    saveCustomer(state.customer);
    go(3);
  };

  const primary = {
    0: { label: "Continue", run: () => (setNotice(null), go(1)) },
    1: { label: "Continue", run: () => go(2) },
    2: { label: "Continue to payment", run: submitDetails },
    3: { label: `Pay ${naira(money.charge)}`, run: () => setCheckout("open") },
  }[step];

  const finishPayment = () => {
    setCheckout("verifying");
    // Stand-in for the gateway's callback and a server-side verification.
    window.setTimeout(() => {
      const booking = backend.confirm(state, amounts(state));
      setExisting(backend.reservations());
      setCheckout(null);
      if (!booking) {
        setNotice("Sorry, that time was just taken. No payment was taken; please choose another time.");
        update((s) => ({ ...s, time: null }));
        go(1);
        return;
      }
      setConfirmed(booking);
    }, 1400);
  };

  if (confirmed) {
    return (
      <div ref={top} className="pb-10">
        <Confirmation booking={confirmed} />
      </div>
    );
  }

  const primaryButton = (full = false) => (
    <button
      type="button"
      onClick={primary.run}
      aria-disabled={!ready[step] && step !== 2}
      className={`${buttonClass("solid", !ready[step] && step !== 2)} ${full ? "w-full" : ""}`}
    >
      {primary.label}
    </button>
  );

  const countLine = items.length
    ? [`${items.length} service${items.length > 1 ? "s" : ""}`, formatMinutes(totalMinutes(state))].filter(Boolean).join(" · ")
    : "Nothing added yet";

  return (
    <div ref={top} className="mx-auto grid max-w-5xl gap-10 pb-36 md:grid-cols-[minmax(0,1fr)_330px] md:pb-0">
      <div className="min-w-0">
        <div className="mb-8 flex items-center gap-4">
          {step > 0 ? (
            <button type="button" onClick={() => go((step - 1) as Step)} aria-label="Back" className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-ink/15 hover:border-ink">
              ←
            </button>
          ) : (
            <Link href={links.home.href} aria-label="Back to home" className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-ink/15 hover:border-ink">
              ←
            </Link>
          )}
          <ol className="grid flex-1 grid-cols-4 gap-1.5">
            {STEPS.map((label, i) => (
              <li key={label}>
                <button type="button" disabled={i >= step} onClick={() => go(i as Step)} className="w-full text-left disabled:cursor-default">
                  <span className={`block h-1 rounded-full transition-colors duration-500 ${i <= step ? "bg-ink" : "bg-ink/10"}`} />
                  <span className={`mt-2 block text-[11px] font-medium sm:text-[12px] ${i === step ? "text-ink" : "text-ink/45"}`}>
                    {i + 1}. {label}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>

        <div key={step} className="animate-fade-in">
          {step === 0 && <StepServices state={state} update={update} activeGuest={activeGuest} setActiveGuest={setActiveGuest} />}
          {step === 1 && <StepSchedule state={state} update={update} existing={existing} notice={notice} />}
          {step === 2 && (
            <StepDetails
              state={state}
              update={update}
              assignments={assignments}
              errors={attempted ? errors : {}}
              returning={returning}
              onEditServices={() => go(0)}
              onEditTime={() => go(1)}
              onSubmit={submitDetails}
            />
          )}
          {step === 3 && <StepPayment state={state} update={update} assignments={assignments} onEdit={() => go(0)} />}
        </div>
      </div>

      {/* Desktop: live summary with the main button. */}
      <aside className="hidden md:block">
        <div className="sticky top-24 rounded-2xl border border-ink/[0.08] bg-white p-5">
          <p className="mb-4 text-[13px] font-medium text-ink/55">Booking summary</p>
          <Summary state={state} assignments={assignments} showDiscount={step === 3} />
          <div className="mt-5">{primaryButton(true)}</div>
          <p className="mt-4 text-center text-[12px] text-ink/50">
            Questions? Call{" "}
            <a href={phone.href} className="underline underline-offset-2">
              {phone.display}
            </a>
          </p>
        </div>
      </aside>

      {/* Phones: running total, an expandable summary and the main button. */}
      <div className="fixed inset-x-0 bottom-0 z-40 md:hidden">
        {sheet && (
          <>
            <button type="button" aria-label="Close summary" onClick={() => setSheet(false)} className="animate-fade-in fixed inset-0 bg-ink/30" />
            <div className="animate-fade-in relative max-h-[60vh] overflow-y-auto rounded-t-2xl bg-white px-5 pt-5 pb-4">
              <p className="mb-4 text-[13px] font-medium text-ink/55">Booking summary</p>
              <Summary state={state} assignments={assignments} showDiscount={step === 3} />
            </div>
          </>
        )}
        <div className="relative border-t border-ink/[0.08] bg-cream/95 px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setSheet(!sheet)} aria-expanded={sheet} className="min-w-0 flex-1 text-left">
              <span className="block truncate text-[12px] text-ink/55">
                {countLine} {items.length > 0 && <span aria-hidden>{sheet ? "▾" : "▴"}</span>}
              </span>
              <span className="block text-[16px] font-semibold">{naira(step === 3 ? money.charge : money.subtotal)}</span>
            </button>
            {primaryButton()}
          </div>
        </div>
      </div>

      {checkout && (
        <div role="dialog" aria-modal="true" aria-label="Checkout" className="animate-fade-in fixed inset-0 z-[60] grid place-items-end bg-ink/40 sm:place-items-center">
          <div className="w-full rounded-t-3xl bg-white p-6 sm:max-w-sm sm:rounded-3xl">
            {checkout === "verifying" ? (
              <div className="py-8 text-center">
                <span aria-hidden className="mx-auto block h-8 w-8 animate-spin rounded-full border-2 border-ink/15 border-t-ink" />
                <p className="mt-4 text-[15px] font-semibold">Confirming your payment…</p>
                <p className="mt-1 text-[13px] text-ink/55">Please don’t close this page.</p>
              </div>
            ) : (
              <>
                <p className="text-[13px] font-medium text-ink/55">
                  {TEST_MODE ? "Test checkout" : "Checkout"} · {paymentMethods.find((m) => m.id === state.method)?.label}
                </p>
                <p className="mt-2 text-[32px] font-semibold tracking-[-0.02em]">{naira(money.charge)}</p>
                <p className="text-[13px] text-ink/55">
                  {state.plan === "deposit" ? `${DEPOSIT_PERCENT}% booking payment, plus ${naira(money.fee)} processing fee` : `Paid in full, plus ${naira(money.fee)} processing fee`}
                </p>
                {checkout === "failed" && (
                  <p className="mt-4 rounded-xl bg-[#f6e3dc] px-4 py-3 text-[13px] text-[#7a3422]">The payment didn’t go through and nothing was charged. Please try again.</p>
                )}
                {TEST_MODE && (
                  <p className="mt-4 rounded-xl bg-[#fbf1d9] px-4 py-3 text-[13px] text-[#6b5216]">
                    No money will be taken. This stands in for the payment provider’s checkout.
                  </p>
                )}
                <div className="mt-6 grid gap-2">
                  <button type="button" autoFocus onClick={finishPayment} className={buttonClass("solid")}>
                    Pay {naira(money.charge)}
                  </button>
                  {TEST_MODE && (
                    <button type="button" onClick={() => setCheckout("failed")} className={buttonClass("ghost")}>
                      Try a failed payment
                    </button>
                  )}
                  <button type="button" onClick={() => setCheckout(null)} className={buttonClass("ghost")}>
                    Cancel
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
