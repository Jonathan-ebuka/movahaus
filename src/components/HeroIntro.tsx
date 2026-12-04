"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Image from "next/image";
import { type CSSProperties, type RefObject, useRef, useState } from "react";
import { INTRO_PLAYED_KEY as PLAYED_KEY, markIntroPlayed } from "@/lib/intro";
import { lockScroll, unlockScroll } from "@/lib/scroll";
import { CtaPill } from "./CtaPill";
import { REDUCED_MOTION } from "@/lib/useMediaQuery";
import {
  TILE_HEIGHT_EM,
  TILE_WIDTH_EM,
  TileLetters,
  useLetterTiles,
  useAutoLetterTiles,
  useAutoTileEnabled,
  useTileEffectEnabled,
} from "./LetterTiles";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/** Background slideshow: seconds each photo is shown, and the crossfade length. */
const SLIDE_HOLD = 6;
const SLIDE_FADE = 1.8;

type Props = {
  /** Headline, one entry per line. */
  title: readonly string[];
  /** Buttons under the headline. */
  book: { label: string; href: string };
  call: { label: string; href: string };
  /** Tiny labels shown left, centre and right while the photo opens. */
  words: readonly [string, string, string];
  /** Background photos, shown one after another; the intro opens on the first. */
  images: readonly { src: string; alt: string; position: string }[];
  /** Phone-only background photos (portrait). */
  mobileImages: readonly { src: string; alt: string; position: string }[];
  intro: string;
  /** Photos the title's letters turn into on hover, after the intro. */
  tiles: readonly string[];
};

/**
 * The home hero, which is also the page-load preloader. The hero photo opens
 * from a speck into a portrait window, then to full bleed, and the hero's own
 * title and UI reveal over it: one element, one GSAP timeline, no cut.
 *
 * Until the timeline runs, `data-state="pending"` styles (globals.css) hold
 * everything in its starting state, so nothing flashes before JS starts.
 * On repeat visits in the same session, or with reduced motion, it skips to
 * the final state with a short fade.
 */
