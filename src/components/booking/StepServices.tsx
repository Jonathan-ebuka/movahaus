"use client";

import { useState } from "react";
import type { BookingGroup } from "@/content/site";
import { serviceRules } from "@/content/booking";
import {
  ANY_STAFF,
  type BookingState,
  bookable,
  formatMinutes,
  guestMinutes,
  itemPrice,
  naira,
  newId,
} from "@/lib/booking";
import { Avatar, Hint, Panel, PanelTitle, Screen, Tabs, TextButton } from "./ui";

const GROUPS: BookingGroup[] = ["Classes", "Private sessions", "Memberships"];

type Props = {
  state: BookingState;
  update: (fn: (s: BookingState) => BookingState) => void;
  activeGuest: string;
  setActiveGuest: (id: string) => void;
};

/** Step 1: pick services and who each one is for. */
export function StepServices({ state, update, activeGuest, setActiveGuest }: Props) {
  const [tab, setTab] = useState<BookingGroup>("Classes");
  const [openPack, setOpenPack] = useState<string | null>(null);
  const guest = state.guests.find((g) => g.id === activeGuest) ?? state.guests[0];

  const editGuest = (fn: (g: typeof guest) => typeof guest) =>
    update((s) => ({ ...s, guests: s.guests.map((g) => (g.id === guest.id ? fn(g) : g)), time: null }));

  const addItem = (service: string, option: string | null = null) =>
    editGuest((g) => ({ ...g, items: [...g.items, { id: newId("item"), service, option, staffId: ANY_STAFF }] }));

  const addGuest = () => {
    const id = newId("guest");
    update((s) => ({ ...s, guests: [...s.guests, { id, name: `Guest ${s.guests.length}`, items: [] }], time: null }));
    setActiveGuest(id);
  };

  const removeGuest = () => {
    update((s) => ({ ...s, guests: s.guests.filter((g) => g.id !== guest.id), time: null }));
    setActiveGuest("me");
  };

  return (
    <Screen title="Choose services" intro="Add sessions for yourself, and for anyone coming with you.">
      {/* Who */}
      <Panel>
        <PanelTitle>Booking for</PanelTitle>
        <div className="flex gap-2 overflow-x-auto px-5 pb-4">
          {state.guests.map((g) => {
            const on = g.id === guest.id;
            return (
              <button
                key={g.id}
                type="button"
                aria-pressed={on}
                onClick={() => setActiveGuest(g.id)}
                className={`flex shrink-0 items-center gap-2 rounded-full py-1 pr-4 pl-1 text-[14px] font-medium transition-colors ${
                  on ? "bg-ink text-cream" : "bg-ink/[0.05] hover:bg-ink/[0.1]"
                }`}
              >
                <Avatar name={g.name} on={!on} />
                {g.name || "Guest"}
                {g.items.length > 0 && <span className={on ? "text-cream/60" : "text-ink/45"}>{g.items.length}</span>}
              </button>
            );
          })}
          <button
            type="button"
            onClick={addGuest}
            className="flex shrink-0 items-center gap-2 rounded-full border border-dashed border-ink/25 px-4 text-[14px] font-medium hover:border-ink"
          >
            + Add guest
          </button>
        </div>

        <div className="border-t border-ink/[0.07] px-5 py-4">
          {guest.id !== "me" && (
            <div className="mb-4 flex items-end gap-3">
              <label className="block flex-1">
                <span className="mb-1.5 block text-[13px] font-medium">Guest name</span>
                <input
                  value={guest.name}
                  onChange={(e) => editGuest((g) => ({ ...g, name: e.target.value }))}
                  className="w-full rounded-xl border border-ink/12 px-4 py-2.5 text-[15px] outline-none focus:border-ink"
                />
              </label>
              <button type="button" onClick={removeGuest} className="mb-2.5 text-[13px] font-medium text-ink/55 underline underline-offset-4 hover:text-ink">
                Remove guest
              </button>
            </div>
          )}
          {guest.items.length === 0 ? (
            <p className="text-[14px] text-ink/55">No services for {guest.id === "me" ? "you" : guest.name || "this guest"} yet. Add one below.</p>
          ) : (
            <ul className="grid gap-2">
              {guest.items.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 rounded-xl bg-ink/[0.04] px-4 py-3">
                  <span className="min-w-0">
                    <span className="block text-[14px] font-semibold">
                      {item.service}
                      {item.option && <span className="font-normal text-ink/60"> · {item.option}</span>}
                    </span>
                    <span className="block text-[12px] text-ink/55">
                      {[formatMinutes(serviceRules[item.service]?.minutes ?? 0), naira(itemPrice(item))].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                  <TextButton muted onClick={() => editGuest((g) => ({ ...g, items: g.items.filter((i) => i.id !== item.id) }))}>
                    Remove
                  </TextButton>
                </li>
              ))}
            </ul>
          )}
          {guestMinutes(guest) > 0 && (
            <p className="mt-3 text-[12px] text-ink/50">Sessions for one person run back to back: {formatMinutes(guestMinutes(guest))} in all.</p>
          )}
        </div>
      </Panel>

      {/* What */}
      <div className="mt-3">
        <Tabs label="Service type" value={tab} options={GROUPS} onChange={setTab} />
      </div>
      <Panel>
        <ul className="divide-y divide-ink/[0.07]">
          {bookable
            .filter((s) => s.group === tab)
            .map((s) => {
              const minutes = serviceRules[s.name]?.minutes ?? 0;
              const added = guest.items.filter((i) => i.service === s.name).length;
              const open = openPack === s.name;
              return (
                <li key={s.name} className="px-5 py-4">
                  <div className="flex items-start gap-4">
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-center gap-2 text-[15px] font-semibold">
                        {s.name}
                        {added > 0 && (
                          <span className="rounded-full bg-[#dfe4dc] px-2 py-0.5 text-[11px] font-medium text-[#2f352e]">Added{added > 1 ? ` ×${added}` : ""}</span>
                        )}
                      </p>
                      <p className="mt-0.5 text-[13px] text-ink/55">
                        {[minutes ? formatMinutes(minutes) : s.duration, s.category].filter(Boolean).join(" · ")}
                      </p>
                      <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-ink/65">{s.description}</p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-2">
                      <span className="text-[14px] font-semibold">{s.price?.replace(/ per (private )?session/, "")}</span>
                      <button
                        type="button"
                        aria-label={`Add ${s.name} for ${guest.name}`}
                        aria-expanded={s.options ? open : undefined}
                        onClick={() => (s.options ? setOpenPack(open ? null : s.name) : addItem(s.name))}
                        className="rounded-full bg-ink px-4 py-1.5 text-[13px] font-semibold text-cream transition-colors hover:bg-umber"
                      >
                        {s.options && open ? "Close" : "Add"}
                      </button>
                    </div>
                  </div>
                  {s.options && open && (
                    <div className="animate-fade-in mt-3 flex flex-wrap gap-2">
                      {s.options.map((o) => (
                        <button
                          key={o.label}
                          type="button"
                          onClick={() => {
                            addItem(s.name, o.label);
                            setOpenPack(null);
                          }}
                          className="rounded-full bg-ink/[0.05] px-4 py-2 text-[13px] font-medium hover:bg-ink/[0.1]"
                        >
                          + {o.label} <span className="text-ink/55">{o.price}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </li>
              );
            })}
        </ul>
      </Panel>
      {tab === "Memberships" && <Hint>Packs and memberships are valid for one month from the date you pick next.</Hint>}
    </Screen>
  );
}
