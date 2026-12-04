"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { REDUCED_MOTION } from "@/lib/useMediaQuery";

gsap.registerPlugin(ScrollTrigger, SplitText);

/** Fired by PageTransition when its cover lifts off a new page. */
export const UNCOVERED_EVENT = "mova:uncovered";

/**
 * Entrance animations for anything marked `data-reveal`, each played once as
 * it scrolls into view:
 * - `up`: fades and lifts into place.
 * - `lines`: text rises line by line out of a mask.
 * - `image`: a photo frame unveils upward while the photo settles from a zoom.
 * - `stagger`: the element's children come in one after another.
 * `data-reveal-delay` (seconds) delays one. Elements start hidden via CSS
 * (`.js [data-reveal]`), so nothing flashes before this runs.
 */
export function ScrollReveals() {
  const pathname = usePathname();

  useEffect(() => {
    const elements = gsap.utils.toArray<HTMLElement>("[data-reveal]");
    if (window.matchMedia(REDUCED_MOTION).matches) {
      gsap.set(elements, { opacity: 1, visibility: "visible" });
      return;
    }

    let ctx: gsap.Context | undefined;
    let cancelled = false;

    const run = () => {
      if (cancelled) return;
      ctx = gsap.context(() => {
        for (const el of elements) {
          const kind = el.dataset.reveal;
          const delay = Number(el.dataset.revealDelay ?? 0);
          const scrollTrigger = { trigger: el, start: "top 90%", once: true };

          if (kind === "lines") {
            gsap.set(el, { autoAlpha: 1 });
            const split = SplitText.create(el, { type: "lines", mask: "lines" });
            gsap.from(split.lines, {
              yPercent: 110,
              duration: 1.2,
              stagger: 0.09,
              delay,
              ease: "power4.out",
              scrollTrigger,
              onComplete: () => split.revert(),
            });
          } else if (kind === "image") {
            gsap.set(el, { autoAlpha: 1 });
            gsap.fromTo(
              el,
              { clipPath: "inset(100% 0% 0% 0%)" },
              { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, delay, ease: "expo.out", scrollTrigger },
            );
            const img = el.querySelector("img");
            if (img) {
              gsap.fromTo(img, { scale: 1.25 }, { scale: 1, duration: 2, delay, ease: "expo.out", scrollTrigger, clearProps: "transform" });
            }
          } else if (kind === "stagger") {
            gsap.set(el, { autoAlpha: 1 });
            const children = Array.from(el.children) as HTMLElement[];
            gsap.fromTo(
              children,
              { autoAlpha: 0, y: 60 },
              { autoAlpha: 1, y: 0, duration: 1.1, delay, stagger: 0.09, ease: "power3.out", scrollTrigger, clearProps: "transform" },
            );
            const imgs = el.querySelectorAll("img");
            if (imgs.length) {
              gsap.fromTo(imgs, { scale: 1.15 }, { scale: 1, duration: 1.8, delay, stagger: 0.09, ease: "expo.out", scrollTrigger, clearProps: "transform" });
            }
          } else {
            gsap.fromTo(
              el,
              { autoAlpha: 0, y: 40 },
              { autoAlpha: 1, y: 0, duration: 1.1, delay, ease: "power3.out", scrollTrigger, clearProps: "transform" },
            );
          }
        }
      });
      ScrollTrigger.refresh();
    };

    // Wait for fonts (so lines split correctly) and for the page cover to lift.
    const covered = document.documentElement.dataset.covered === "1";
    const uncovered = covered
      ? new Promise<void>((resolve) => window.addEventListener(UNCOVERED_EVENT, () => resolve(), { once: true }))
      : Promise.resolve();
    Promise.all([document.fonts.ready, uncovered]).then(run);

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [pathname]);

  return null;
}
