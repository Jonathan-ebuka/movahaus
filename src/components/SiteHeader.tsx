"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { links } from "@/content/site";
import { Logo as LogoMark } from "./Brand";
import { RollText } from "./RollText";

type Item = { label: string; href: string };

function NavLink({ item, pathname, className = "" }: { item: Item; pathname: string; className?: string }) {
  const current = item.href === pathname;
  return (
    <Link
      href={item.href}
      aria-current={current ? "page" : undefined}
      className={`roll-host pointer-events-auto ${
        current ? "underline decoration-1 underline-offset-4" : ""
      } ${className}`}
    >
      <RollText>{item.label}</RollText>
    </Link>
  );
}

function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`pointer-events-auto flex items-center ${className}`}>
      <LogoMark className="h-[13px] -translate-y-[2px]" />
    </Link>
  );
}

/**
 * Fixed top bar. On the home page it is drawn in white with
 * `mix-blend-mode: difference`, so it reads black over light sections and
 * white over dark ones. On every other page it sits on a frosted, see-through
 * cream bar so it stays readable over whatever scrolls beneath it.
 *
 * Desktop: Gallery on the left, the logo centred, About and Book on
 * the right. Phones: the logo and Gallery in the corners; the other links live
 * in the bottom nav pill.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const home = pathname === links.home.href;

  return (
    <header
      data-site-chrome
      className={`pointer-events-none fixed inset-x-0 top-0 z-50 text-[13px] font-medium ${
        home
          ? "text-white mix-blend-difference"
          : "border-b border-ink/[0.06] bg-cream/70 text-ink backdrop-blur-md backdrop-saturate-150"
      }`}
    >
      <nav
        aria-label="Primary"
        className="flex h-12 items-center justify-between gap-6 px-5 sm:px-8 md:grid md:h-16 md:grid-cols-[1fr_auto_1fr]"
      >
        <div className="flex items-center gap-6">
          <Logo className="md:hidden" />
          <NavLink item={links.gallery} pathname={pathname} className="hidden md:inline" />
        </div>

        <Logo className="hidden md:flex" />

        <div className="flex items-center justify-end gap-6">
          <NavLink item={links.gallery} pathname={pathname} className="md:hidden" />
          <NavLink item={links.about} pathname={pathname} className="hidden md:inline" />
          <NavLink item={links.book} pathname={pathname} className="hidden md:inline" />
        </div>
      </nav>
    </header>
  );
}
