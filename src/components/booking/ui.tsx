import type { ReactNode } from "react";

/** Shared building blocks for the booking screens. */

export const INPUT =
  "w-full rounded-xl border border-ink/12 bg-white px-4 py-3 text-[15px] outline-none transition-colors placeholder:text-ink/30 focus:border-ink aria-[invalid=true]:border-[#b4533c]";

export function buttonClass(kind: "solid" | "outline" | "ghost", disabled = false) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-[14px] font-semibold whitespace-nowrap transition-[color,background-color,border-color,transform,opacity] duration-200 active:scale-[0.98]";
  if (kind === "outline") return `${base} border border-ink/20 hover:border-ink`;
  if (kind === "ghost") return `${base} text-ink/70 hover:text-ink`;
  return `${base} bg-ink text-cream hover:bg-umber ${disabled ? "pointer-events-none opacity-30" : ""}`;
}

export function Screen({ title, intro, children }: { title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-[28px] leading-tight font-semibold tracking-[-0.025em] md:text-[34px]">{title}</h2>
      {intro && <p className="mt-2 text-[15px] text-ink/60">{intro}</p>}
      <div className="mt-6 grid gap-3">{children}</div>
    </section>
  );
}

export function Panel({ className = "", children }: { className?: string; children: ReactNode }) {
  return <div className={`overflow-hidden rounded-2xl border border-ink/[0.08] bg-white ${className}`}>{children}</div>;
}

export function PanelTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 px-5 pt-4 pb-3">
      <p className="text-[13px] font-medium text-ink/55">{children}</p>
      {action}
    </div>
  );
}

export function TextButton({ onClick, children, muted = false }: { onClick: () => void; children: ReactNode; muted?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 text-[13px] font-medium underline underline-offset-4 ${muted ? "text-ink/55 hover:text-ink" : ""}`}
    >
      {children}
    </button>
  );
}

export function Pill({
  on,
  onClick,
  children,
  className = "",
}: {
  on: boolean;
  onClick: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`rounded-full px-4 py-2 text-[13px] font-medium transition-colors ${
        on ? "bg-ink text-cream" : "bg-ink/[0.05] hover:bg-ink/[0.1]"
      } ${className}`}
    >
      {children}
    </button>
  );
}

export function Tabs<T extends string>({ value, options, onChange, label }: { value: T; options: readonly T[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="flex w-fit max-w-full overflow-x-auto rounded-full bg-ink/[0.06] p-1">
      {options.map((option) => (
        <button
          key={option}
          role="tab"
          type="button"
          aria-selected={value === option}
          onClick={() => onChange(option)}
          className={`shrink-0 rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors sm:px-4 ${
            value === option ? "bg-white text-ink shadow-[0_1px_3px_rgba(58,47,39,0.12)]" : "text-ink/60 hover:text-ink"
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

export function Field({
  label,
  required,
  error,
  className = "",
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-[13px] font-medium">
        {label}
        {!required && <span className="font-normal text-ink/40"> · optional</span>}
      </span>
      {children}
      {error && <span className="mt-1.5 block text-[12px] text-[#b4533c]">{error}</span>}
    </label>
  );
}

export function Hint({ children }: { children: ReactNode }) {
  return <p className="px-1 text-[13px] leading-relaxed text-ink/55">{children}</p>;
}

export function Row({ label, value, strong = false, muted = false }: { label: ReactNode; value: ReactNode; strong?: boolean; muted?: boolean }) {
  return (
    <div className={`flex justify-between gap-4 ${strong ? "text-[16px] font-semibold" : "text-[14px]"} ${muted ? "text-ink/55" : ""}`}>
      <span>{label}</span>
      <span className="text-right">{value}</span>
    </div>
  );
}

export function Avatar({ name, on = false }: { name: string; on?: boolean }) {
  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <span
      aria-hidden
      className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-[12px] font-semibold ${
        on ? "bg-ink text-cream" : "bg-[#dfe4dc] text-[#2f352e]"
      }`}
    >
      {initials || "?"}
    </span>
  );
}
