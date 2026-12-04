import { book, phone, site, visit } from "@/content/site";
import { Monogram } from "./Brand";
import { CtaPill } from "./CtaPill";

/**
 * Closing section on every page, split 50/50: the heading with ways to get in
 * touch on the left, and the invitation card with the booking button on the
 * right.
 */
export function VisitSection({
  hideTextOnMobile = false,
  hideTextOnDesktop = false,
  cta = book,
}: {
  /** Show only the invitation card on phones. */
  hideTextOnMobile?: boolean;
  /** Show only the invitation card, centred, on tablet and desktop. */
  hideTextOnDesktop?: boolean;
  /** The invitation card's button; booking by default. */
  cta?: { label: string; href: string };
} = {}) {
  return (
    <section id="visit" className="scroll-mt-16 px-5 py-20 sm:px-8 sm:py-28">
      <div
        className={`mx-auto grid max-w-6xl gap-12 md:gap-6 ${
          hideTextOnDesktop ? "md:max-w-xl md:grid-cols-1" : "md:grid-cols-2"
        }`}
      >
        <div
          className={`flex-col justify-center gap-10 text-center md:py-2 md:text-left ${hideTextOnMobile ? "hidden" : "flex"} ${
            hideTextOnDesktop ? "md:hidden" : "md:flex"
          }`}
        >
          <div>
            <h2 data-reveal="lines" className="text-5xl leading-[0.95] font-bold tracking-[-0.035em] uppercase lg:text-6xl">
              {visit.heading}
            </h2>
            <p data-reveal="up" data-reveal-delay="0.2" className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-umber md:mx-0">{visit.questions}</p>
            <div data-reveal="up" data-reveal-delay="0.3" className="mt-7 flex flex-wrap justify-center gap-3 md:justify-start">
              <CtaPill label={phone.label} href={phone.href} variant="solid-dark" />
              <CtaPill label="Instagram" href={site.instagramUrl} external variant="outline-dark" />
            </div>
          </div>
        </div>

        <div data-reveal="up" data-reveal-delay="0.15" className="flex min-h-[420px] flex-col items-center justify-between gap-10 rounded-[10px] bg-umber p-6 text-center text-cream sm:p-8">
          <Monogram className="w-8" />
          <p data-reveal="lines" data-reveal-delay="0.35" className="max-w-md text-3xl leading-[1] font-bold tracking-[-0.035em] uppercase lg:text-4xl">
            {site.invitation}
          </p>
          <CtaPill label={cta.label} href={cta.href} />
        </div>
      </div>
    </section>
  );
}
