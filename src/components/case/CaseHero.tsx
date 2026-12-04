"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useRef } from "react";
import { prefersReducedMotion, whenPageVisible } from "@/lib/pageVisible";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type Props = { title: string[]; image: { src: string; alt: string } };

/**
 * Accent-coloured hero: a huge three-line title bottom-left,
 * a small photo bottom-right. Scrolling pins the hero while the photo grows
 * from its bottom-right corner to fill the screen and the title slides away
 * beneath it; then it unpins and the page carries on. Phones get the same
 * growth without the pin.
 */
export function CaseHero({ title, image }: Props) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const q = gsap.utils.selector(el);
      const media = q("[data-hero-media]")[0];
      const img = q("[data-hero-img]")[0];
      const titleEl = q("[data-hero-title]")[0];
      const lines = q("[data-hero-line]");
      const desktop = window.matchMedia("(min-width: 768px)").matches;

      // The photo is a full-screen layer clipped down to the thumbnail.
      const thumbClip = () => {
        const W = el.clientWidth;
        const H = el.clientHeight;
        const side = desktop ? 24 : 16;
        const bottom = desktop ? 24 : 104;
        const w = desktop ? W * 0.14 : W * 0.42;
        const h = (w * 11) / 16;
        return `inset(${H - bottom - h}px ${side}px ${bottom}px ${W - side - w}px)`;
      };
      gsap.set(media, { clipPath: thumbClip() });

      if (prefersReducedMotion()) {
        whenPageVisible().then(() =>
          gsap.to([media, ...lines], { opacity: 1, y: 0, yPercent: 0, duration: 0.3 }),
        );
        return;
      }

      gsap.set(img, { scale: 1.15 });
      whenPageVisible().then(() => {
        gsap
          .timeline()
          .fromTo(lines, { y: 0, yPercent: 110 }, { y: 0, yPercent: 0, duration: 0.9, stagger: 0.08, ease: "power4.out" }, 0.1)
          .fromTo(
            media,
            { opacity: 0, scale: 0.9, transformOrigin: "100% 100%" },
            { opacity: 1, scale: 1, duration: 0.9, ease: "power3.out", clearProps: "transform" },
            0.3,
          );
      });

      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: () => `+=${el.clientHeight}`,
            pin: desktop,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        })
        .fromTo(media, { clipPath: () => thumbClip() }, { clipPath: "inset(0px 0px 0px 0px)" }, 0)
        .fromTo(img, { scale: 1.15 }, { scale: 1 }, 0)
        .fromTo(titleEl, { y: 0 }, { y: () => -el.clientHeight * (desktop ? 1 : 0.4) }, 0);
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative h-svh min-h-[560px] overflow-hidden bg-[var(--accent)] text-[#F2F2F2]">
      <div
        data-hero-title
        className="absolute inset-x-4 bottom-[calc(104px+29vw+20px)] md:inset-x-6 md:bottom-6"
      >
        <h1 className="text-[14vw] leading-[0.9] font-bold tracking-[-0.045em] uppercase md:text-[10vw]">
          {title.map((line) => (
            <span key={line} className="block overflow-hidden">
              <span data-hero-line className="block" style={{ transform: "translateY(110%)" }}>
                {line}
              </span>
            </span>
          ))}
        </h1>
      </div>

      <div data-hero-media className="absolute inset-0 z-10 overflow-hidden opacity-0">
        <Image
          data-hero-img
          src={image.src}
          alt={image.alt}
          fill
          sizes="100vw"
          loading="eager"
          fetchPriority="high"
          className="object-cover will-change-transform"
        />
      </div>
    </section>
  );
}
