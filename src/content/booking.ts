/**
 * Settings for the booking flow. Everything here is a PLACEHOLDER until the
 * studio confirms it: staff, specialties, session lengths, opening hours,
 * class sizes, the deposit, fees, promo codes and the payment provider.
 * Change the values here; the flow reads them and needs no other edits.
 */

/**
 * While true, the payment step runs a test checkout that takes no money, and
 * bookings are saved only in the visitor's browser. Set to false only once a
 * payment gateway and a bookings backend are connected (see src/lib/booking.ts).
 */
export const TEST_MODE = true;

export type Specialty = "Reformer" | "Mat Pilates" | "Yoga" | "Pre & postnatal";

export type StaffMember = {
  id: string;
  /** Placeholder names: replace with the real instructors. */
  name: string;
  specialties: Specialty[];
  /** Days they teach: 0 = Sunday … 6 = Saturday. */
  days: number[];
};

export const staff: StaffMember[] = [
  { id: "instructor-1", name: "Instructor 1", specialties: ["Reformer", "Mat Pilates"], days: [1, 2, 3, 4, 5, 6] },
  { id: "instructor-2", name: "Instructor 2", specialties: ["Reformer", "Pre & postnatal"], days: [1, 3, 5, 6] },
  { id: "instructor-3", name: "Instructor 3", specialties: ["Yoga", "Mat Pilates"], days: [1, 2, 3, 4, 5] },
  { id: "instructor-4", name: "Instructor 4", specialties: ["Yoga", "Pre & postnatal"], days: [2, 4, 6] },
];

/**
 * How each bookable service is scheduled, by its name in src/content/site.ts.
 * `minutes` is the session length; `specialty` decides who can teach it.
 * Class packs and memberships are not scheduled: they start on the booking date.
 */
export const serviceRules: Record<string, { minutes: number; specialty: Specialty }> = {
  "Mova Burn": { minutes: 50, specialty: "Reformer" },
  "Hot Haus": { minutes: 50, specialty: "Mat Pilates" },
  "Flow Haus": { minutes: 60, specialty: "Yoga" },
  "Mama Mova": { minutes: 50, specialty: "Pre & postnatal" },
  "Private Reformer": { minutes: 55, specialty: "Reformer" },
  "Private Mat Pilates": { minutes: 55, specialty: "Mat Pilates" },
  "Private Yoga": { minutes: 60, specialty: "Yoga" },
};

/** How many people one instructor can take in a group class at once. */
export const CLASS_CAPACITY = 8;

/** Opening hours by weekday (0 = Sunday), 24-hour "HH:MM". Missing days are closed. */
export const openingHours: Record<number, { open: string; close: string }> = {
  1: { open: "06:00", close: "20:00" },
  2: { open: "06:00", close: "20:00" },
  3: { open: "06:00", close: "20:00" },
  4: { open: "06:00", close: "20:00" },
  5: { open: "06:00", close: "20:00" },
  6: { open: "08:00", close: "14:00" },
};

/** Minutes between bookable start times, and how far ahead people can book. */
export const SLOT_STEP_MINUTES = 30;
export const DAYS_AHEAD = 28;
/** Earliest booking from now, in minutes. */
export const MIN_NOTICE_MINUTES = 120;

/** Share of the total paid up front to secure a booking; the rest is paid at the studio. */
export const DEPOSIT_PERCENT = 20;

/**
 * Card processing fee added to the amount paid. These are Paystack's local
 * card fees (1.5% + ₦100, no ₦100 under ₦2,500, capped at ₦2,000); replace
 * with the chosen provider's, or set `percent` to 0 to absorb the fee.
 */
export const processingFee = { percent: 1.5, flat: 100, flatWaivedBelow: 2500, cap: 2000 };

/** Promo codes (EXAMPLE ONLY: replace or empty before going live). */
export const promoCodes: { code: string; percent: number; label: string }[] = [
  { code: "MOVA10", percent: 10, label: "10% off" },
];

export const paymentMethods = [
  { id: "card", label: "Card", hint: "Visa, Mastercard, Verve" },
  { id: "transfer", label: "Bank transfer", hint: "Pay from your banking app" },
  { id: "ussd", label: "USSD", hint: "Dial a code from your phone" },
] as const;

/** Country codes offered for the phone number; the first is the default. */
export const countryCodes = [
  { code: "+234", label: "🇳🇬 +234" },
  { code: "+233", label: "🇬🇭 +233" },
  { code: "+44", label: "🇬🇧 +44" },
  { code: "+1", label: "🇺🇸 +1" },
] as const;
