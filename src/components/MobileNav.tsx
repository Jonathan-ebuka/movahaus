"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { book, bookingFlowHref, links } from "@/content/site";
import { RollText } from "./RollText";

/**
 * Phone navigation: a black pill fixed at the bottom centre with About
 * and Book now, plus Home on every page except the home page. The current page is shown in brackets, e.g. "[ About ]". Hidden
 * from tablet width up, where the top bar carries every link.
 */
export function MobileNav() {
  const pathname = usePathname();
  // The booking flow has its own bar at the bottom of the screen.
  if (pathname.startsWith(bookingFlowHref)) return null;

  return (
    <nav aria-label="Pages" className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 md:hidden">
      <div data-site-chrome className="flex items-center gap-1 rounded-full bg-[#131313] p-1.5 pl-2 text-[13px] font-medium whitespace-nowrap text-white shadow-[0_6px_20px_rgba(0,0,0,0.18)]">
        {(pathname === "/" ? [links.about] : [links.home, links.about]).map((item) => {
          const current = item.href === pathname;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={current ? "page" : undefined}
              className={`roll-host px-2.5 py-2 transition-colors ${current ? "text-white" : "text-white/70"}`}
            >
              {/* Brackets always take their space so the pill doesn't change width. */}
              <span aria-hidden className={current ? "text-white/40" : "text-transparent"}>
                [
              </span>{" "}
              <RollText>{item.label}</RollText>{" "}
              <span aria-hidden className={current ? "text-white/40" : "text-transparent"}>
                ]
              </span>
            </Link>
          );
        })}
        <a
          href={book.href}
          className="roll-host group ml-1 flex items-center gap-2.5 rounded-full bg-white/10 px-4 py-2 transition-[background-color,transform] duration-300 hover:bg-white/15 active:scale-[0.96]"
        >
          <RollText>{book.label}</RollText>
          <span aria-hidden className="transition-transform duration-300 group-hover:rotate-90">+</span>
        </a>
      </div>
    </nav>
  );
}
