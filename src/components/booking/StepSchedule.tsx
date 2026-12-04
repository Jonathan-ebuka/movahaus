"use client";

import { useState } from "react";
import { staff } from "@/content/booking";
import {
  ANY_STAFF,
  type BookingState,
  type Reservation,
  formatMinutes,
  formatTime,
  hasTimed,
  isOpen,
  isTimed,
  parseDate,
  plan,
  qualifiedStaff,
  slotsFor,
  staffById,
  totalMinutes,
  upcomingDays,
} from "@/lib/booking";
import { Avatar, Hint, Panel, PanelTitle, Screen } from "./ui";

const WEEKDAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const teaches = (days: number[]) => days.map((d) => WEEKDAY[d]).join(", ");

type Props = {
  state: BookingState;
  update: (fn: (s: BookingState) => BookingState) => void;
  existing: Reservation[];
  notice: string | null;
};

/** Step 2: instructors and a time that suits everyone. */
export function StepSchedule({ state, update, existing, notice }: Props) {
  const [openItem, setOpenItem] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const timed = hasTimed(state);
  const days = upcomingDays();

  // Which days have room, and the start times on the chosen day.
  const slotsByDay = Object.fromEntries(days.map((d) => [d, timed ? slotsFor(state, d, existing) : []]));
  const available = (d: string) => (timed ? slotsByDay[d].length > 0 : isOpen(d));
  const slots = state.date ? slotsByDay[state.date] ?? [] : [];
  const fit = state.date && state.time ? plan(state, state.date, state.time, existing) : null;

  const [week, setWeek] = useState(() => Math.max(0, Math.floor(Math.max(0, state.date ? days.indexOf(state.date) : 0) / 7)));
  const shown = days.slice(week * 7, week * 7 + 7);
  const weeks = Math.ceil(days.length / 7);

  const setStaff = (itemId: string, staffId: string) => {
    update((s) => ({
      ...s,
      time: null,
      guests: s.guests.map((g) => ({ ...g, items: g.items.map((i) => (i.id === itemId ? { ...i, staffId } : i)) })),
    }));
    setOpenItem(null);
    setQuery("");
  };

  const periods = [
    { label: "Morning", match: (t: string) => t < "12:00" },
    { label: "Afternoon", match: (t: string) => t >= "12:00" && t < "17:00" },
    { label: "Evening", match: (t: string) => t >= "17:00" },
  ];

  return (
    <Screen
      title={timed ? "Choose a time" : "Choose a start date"}
      intro={timed ? `Your appointment takes ${formatMinutes(totalMinutes(state))}. We only show times when everyone’s instructors are free.` : "Your pack or membership starts on this day."}
    >
      {notice && <p className="rounded-xl bg-[#f6e3dc] px-4 py-3 text-[14px] text-[#7a3422]">{notice}</p>}

      {timed && (
        <Panel>
          <PanelTitle>Instructors</PanelTitle>
          <ul className="divide-y divide-ink/[0.07] border-t border-ink/[0.07]">
            {state.guests.flatMap((g) =>
              g.items.filter(isTimed).map((item) => {
                const chosen = staffById(item.staffId);
                const assigned = fit ? staffById(fit.assignments[item.id]) : null;
                const open = openItem === item.id;
                const q = query.trim().toLowerCase();
                const options = qualifiedStaff(item.service).filter(
                  (s) => !q || s.name.toLowerCase().includes(q) || s.specialties.some((sp) => sp.toLowerCase().includes(q)),
                );
                return (
                  <li key={item.id} className="px-5 py-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[14px] font-semibold">
                          {item.service} <span className="font-normal text-ink/55">· {g.name}</span>
                        </p>
                        <p className="text-[13px] text-ink/55">
                          {chosen ? chosen.name : assigned ? `Any available (${assigned.name})` : "Any available"}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-expanded={open}
                        onClick={() => {
                          setOpenItem(open ? null : item.id);
                          setQuery("");
                        }}
                        className="shrink-0 text-[13px] font-medium underline underline-offset-4"
                      >
                        {open ? "Done" : "Change"}
                      </button>
                    </div>
                    {open && (
                      <div className="animate-fade-in mt-3 grid gap-2">
                        <input
                          type="search"
                          value={query}
                          onChange={(e) => setQuery(e.target.value)}
                          placeholder="Search by name or specialty"
                          aria-label="Search instructors"
                          className="w-full rounded-xl border border-ink/12 px-4 py-2.5 text-[14px] outline-none focus:border-ink"
                        />
                        {[{ id: ANY_STAFF, name: "Any available", line: "The first free instructor who teaches this" }, ...options.map((s) => ({ id: s.id, name: s.name, line: `${s.specialties.join(", ")} · ${teaches(s.days)}` }))].map(
                          (option) => {
                            const on = item.staffId === option.id;
                            return (
                              <button
                                key={option.id}
                                type="button"
                                aria-pressed={on}
                                onClick={() => setStaff(item.id, option.id)}
                                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${on ? "bg-ink text-cream" : "bg-ink/[0.04] hover:bg-ink/[0.08]"}`}
                              >
                                {option.id === ANY_STAFF ? (
                                  <span aria-hidden className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${on ? "bg-cream/15" : "bg-white"}`}>
                                    ✦
                                  </span>
                                ) : (
                                  <Avatar name={option.name} on={on} />
                                )}
                                <span className="min-w-0">
                                  <span className="block text-[14px] font-semibold">{option.name}</span>
                                  <span className={`block text-[12px] ${on ? "text-cream/65" : "text-ink/55"}`}>{option.line}</span>
                                </span>
                              </button>
                            );
                          },
                        )}
                        {options.length === 0 && <p className="px-1 text-[13px] text-ink/55">No instructor matches “{query}”.</p>}
                      </div>
                    )}
                  </li>
                );
              }),
            )}
          </ul>
        </Panel>
      )}

      <Panel className="p-5">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-[15px] font-semibold">
            {parseDate(shown[0]).toLocaleDateString("en-GB", { month: "long", year: "numeric" })}
          </p>
          <div className="flex gap-1">
            {[
              { label: "Previous week", glyph: "‹", to: week - 1 },
              { label: "Next week", glyph: "›", to: week + 1 },
            ].map((a) => (
              <button
                key={a.label}
                type="button"
                aria-label={a.label}
                disabled={a.to < 0 || a.to >= weeks}
                onClick={() => setWeek(a.to)}
                className="grid h-8 w-8 place-items-center rounded-full text-[20px] leading-none hover:bg-ink/[0.06] disabled:opacity-25 disabled:hover:bg-transparent"
              >
                {a.glyph}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-7 gap-1">
          {shown.map((d) => {
            const day = parseDate(d);
            const on = state.date === d;
            const free = available(d);
            return (
              <button
                key={d}
                type="button"
                disabled={!free}
                aria-pressed={on}
                aria-label={`${day.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}${free ? "" : ", unavailable"}`}
                onClick={() => update((s) => ({ ...s, date: d, time: null }))}
                className="group flex flex-col items-center gap-1.5 py-1 disabled:cursor-not-allowed"
              >
                <span className="text-[11px] font-medium text-ink/50 uppercase">{WEEKDAY[day.getDay()].slice(0, 2)}</span>
                <span
                  className={`grid h-10 w-10 place-items-center rounded-full text-[15px] font-semibold transition-colors ${
                    on ? "bg-ink text-cream" : free ? "group-hover:bg-ink/[0.06]" : "text-ink/25 line-through"
                  }`}
                >
                  {day.getDate()}
                </span>
                <span aria-hidden className={`h-1 w-1 rounded-full ${free && !on ? "bg-[#7d8f74]" : "bg-transparent"}`} />
              </button>
            );
          })}
        </div>

        {timed && state.date && (
          <div className="mt-5 border-t border-ink/[0.07] pt-5">
            {slots.length === 0 ? (
              <p className="text-[14px] text-ink/55">No times left on this day. Try another day or a different instructor.</p>
            ) : (
              periods.map((p) => {
                const times = slots.filter(p.match);
                if (!times.length) return null;
                return (
                  <div key={p.label} className="mb-4 last:mb-0">
                    <p className="mb-2 text-[13px] font-medium text-ink/55">{p.label}</p>
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                      {times.map((t) => {
                        const on = state.time === t;
                        return (
                          <button
                            key={t}
                            type="button"
                            aria-pressed={on}
                            onClick={() => update((s) => ({ ...s, time: t }))}
                            className={`rounded-xl py-2.5 text-[14px] font-semibold transition-colors ${on ? "bg-ink text-cream" : "bg-ink/[0.04] hover:bg-ink/[0.09]"}`}
                          >
                            {formatTime(t)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
        {!timed && <p className="mt-4 text-[13px] text-ink/55">Pick any day the studio is open.</p>}
      </Panel>

      {timed && staff.length > 0 && <Hint>Times are held for you once your payment goes through.</Hint>}
    </Screen>
  );
}