export function HeroIntro({ title, words, images, mobileImages, intro, tiles, book, call }: Props) {
  const root = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const mobileImageRef = useRef<HTMLImageElement>(null);
  const [done, setDone] = useState(false);
  const tileCapable = useTileEffectEnabled();
  const autoTiles = useAutoTileEnabled();
  useLetterTiles(root, titleRef, done);
  useAutoLetterTiles(titleRef, done);

  useGSAP(
    (_context, contextSafe) => {
      const el = root.current!;
      const q = gsap.utils.selector(el);
      const stage = q("[data-stage]")[0];
      const windowEl = q("[data-window]")[0];
      const media = q("[data-media]")[0];
      const chrome = document.querySelectorAll("[data-site-chrome]");
      const isDesktop = () => window.matchMedia("(min-width: 768px)").matches;


      let played = false;
      try {
        played = sessionStorage.getItem(PLAYED_KEY) === "1";
      } catch {}
      const skip = played || window.matchMedia(REDUCED_MOTION).matches;

      const loaded = new Promise<void>((resolve) => {
        const img = isDesktop() ? imageRef.current : mobileImageRef.current;
        if (!img || (img.complete && img.naturalWidth > 0)) return resolve();
        img.addEventListener("load", () => resolve(), { once: true });
        img.addEventListener("error", () => resolve(), { once: true });
        window.setTimeout(resolve, 6000); // never hold the page on a slow image
      });

      const finish = contextSafe!(() => {
        el.dataset.state = "done";
        gsap.set([windowEl, media, ...q("[data-char]"), ...q("[data-intro-hide]"), ...q("[data-word]"), q("[data-speck]")[0]], {
          clearProps: "all",
        });
        gsap.set(chrome, { clearProps: "opacity,transform" });
        unlockScroll();
        markIntroPlayed();
        setDone(true);
        ScrollTrigger.refresh();
        startSlideshow();
      });

      // After the intro, cycle the background photos: each new one fades in
      // over the last while easing out of a slight zoom. Off with reduced motion.
      const startSlideshow = contextSafe!(() => {
        const slides = q(`[data-slides="${isDesktop() ? "desktop" : "mobile"}"] [data-slide]`);
        if (slides.length < 2 || window.matchMedia(REDUCED_MOTION).matches) return;
        let current = 0;
        const next = contextSafe!(() => {
          const previous = current;
          current = (current + 1) % slides.length;
          slides.forEach((slide, i) => {
            slide.style.zIndex = i === current ? "2" : i === previous ? "1" : "0";
          });
          gsap.fromTo(slides[current], { opacity: 0 }, { opacity: 1, duration: SLIDE_FADE, ease: "power2.inOut" });
          gsap.fromTo(
            slides[current],
            { scale: 1.08 },
            { scale: 1, duration: SLIDE_HOLD + SLIDE_FADE, ease: "power1.out" },
          );
          gsap.set(slides[previous], { opacity: 0, delay: SLIDE_FADE });
          gsap.delayedCall(SLIDE_HOLD, next);
        });
        gsap.delayedCall(SLIDE_HOLD, next);
      });

      const run = contextSafe!(() => {
        if (skip) {
          gsap.set(stage, { opacity: 0 });
          el.dataset.state = "done";
          gsap.to([stage, ...chrome], { opacity: 1, duration: 0.3, ease: "power1.out", onComplete: finish });
          return;
        }

        lockScroll();
        window.scrollTo(0, 0);

        const width = el.clientWidth;
        const height = el.clientHeight;
        const portrait = isDesktop()
          ? { w: width * 0.21, h: height * 0.55 }
          : { w: width * 0.45, h: height * 0.5 };
        // Insets of the visible window, in px; starts closed at the centre.
        const clip = { x: width / 2, y: height / 2 };
        const applyClip = () => {
          windowEl.style.clipPath = `inset(${clip.y}px ${clip.x}px ${clip.y}px ${clip.x}px)`;
        };

        const introText = q("[data-intro-text]")[0];
        const lines = SplitText.create(introText, { type: "lines" }).lines;
        const chars = q("[data-char]");
        const wordEls = q("[data-word]");

        const tl = gsap.timeline({ onUpdate: applyClip, onComplete: finish });
        tl.set(windowEl, { willChange: "clip-path" }, 0)
          .set(media, { willChange: "transform, filter" }, 0)

          // 1. Seed: a speck at the centre.
          .fromTo(q("[data-speck]"), { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.2, ease: "power2.out" }, 0.08)

          // 2. Portrait window opens; the photo wakes up.
          .to(clip, { x: (width - portrait.w) / 2, y: (height - portrait.h) / 2, duration: 1, ease: "expo.out" }, 0.3)
          .to(q("[data-speck]"), { opacity: 0, duration: 0.25, ease: "power1.out" }, 0.35)
          .fromTo(
            media,
            { scale: 1.2, filter: "brightness(0.5)" },
            { scale: 1.1, filter: "brightness(0.65)", duration: 1, ease: "expo.out" },
            0.3,
          )

          // 3. Three words.
          .fromTo(wordEls, { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.08, ease: "power2.out" }, 1.7)

          // 4. Full bleed: width opens faster than height.
          .to(clip, { x: 0, duration: 0.7, ease: "power3.inOut" }, 2.5)
          .to(clip, { y: 0, duration: 0.9, ease: "power3.inOut" }, 2.5)
          .to(media, { scale: 1, filter: "brightness(1)", duration: 0.9, ease: "power3.inOut" }, 2.5)
          .fromTo(q("[data-shade]"), { opacity: 0 }, { opacity: 1, duration: 0.9, ease: "power3.inOut" }, 2.5)
          .to(wordEls, { opacity: 0, duration: 0.3, ease: "power2.in" }, 3.1)

          // 5. Title: a soft wave of brightness, left to right.
          .fromTo(chars, { opacity: 0 }, { opacity: 0.4, duration: 0.15, stagger: 0.02, ease: "none" }, 3.5)
          .to(chars, { opacity: 1, duration: 0.3, stagger: 0.02, ease: "power1.out" }, 3.62)

          // 6. Page UI.
          .fromTo(chrome, { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" }, 3.9)
          .fromTo(q("[data-hero-cta]"), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" }, 3.95)
          .set(introText, { opacity: 1 }, 4.0)
          .fromTo(lines, { opacity: 0.15 }, { opacity: 1, duration: 0.4, stagger: 0.1, ease: "power2.out" }, 4.0);
        applyClip();
      });

      Promise.all([loaded, document.fonts.ready]).then(() => run());

      return () => {
        unlockScroll();
      };
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      data-hero-intro
      data-state="pending"
      className="relative z-10 h-svh min-h-[560px] overflow-hidden bg-[#0E0E0E] text-[#EDE9E3] shadow-[0_24px_60px_rgba(0,0,0,0.25)]"
    >
      <div data-stage className="absolute inset-0">
        <div data-window className="absolute inset-0 overflow-hidden">
          <div data-media className="absolute inset-0 isolate">
            <div data-slides="desktop" className="absolute inset-0 hidden md:block">
              <Slides images={images} imageRef={imageRef} />
            </div>
            <div data-slides="mobile" className="absolute inset-0 md:hidden">
              <Slides images={mobileImages} imageRef={mobileImageRef} />
            </div>
          </div>
          {/* ~30% dark overlay for text contrast, with a soft extra fade at the top so
              the blend-mode header renders crisp white over the photo. */}
          <div data-shade data-intro-hide className="absolute inset-0 bg-black/30">
            <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/40 to-transparent" />
          </div>
        </div>

        <span
          data-speck
          aria-hidden
          className="absolute top-1/2 left-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#EDE9E3] opacity-0"
        />

        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-4 top-1/2 text-[10px] font-medium tracking-[0.14em] uppercase md:text-[11px]"
        >
          <span data-word className="absolute left-0 -translate-y-1/2 opacity-0">
            {words[0]}
          </span>
          <span data-word className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0">
            {words[1]}
          </span>
          <span data-word className="absolute right-0 -translate-y-1/2 opacity-0">
            {words[2]}
          </span>
        </div>

        <div className="absolute inset-x-4 top-1/2 -translate-y-1/2">
          <h1
            ref={titleRef}
            aria-label={title.join(" ")}
            style={{ "--tile-w": `${TILE_WIDTH_EM}em`, "--tile-h": `${TILE_HEIGHT_EM}em` } as CSSProperties}
            className="text-center text-[13.5vw] leading-[0.95] font-medium tracking-[-0.04em] uppercase select-none md:text-[6.5vw]"
          >
            <span data-title-inner className="inline-block">
              <TileLetters
                lines={title}
                tiles={tiles}
                withTiles={tileCapable || autoTiles}
                lineClassName={(line) => `block text-balance md:text-wrap ${line > 0 ? "text-[#EDE9E3]/70" : ""}`}
              />
            </span>
          </h1>
          <div data-hero-cta data-intro-hide className="mt-10 hidden flex-wrap justify-center gap-3 md:flex">
            <CtaPill label={book.label} href={book.href} />
            <CtaPill label={call.label} href={call.href} variant="outline" />
          </div>
        </div>

        <div className="absolute inset-x-4 bottom-24 flex items-end justify-between gap-6 sm:inset-x-8 md:bottom-7 md:justify-end">
          <div className="flex flex-col items-start gap-5 md:items-end">
            <p data-intro-text data-intro-hide className="hidden max-w-[270px] md:block text-[14px] leading-[1.5] md:text-right">
              {intro}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}


type Slide = { src: string; alt: string; position: string };

/** Stacked background photos; only the first is visible until the slideshow runs. */
function Slides({ images, imageRef }: { images: readonly Slide[]; imageRef: RefObject<HTMLImageElement | null> }) {
  return images.map((image, index) => (
    <div
      key={image.src}
      data-slide
      className="absolute inset-0 will-change-[opacity,transform]"
      style={{ opacity: index === 0 ? 1 : 0 }}
    >
      <Image
        ref={index === 0 ? imageRef : undefined}
        src={image.src}
        alt={image.alt}
        fill
        sizes="100vw"
        loading="eager"
        fetchPriority={index === 0 ? "high" : "low"}
        className="object-cover"
        style={{ objectPosition: image.position }}
      />
    </div>
  ));
}
