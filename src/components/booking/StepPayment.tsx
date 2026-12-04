"use client";

import { useState } from "react";
import { DEPOSIT_PERCENT, TEST_MODE, paymentMethods, processingFee } from "@/content/booking";
import { type BookingState, amounts, findPromo, naira } from "@/lib/booking";
import { Summary } from "./Summary";
import { Panel, PanelTitle, Row, Screen, TextButton, buttonClass } from "./ui";

type Props = {
  state: BookingState;
  update: (fn: (s: BookingState) => BookingState) => void;
  assignments: Record<string, string>;
  onEdit: () => void;
};

/** Step 4: promo, deposit or full, payment method, and the amounts. */
export function StepPayment({ state, update, assignments, onEdit }: Props) {
  const [code, setCode] = useState(state.promo ?? "");
  const [promoError, setPromoError] = useState<string | null>(null);
  const money = amounts(state);
  const promo = findPromo(state.promo);

  const applyPromo = () => {
    if (!code.trim()) return;
    const found = findPromo(code);
    if (!found) {
      setPromoError("That code isn’t valid.");
      return;
    }
    setPromoError(null);
    update((s) => ({ ...s, promo: found.code }));
  };

  return (
    <Screen title="Payment">
      {TEST_MODE && (
        <p className="rounded-xl bg-[#fbf1d9] px-4 py-3 text-[13px] leading-relaxed text-[#6b5216]">
          <strong>Test mode.</strong> Online payment isn’t connected yet, so no money is taken and nothing is charged.
        </p>
      )}

      <Panel>
        <PanelTitle action={<TextButton onClick={onEdit}>Edit</TextButton>}>Booking summary</PanelTitle>
        <div className="px-5 pb-5">
          <Summary state={state} assignments={assignments} showDiscount />
        </div>
      </Panel>

      <Panel className="p-5">
        <p className="mb-3 text-[13px] font-medium text-ink/55">Promo code</p>
        {promo ? (
          <div className="flex items-center justify-between rounded-xl bg-[#e6ede1] px-4 py-3 text-[14px]">
            <span>
              <strong>{promo.code}</strong> · {promo.label} applied
            </span>
            <TextButton
              muted
              onClick={() => {
                update((s) => ({ ...s, promo: null }));
                setCode("");
              }}
            >
              Remove
            </TextButton>
          </div>
        ) : (
          <>
            <div className="flex gap-2">
              <input
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.toUpperCase());
                  setPromoError(null);
                }}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), applyPromo())}
                placeholder="Enter code"
                aria-label="Promo code"
                aria-invalid={!!promoError}
                className="w-full rounded-xl border border-ink/12 px-4 py-3 text-[15px] tracking-[0.04em] outline-none focus:border-ink aria-[invalid=true]:border-[#b4533c]"
              />
              <button type="button" onClick={applyPromo} className={buttonClass("outline")}>
                Apply
              </button>
            </div>
            {promoError && <p className="mt-1.5 text-[12px] text-[#b4533c]">{promoError}</p>}
          </>
        )}
      </Panel>

      <Panel className="p-5">
        <p className="mb-3 text-[13px] font-medium text-ink/55">How would you like to pay?</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {(
            [
              { id: "deposit", title: `Pay ${DEPOSIT_PERCENT}% to book`, amount: money.deposit, line: `Secures your spot · ${naira(money.total - money.deposit)} due at the studio` },
              { id: "full", title: "Pay in full now", amount: money.total, line: "All paid · nothing due at the studio" },
            ] as const
          ).map((p) => {
            const on = state.plan === p.id;
            return (
              <button
                key={p.id}
                type="button"
                aria-pressed={on}
                onClick={() => update((s) => ({ ...s, plan: p.id }))}
                className={`rounded-xl border p-4 text-left transition-colors ${on ? "border-ink bg-ink text-cream" : "border-ink/12 hover:border-ink/40"}`}
              >
                <span className="flex justify-between gap-2 text-[14px] font-semibold">
                  {p.title}
                  <span>{naira(p.amount)}</span>
                </span>
                <span className={`mt-1 block text-[12px] ${on ? "text-cream/65" : "text-ink/55"}`}>{p.line}</span>
              </button>
            );
          })}
        </div>

        <p className="mt-5 mb-3 text-[13px] font-medium text-ink/55">Payment method</p>
        <div className="grid gap-2 sm:grid-cols-3">
          {paymentMethods.map((m) => {
            const on = state.method === m.id;
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={on}
                onClick={() => update((s) => ({ ...s, method: m.id }))}
                className={`rounded-xl border px-4 py-3 text-left transition-colors ${on ? "border-ink ring-1 ring-ink" : "border-ink/12 hover:border-ink/40"}`}
              >
                <span className="block text-[14px] font-semibold">{m.label}</span>
                <span className="block text-[12px] text-ink/55">{m.hint}</span>
              </button>
            );
          })}
        </div>
      </Panel>

      <Panel className="grid gap-2 p-5">
        <Row label="Total" value={naira(money.total)} />
        <Row label="Paying now" value={naira(money.dueNow)} />
        <Row label={`Processing fee (${processingFee.percent}%${processingFee.flat ? ` + ${naira(processingFee.flat)}` : ""})`} value={naira(money.fee)} muted />
        <div className="my-1 border-t border-ink/[0.07]" />
        <Row label="You pay today" value={naira(money.charge)} strong />
        {money.balance > 0 && <Row label="Balance due at the studio" value={naira(money.balance)} muted />}
      </Panel>
    </Screen>
  );
}
