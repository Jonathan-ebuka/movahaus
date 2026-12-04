import type { ReactNode } from "react";
/** Opening block of an inner page: large heading and optional content below. */
export function PageIntro({
  heading,
  children,
  className = "bg-cream",
}: {
  heading: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section className={`px-5 pt-32 pb-20 sm:px-8 sm:pt-40 sm:pb-28 ${className}`}>
      <div className="mx-auto max-w-6xl">
        <h1 data-reveal="lines" className="max-w-5xl text-[12vw] leading-[0.92] font-bold tracking-[-0.04em] uppercase md:text-[7vw] xl:text-[100px]">
          {heading}
        </h1>
        {children}
      </div>
    </section>
  );
}
