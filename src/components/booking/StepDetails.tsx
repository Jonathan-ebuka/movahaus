"use client";

import { countryCodes } from "@/content/booking";
import type { BookingState, Customer } from "@/lib/booking";
import { Summary } from "./Summary";
import { Field, INPUT, Panel, PanelTitle, Screen, TextButton } from "./ui";

export type CustomerErrors = Partial<Record<"phone" | "name" | "email", string>>;

export function validateCustomer(c: Customer): CustomerErrors {
  const errors: CustomerErrors = {};
  const digits = c.phone.replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 14) errors.phone = "Enter a valid phone number.";
  if (c.name.trim().split(/\s+/).filter(Boolean).length < 2) errors.name = "Enter your first and last name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email.trim())) errors.email = "Enter a valid email address.";
  return errors;
}

type Props = {
  state: BookingState;
  update: (fn: (s: BookingState) => BookingState) => void;
  assignments: Record<string, string>;
  errors: CustomerErrors;
  returning: boolean;
  onEditServices: () => void;
  onEditTime: () => void;
  onSubmit: () => void;
};

/** Step 3: check the booking and add contact details, on one screen. */
export function StepDetails({ state, update, assignments, errors, returning, onEditServices, onEditTime, onSubmit }: Props) {
  const c = state.customer;
  const set = (patch: Partial<Customer>) => update((s) => ({ ...s, customer: { ...s.customer, ...patch } }));

  return (
    <Screen title="Review and your details">
      <Panel>
        <PanelTitle
          action={
            <span className="flex gap-4">
              <TextButton onClick={onEditServices}>Edit services</TextButton>
              <TextButton onClick={onEditTime}>Edit time</TextButton>
            </span>
          }
        >
          Your booking
        </PanelTitle>
        <div className="px-5 pb-5">
          <Summary state={state} assignments={assignments} />
        </div>
      </Panel>

      <form
        id="details"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
      >
        <Panel className="grid gap-4 p-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <p className="text-[13px] font-medium text-ink/55">Your details</p>
            {returning && <p className="mt-1 text-[13px] text-[#4f6b45]">Welcome back. We’ve filled in your details from last time.</p>}
          </div>
          <Field label="Phone number" required error={errors.phone} className="sm:col-span-2">
            <div className="flex gap-2">
              <select
                aria-label="Country code"
                value={c.country}
                onChange={(e) => set({ country: e.target.value })}
                className="rounded-xl border border-ink/12 bg-white px-3 text-[15px] outline-none focus:border-ink"
              >
                {countryCodes.map((cc) => (
                  <option key={cc.code} value={cc.code}>
                    {cc.label}
                  </option>
                ))}
              </select>
              <input
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                placeholder="803 000 0000"
                aria-invalid={!!errors.phone}
                value={c.phone}
                onChange={(e) => set({ phone: e.target.value })}
                className={INPUT}
              />
            </div>
          </Field>
          <Field label="Full name" required error={errors.name}>
            <input autoComplete="name" aria-invalid={!!errors.name} value={c.name} onChange={(e) => set({ name: e.target.value })} className={INPUT} />
          </Field>
          <Field label="Email" required error={errors.email}>
            <input type="email" autoComplete="email" aria-invalid={!!errors.email} value={c.email} onChange={(e) => set({ email: e.target.value })} className={INPUT} />
          </Field>
          <Field label="Notes" className="sm:col-span-2">
            <textarea
              rows={3}
              placeholder="Injuries, pregnancy, or anything that helps us prepare"
              value={c.notes}
              onChange={(e) => set({ notes: e.target.value })}
              className={`${INPUT} resize-none`}
            />
          </Field>
        </Panel>
      </form>
    </Screen>
  );
}
