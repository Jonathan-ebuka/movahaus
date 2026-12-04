import { staff } from "@/content/booking";
import {
  type BookingState,
  amounts,
  formatMinutes,
  formatTime,
  hasTimed,
  isTimed,
  itemMinutes,
  itemPrice,
  longDate,
  naira,
  staffById,
  totalMinutes,
} from "@/lib/booking";

/**
 * The booking at a glance: when, who, what, with whom, how long and how much.
 * `assignments` names the instructor picked for "Any available" sessions.
 */
export function Summary({
  state,
  assignments = {},
  showDiscount = false,
}: {
  state: BookingState;
  assignments?: Record<string, string>;
  showDiscount?: boolean;
}) {
  const guests = state.guests.filter((g) => g.items.length > 0);
  const money = amounts(state);
  const minutes = totalMinutes(state);

  if (guests.length === 0) return <p className="text-[14px] text-ink/55">Nothing added yet.</p>;

  return (
    <div className="grid gap-4">
      {state.date && (
        <div className="rounded-xl bg-ink/[0.04] px-4 py-3">
          <p className="text-[14px] font-semibold">{longDate(state.date)}</p>
          <p className="text-[13px] text-ink/55">
            {hasTimed(state) ? (state.time ? `${formatTime(state.time)} · ${formatMinutes(minutes)}` : "Time not picked") : "Start date"}
          </p>
        </div>
      )}
      {guests.map((g) => (
        <div key={g.id}>
          <p className="mb-1.5 text-[12px] font-medium tracking-[0.04em] text-ink/50 uppercase">{g.name || "Guest"}</p>
          <ul className="grid gap-2">
            {g.items.map((item) => {
              const who = staffById(item.staffId)?.name ?? (assignments[item.id] ? staffById(assignments[item.id])?.name : null);
              return (
                <li key={item.id} className="flex justify-between gap-3 text-[14px]">
                  <span className="min-w-0">
                    <span className="block font-medium">
                      {item.service}
                      {item.option && <span className="font-normal text-ink/60"> · {item.option}</span>}
                    </span>
                    <span className="block text-[12px] text-ink/55">
                      {[
                        isTimed(item) ? formatMinutes(itemMinutes(item)) : "Valid one month",
                        isTimed(item) && staff.length ? (who ?? "Any available instructor") : null,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </span>
                  <span className="shrink-0">{naira(itemPrice(item))}</span>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      <div className="grid gap-1.5 border-t border-ink/[0.07] pt-3">
        {minutes > 0 && (
          <div className="flex justify-between text-[13px] text-ink/55">
            <span>Duration</span>
            <span>{formatMinutes(minutes)}</span>
          </div>
        )}
        {showDiscount && money.discount > 0 && (
          <div className="flex justify-between text-[13px] text-[#4f6b45]">
            <span>Promo</span>
            <span>−{naira(money.discount)}</span>
          </div>
        )}
        <div className="flex justify-between text-[16px] font-semibold">
          <span>Total</span>
          <span>{naira(showDiscount ? money.total : money.subtotal)}</span>
        </div>
      </div>
    </div>
  );
}
