"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useEffect, useRef } from "react";
import type { GalleryImage } from "@/content/site";
import { CtaPill } from "../CtaPill";

type Props = {
  title: string;
  images: readonly GalleryImage[];
  focus: { src: string; alt: string };
  services: readonly { name: string }[];
  menuHref: string;
};

/** Reduced-motion version of the gallery sequence: no pinning or parallax, just soft fades. */
export function StaticSequence({ title, images, focus, services, menuHref }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      for (const el of gsap.utils.toArray<HTMLElement>("[data-fade]")) {
        gsap.from(el, {
          opacity: 0,
          duration: 0.6,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 90%", toggleActions: "play none none reverse" },
        });
      }
    }, rootRef);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef}>
      <section id="gallery" className="bg-white px-5 py-24 sm:px-8">
        <h2
          data-fade
          className="text-center text-[34px] leading-none font-bold tracking-[-0.045em] uppercase md:text-[48px]"
        >
          {title}
          <sup className="ml-1 align-super text-[0.38em] font-medium tracking-normal">
            ({String(images.length).padStart(2, "0")})
          </sup>
        </h2>
        <div className="mt-16 columns-2 gap-4 md:columns-4">
          {images.map((image) => (
            <div
              key={image.src}
              data-fade
              className="relative mb-4 break-inside-avoid"
              // Very tall or very wide crops are trimmed so the grid stays even.
              style={{ aspectRatio: Math.min(Math.max(image.aspect, 0.7), 2) }}
            >
              <Image
                src={image.src}
                alt={image.alt}
                fill
                sizes="(min-width: 768px) 25vw, 50vw"
                className="rounded-[3px] object-cover"
              />
            </div>
          ))}
        </div>
      </section>

      <section className="relative overflow-hidden text-white">
        <Image src={focus.src} alt={focus.alt} fill sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-black/50" />
        <div className="relative mx-auto grid max-w-6xl gap-14 px-5 py-28 sm:px-8">
          <ul data-fade className="text-center text-[6.6vw] leading-[1.02] font-medium tracking-[-0.035em] uppercase md:text-[3.6vw]">
            {services.map((service) => (
              <li key={service.name} className="text-balance">{service.name}</li>
            ))}
          </ul>
          <div data-fade className="justify-self-center">
            <CtaPill label="View the class guide" href={menuHref} />
          </div>
        </div>
      </section>
    </div>
  );
}
