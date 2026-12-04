import { gsap } from "gsap";
import { CtaPill } from "../CtaPill";

type Props = {
  services: readonly { name: string }[];
  href: string;
};

/** Words start this dim and brighten to full white as you scroll. */
const DIM = 0.22;

/**
 * Pinned over the zoomed photo: the menu as a centred list, one service per
 * line, each brightening from dim to white in turn as the visitor scrolls,
 * then a button to the menu page.
 */
export function MenuReveal({ services, href }: Props) {
  return (
    <div data-menu-reveal className="pointer-events-none absolute inset-0 text-white opacity-0" style={{ zIndex: 8 }}>
      {/* Phones: larger, more open lines, centred in the space between the
          hairline and the button. Desktop: a block near the top. */}
      <div className="absolute inset-x-5 top-[22%] bottom-[12.5rem] flex items-center justify-center text-center sm:inset-x-8 md:bottom-auto md:top-[20%] md:block">
        <ul className="space-y-[0.42em] text-[min(9vw,4.6vh)] leading-[1.02] font-medium tracking-[-0.035em] uppercase md:space-y-[0.1em] md:text-[3.6vw]">
          {services.map((service) => (
            <li key={service.name} data-menu-word className="text-balance" style={{ opacity: DIM }}>
              {service.name}
            </li>
          ))}
        </ul>
      </div>
      <div
        data-menu-cta
        className="pointer-events-auto absolute bottom-28 left-1/2 -translate-x-1/2 opacity-0 md:bottom-10"
      >
        <CtaPill label="Book now" href={href} />
      </div>
    </div>
  );
}

/** Fade the block in at `at`, brighten the lines across `duration`, then show the button. */
export function buildMenuReveal(
  tl: gsap.core.Timeline,
  stage: HTMLElement,
  { at, duration }: { at: number; duration: number },
) {
  const words = stage.querySelectorAll("[data-menu-word]");
  tl.fromTo("[data-menu-reveal]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15 }, at - 0.1);
  tl.fromTo(words, { opacity: DIM }, { opacity: 1, duration: 0.25, stagger: (duration - 0.5) / words.length, ease: "none" }, at + 0.1);
  tl.fromTo("[data-menu-cta]", { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.25, ease: "power2.out" }, at + duration - 0.4);
}
