/**
 * Booking logic, kept apart from the screens: the cart, prices and
 * durations, staff availability and time slots, payment amounts, and where
 * bookings are saved.
 *
 * Saving and availability use the visitor's browser for now (`backend`
 * below). To go live, replace `backend` with calls to a real bookings API so
 * every visitor shares one schedule and double bookings are blocked for real.
 */

import {
  CLASS_CAPACITY,
  DAYS_AHEAD,
  DEPOSIT_PERCENT,
  MIN_NOTICE_MINUTES,
  SLOT_STEP_MINUTES,
  countryCodes,
  openingHours,
  processingFee,
  promoCodes,
  serviceRules,
  staff,
  type StaffMember,
} from "@/content/booking";
import { type Service, services } from "@/content/site";

/* ---------- Types ---------- */

export const ANY_STAFF = "any";

export type CartItem = {
  id: string;
  service: string;
  /** The offering picked for a class pack. */
  option: string | null;
  /** A staff id, or ANY_STAFF. */
  staffId: string;
};

export type Guest = { id: string; name: string; items: CartItem[] };

export type Customer = { country: string; phone: string; name: string; email: string; notes: string };

export type PayPlan = "deposit" | "full";

export type BookingState = {
  guests: Guest[];
  /** "YYYY-MM-DD" */
  date: string | null;
  /** "HH:MM", for bookings with timed sessions. */
  time: string | null;
  customer: Customer;
  promo: string | null;
  plan: PayPlan;
  method: string;
};

export type Reservation = { staffId: string; service: string; start: number; end: number };

export type ConfirmedBooking = {
  reference: string;
  createdAt: string;
  state: BookingState;
  assignments: Record<string, string>;
  reservations: Reservation[];
  amounts: Amounts;
};

/* ---------- Ids and defaults ---------- */

