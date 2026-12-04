"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import { prefersReducedMotion } from "@/lib/pageVisible";

type Props = {
  title: string[];
  color: string;
  image: { src: string; alt: string };
  href: string;
  footer: [string, string];
};

/**
 * Hand-off to the next page: a colour panel with the next title on the left,
 * its photo on the right. The whole section is one link; clicking it wipes
 * the colour panel across the screen before navigating.
 */
export function NextProject({ title, color, image, href, footer }: Props) {
  const root = useRef<HTMLAnchorElement>(null);
  const wipe = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const lines = q("[data-next-line]");
      const frame = q("[data-next-media]")[0];
      if (prefersReducedMotion()) {
        gsap.set(lines, { y: 0, yPercent: 0 });
        return;
      }
      gsap.fromTo(lines, { y: 0, yPercent: 110 }, {
        y: 0, yPercent: 0, duration: 0.9, stagger: 0.08, ease: "power4.out",
        scrollTrigger: { trigger: root.current, start: "top 80%", once: true },
      });
      gsap.fromTo(frame, { scale: 1.15 }, {
        scale: 1, ease: "none",
        scrollTrigger: { trigger: root.current, start: "top bottom", end: "top top", scrub: true },
      });
    },
    { scope: root },
  );

  const onClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    const panel = root.current?.querySelector<HTMLElement>("[data-next-panel]");
    const overlay = wipe.current;
    if (!panel || !overlay || prefersReducedMotion()) {
      router.push(href);
      return;
    }
    const rect = panel.getBoundingClientRect();
    const W = window.innerWidth;
    const H = window.innerHeight;
    const from = `inset(${Math.max(rect.top, 0)}px ${W - rect.right}px ${Math.max(H - rect.bottom, 0)}px ${rect.left}px)`;
    gsap.fromTo(
      overlay,
      { clipPath: from, visibility: "visible" },
      { clipPath: "inset(0px 0px 0px 0px)", duration: 0.6, ease: "power3.inOut", onComplete: () => router.push(href) },
    );
  };

  return (
    <>
      <div aria-hidden className="h-[6vh] bg-[#0B0B0B]" />
      <a
        ref={root}
        href={href}
        data-transition="none"
        onClick={onClick}
        className="group relative grid min-h-svh grid-rows-[1fr_auto] text-[#F2F2F2] md:h-svh md:grid-cols-2 md:grid-rows-1"
      >
        <div data-next-panel className="relative flex min-h-[45svh] flex-col justify-end p-4 pb-12 md:p-6 md:pb-14" style={{ background: color }}>
          <h2 className="text-[12vw] leading-[0.9] font-bold tracking-[-0.045em] uppercase transition-transform duration-500 ease-out group-hover:translate-x-2 md:text-[5.5vw]">
            {title.map((line) => (
              <span key={line} className="block overflow-hidden">
                <span data-next-line className="block" style={{ transform: "translateY(110%)" }}>
                  {line}
                </span>
              </span>
            ))}
          </h2>
        </div>
        <div className="relative min-h-[50svh] overflow-hidden">
          <div data-next-media className="absolute inset-0">
            <Image
              src={image.src}
              alt={image.alt}
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 flex justify-between px-4 py-3 text-[11px] font-medium tracking-[0.06em] uppercase md:px-6">
          <span>{footer[0]}</span>
          <span>{footer[1]}</span>
        </div>
      </a>
      <div ref={wipe} aria-hidden className="pointer-events-none invisible fixed inset-0 z-[85]" style={{ background: color }} />
    </>
  );
}
