"use client";

import Link from "next/link";
import { TEST_MODE } from "@/content/booking";
import { bookingRequest, links, phone, site } from "@/content/site";
import { type ConfirmedBooking, formatTime, longDate, naira, parseDate } from "@/lib/booking";
import { Summary } from "./Summary";
import { Panel, Row, buttonClass } from "./ui";

/** A calendar file for the appointment (or the pack's start day). */
function calendarFile(b: ConfirmedBooking) {
  const { date, time } = b.state;
  if (!date) return null;
  const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const starts = b.reservations.map((r) => r.start);
  const ends = b.reservations.map((r) => r.end);
  const start = starts.length ? new Date(Math.min(...starts)) : parseDate(date);
  const end = ends.length ? new Date(Math.max(...ends)) : new Date(start.getTime() + 60 * 60_000);
  const what = b.state.guests.flatMap((g) => g.items.map((i) => i.service)).join(", ");
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Mova Haus//Booking//EN",
    "BEGIN:VEVENT",
    `UID:${b.reference}@movahaus`,
    `DTSTAMP:${stamp(new Date())}`,
    time ? `DTSTART:${stamp(start)}` : `DTSTART;VALUE=DATE:${date.replace(/-/g, "")}`,
    time ? `DTEND:${stamp(end)}` : "",
    `SUMMARY:${site.name}: ${what}`,
    `LOCATION:${site.location}`,
    `DESCRIPTION:Booking ${b.reference}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ]
    .filter(Boolean)
    .join("\r\n");
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`;
}

/** The finished booking: reference, when, what was paid and what is left. */
export function Confirmation({ booking }: { booking: ConfirmedBooking }) {
  const { state, amounts: paid } = booking;
  const ics = calendarFile(booking);
  const message = [
    `Hi ${site.name}, I’ve just booked online.`,
    `Reference: ${booking.reference}`,
    state.date ? `${longDate(state.date)}${state.time ? `, ${formatTime(state.time)}` : ""}` : "",
    `Name: ${state.customer.name}`,
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <div className="animate-fade-in mx-auto max-w-xl">
      <div className="text-center">
        <span aria-hidden className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-ink text-[22px] text-cream">
          ✓
        </span>
        <h2 className="mt-5 text-[32px] leading-tight font-semibold tracking-[-0.025em]">You’re booked</h2>
        <p className="mt-2 text-[15px] text-ink/60">
          Booking reference <strong className="text-ink">{booking.reference}</strong>
        </p>
        {TEST_MODE ? (
          <p className="mx-auto mt-4 max-w-md rounded-xl bg-[#fbf1d9] px-4 py-3 text-[13px] text-[#6b5216]">
            Test booking: no payment was taken, and it’s saved on this device only. No email or SMS is sent.
          </p>
        ) : (
          <p className="mt-2 text-[14px] text-ink/60">
            A confirmation is on its way to {state.customer.email} and {state.customer.country} {state.customer.phone}.
          </p>
        )}
      </div>

      <Panel className="mt-8 p-5">
        <Summary state={state} assignments={booking.assignments} showDiscount />
      </Panel>

      <Panel className="mt-3 grid gap-2 p-5">
        <Row label="Paid today" value={naira(paid.charge)} strong />
        <Row label="Includes processing fee" value={naira(paid.fee)} muted />
        <Row label="Balance due at the studio" value={naira(paid.balance)} />
      </Panel>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {ics && (
          <a href={ics} download={`mova-haus-${booking.reference}.ics`} className={buttonClass("solid")}>
            Add to calendar
          </a>
        )}
        <a
          href={`https://wa.me/${bookingRequest.whatsappNumber}?text=${encodeURIComponent(message)}`}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClass("outline")}
        >
          Message us on WhatsApp
        </a>
      </div>
      <p className="mt-6 text-center text-[13px] text-ink/55">
        Need to change something? Call{" "}
        <a href={phone.href} className="underline underline-offset-2">
          {phone.display}
        </a>{" "}
        ·{" "}
        <Link href={links.home.href} className="underline underline-offset-2">
          Back to home
        </Link>
      </p>
    </div>
  );
}