let counter = 0;
export const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${(counter++).toString(36)}`;

export const EMPTY_CUSTOMER: Customer = { country: countryCodes[0].code, phone: "", name: "", email: "", notes: "" };

export function emptyState(): BookingState {
  return {
    guests: [{ id: "me", name: "Me", items: [] }],
    date: null,
    time: null,
    customer: EMPTY_CUSTOMER,
    promo: null,
    plan: "deposit",
    method: "card",
  };
}

/* ---------- Services, prices and durations ---------- */

export const bookable = services.filter((s) => s.group);
export const serviceByName = (name: string) => services.find((s) => s.name === name) as Service;

/** "₦23,000 per session" → 23000 */
export const amountOf = (price: string | undefined) => Number(price?.match(/₦([\d,]+)/)?.[1].replace(/,/g, "") ?? 0);

export function itemPrice(item: Pick<CartItem, "service" | "option">) {
  const service = serviceByName(item.service);
  if (service.options) return amountOf(service.options.find((o) => o.label === item.option)?.price ?? service.options[0].price);
  return amountOf(service.price);
}

export const itemMinutes = (item: Pick<CartItem, "service">) => serviceRules[item.service]?.minutes ?? 0;
export const isTimed = (item: Pick<CartItem, "service">) => itemMinutes(item) > 0;
const isGroupClass = (service: string) => serviceByName(service).group === "Classes";

export const allItems = (state: BookingState) => state.guests.flatMap((g) => g.items);
export const hasTimed = (state: BookingState) => allItems(state).some(isTimed);
export const subtotal = (state: BookingState) => allItems(state).reduce((sum, i) => sum + itemPrice(i), 0);

/** Each guest's sessions run back to back; guests run side by side. */
export const guestMinutes = (guest: Guest) => guest.items.reduce((sum, i) => sum + itemMinutes(i), 0);
export const totalMinutes = (state: BookingState) => Math.max(0, ...state.guests.map(guestMinutes));

export const naira = (amount: number) => `₦${new Intl.NumberFormat("en-NG", { maximumFractionDigits: 0 }).format(amount)}`;

export function formatMinutes(minutes: number) {
  if (!minutes) return "";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return [h ? `${h} hr` : "", m ? `${m} min` : ""].filter(Boolean).join(" ");
}

/* ---------- Staff ---------- */

export const staffById = (id: string) => staff.find((s) => s.id === id);

export function qualifiedStaff(service: string): StaffMember[] {
  const specialty = serviceRules[service]?.specialty;
  return specialty ? staff.filter((s) => s.specialties.includes(specialty)) : [];
}

/* ---------- Dates and times ---------- */

export const dateKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

export function parseDate(key: string) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};
const toHHMM = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

export function formatTime(hhmm: string) {
  const minutes = toMinutes(hhmm);
  const h = Math.floor(minutes / 60);
  return `${h % 12 || 12}:${String(minutes % 60).padStart(2, "0")}${h < 12 ? "am" : "pm"}`;
}

export const longDate = (key: string) =>
  parseDate(key).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

const at = (key: string, minutes: number) => {
  const date = parseDate(key);
  date.setMinutes(minutes);
  return date.getTime();
};

export function upcomingDays() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Array.from({ length: DAYS_AHEAD }, (_, i) => {
    const day = new Date(today);
    day.setDate(today.getDate() + i);
    return dateKey(day);
  });
}

export const isOpen = (key: string) => openingHours[parseDate(key).getDay()] !== undefined;

/* ---------- Availability ---------- */

/** Whether a staff member can take one more session in [start, end). */
function canTake(staffId: string, service: string, start: number, end: number, taken: Reservation[]) {
  const overlapping = taken.filter((r) => r.staffId === staffId && r.start < end && start < r.end);
  if (overlapping.length === 0) return true;
  // People can share a group class: same class, same time, room left.
  return (
    isGroupClass(service) &&
    overlapping.length < CLASS_CAPACITY &&
    overlapping.every((r) => r.service === service && r.start === start && r.end === end)
  );
}

/**
 * Tries to fit the whole booking at `time` on `date`: every timed session
 * needs a qualified staff member who works that day and is free. Returns who
 * takes each session, or null when it doesn't fit.
 */
export function plan(state: BookingState, date: string, time: string, existing: Reservation[]) {
  const weekday = parseDate(date).getDay();
  const assignments: Record<string, string> = {};
  const reservations: Reservation[] = [];

  for (const guest of state.guests) {
    let cursor = at(date, toMinutes(time));
    for (const item of guest.items) {
      if (!isTimed(item)) continue;
      const start = cursor;
      const end = start + itemMinutes(item) * 60_000;
      cursor = end;
      const candidates = (item.staffId === ANY_STAFF ? qualifiedStaff(item.service) : [staffById(item.staffId)]).filter(
        (s): s is StaffMember => !!s && s.days.includes(weekday),
      );
      const pick = candidates.find((s) => canTake(s.id, item.service, start, end, [...existing, ...reservations]));
      if (!pick) return null;
      assignments[item.id] = pick.id;
      reservations.push({ staffId: pick.id, service: item.service, start, end });
    }
  }
  return { assignments, reservations };
}

/** Start times on `date` that fit the whole booking, after the notice period. */
export function slotsFor(state: BookingState, date: string, existing: Reservation[]) {
  const hours = openingHours[parseDate(date).getDay()];
  if (!hours || !hasTimed(state)) return [];
  const length = totalMinutes(state);
  const earliest = Date.now() + MIN_NOTICE_MINUTES * 60_000;
  const slots: string[] = [];
  for (let m = toMinutes(hours.open); m + length <= toMinutes(hours.close); m += SLOT_STEP_MINUTES) {
    if (at(date, m) < earliest) continue;
    const time = toHHMM(m);
    if (plan(state, date, time, existing)) slots.push(time);
  }
  return slots;
}

/* ---------- Money ---------- */

export type Amounts = {
  subtotal: number;
  discount: number;
  total: number;
  deposit: number;
  dueNow: number;
  fee: number;
  charge: number;
  balance: number;
};

export const findPromo = (code: string | null) =>
  code ? promoCodes.find((p) => p.code.toLowerCase() === code.trim().toLowerCase()) ?? null : null;

export function feeFor(amount: number) {
  if (!amount) return 0;
  const flat = amount >= processingFee.flatWaivedBelow ? processingFee.flat : 0;
  return Math.round(Math.min(processingFee.cap, (amount * processingFee.percent) / 100 + flat));
}

export function amounts(state: BookingState): Amounts {
  const sub = subtotal(state);
  const promo = findPromo(state.promo);
  const discount = promo ? Math.round((sub * promo.percent) / 100) : 0;
  const total = sub - discount;
  const deposit = Math.round((total * DEPOSIT_PERCENT) / 100);
  const dueNow = state.plan === "deposit" ? deposit : total;
  const fee = feeFor(dueNow);
  return { subtotal: sub, discount, total, deposit, dueNow, fee, charge: dueNow + fee, balance: total - dueNow };
}

/* ---------- Saving (browser-only stand-in for a bookings API) ---------- */

const STATE_KEY = "mova:booking";
const CUSTOMER_KEY = "mova:customer";
const BOOKINGS_KEY = "mova:bookings";

function read<T>(storage: () => Storage, key: string): T | null {
  try {
    const raw = storage().getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}
function write(storage: () => Storage, key: string, value: unknown) {
  try {
    if (value === null) storage().removeItem(key);
    else storage().setItem(key, JSON.stringify(value));
  } catch {}
}
const session = () => window.sessionStorage;
const local = () => window.localStorage;

/** The booking in progress, kept for this tab so a refresh loses nothing. */
export const loadProgress = () => read<BookingState>(session, STATE_KEY);
export const saveProgress = (state: BookingState | null) => write(session, STATE_KEY, state);

/** A returning customer's details, to prefill the form. */
export const loadCustomer = () => read<Customer>(local, CUSTOMER_KEY);
export const saveCustomer = (customer: Customer) => write(local, CUSTOMER_KEY, customer);

export const backend = {
  /** Every reserved session, from all confirmed bookings. */
  reservations(): Reservation[] {
    return (read<ConfirmedBooking[]>(local, BOOKINGS_KEY) ?? []).flatMap((b) => b.reservations);
  },

  /** Re-checks the time is still free, then saves. Returns null when it was taken meanwhile. */
  confirm(state: BookingState, paid: Amounts): ConfirmedBooking | null {
    const bookings = read<ConfirmedBooking[]>(local, BOOKINGS_KEY) ?? [];
    const fit = state.date && state.time ? plan(state, state.date, state.time, this.reservations()) : { assignments: {}, reservations: [] };
    if (!fit) return null;
    const booking: ConfirmedBooking = {
      reference: `MH-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      createdAt: new Date().toISOString(),
      state,
      assignments: fit.assignments,
      reservations: fit.reservations,
      amounts: paid,
    };
    write(local, BOOKINGS_KEY, [...bookings, booking]);
    return booking;
  },
};
