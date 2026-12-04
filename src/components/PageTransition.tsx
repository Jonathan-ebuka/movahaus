"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { links } from "@/content/site";
import { markIntroPlayed } from "@/lib/intro";
import { Monogram } from "./Brand";
import { UNCOVERED_EVENT } from "./ScrollReveals";

/** How long the cover takes to fade in or out, in ms. */
const FADE_MS = 350;
/** The spinner stays at least this long, so quick loads don't flash. */
const MIN_SPIN_MS = 700;
/** Never hold the new page longer than this waiting for its photos. */
const MAX_WAIT_MS = 3000;

/** Resolves once the images visible in the first screen have loaded (or failed). */
function aboveTheFoldImages() {
  const pending = Array.from(document.images).filter((img) => {
    if (img.complete) return false;
    const rect = img.getBoundingClientRect();
    return rect.top < window.innerHeight && rect.bottom > 0;
  });
  return Promise.all(
    pending.map(
      (img) =>
        new Promise<void>((resolve) => {
          img.addEventListener("load", () => resolve(), { once: true });
          img.addEventListener("error", () => resolve(), { once: true });
        }),
    ),
  );
}

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

/**
 * Loader for moving between pages inside the site: a cream cover with the
 * spinning monogram. It covers the page, swaps in the next one underneath,
 * waits for that page's first-screen photos, then lifts. Every page is also
 * prefetched up front so the switch itself is quick.
 *
 * Only in-site link clicks trigger it: a fresh opening of the site gets the
 * home intro instead, and same-page #links just scroll.
 */
export function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const navigation = useRef<{ startedAt: number } | null>(null);

  // Load every page ahead of time.
  useEffect(() => {
    for (const link of Object.values(links)) router.prefetch(link.href.split("#")[0] || "/");
    router.prefetch("/");
  }, [router]);

  // Take over clicks on links to other pages of the site.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest("a");
      if (!anchor || (anchor.target && anchor.target !== "_self") || anchor.hasAttribute("download")) return;
      // Links that run their own exit animation opt out.
      if (anchor.dataset.transition === "none") return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return;

      event.preventDefault();
      markIntroPlayed();
      document.documentElement.dataset.covered = "1";
      navigation.current = { startedAt: performance.now() };
      setVisible(true);
      window.setTimeout(() => router.push(url.pathname + url.search + url.hash), FADE_MS);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  // Once the new page has rendered, wait for its photos, then lift the cover.
  useEffect(() => {
    const started = navigation.current;
    if (!started) return;
    navigation.current = null;
    let cancelled = false;
    // Give the new page a frame to lay out before checking its images.
    requestAnimationFrame(() => {
      const elapsed = performance.now() - started.startedAt;
      Promise.all([
        Promise.race([aboveTheFoldImages(), wait(MAX_WAIT_MS)]),
        wait(Math.max(0, MIN_SPIN_MS - elapsed)),
      ]).then(() => {
        if (cancelled) return;
        setVisible(false);
        delete document.documentElement.dataset.covered;
        window.dispatchEvent(new Event(UNCOVERED_EVENT));
      });
    });
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  return (
    <div
      aria-hidden={!visible}
      role={visible ? "status" : undefined}
      aria-label={visible ? "Loading" : undefined}
      className={`fixed inset-0 z-[80] grid place-items-center bg-cream text-umber transition-opacity ease-out ${
        visible ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
      }`}
      style={{ transitionDuration: `${FADE_MS}ms` }}
    >
      <Monogram className={`w-12 ${visible ? "animate-[spin_1.4s_linear_infinite]" : ""}`} />
    </div>
  );
}
