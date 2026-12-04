import Link from "next/link";
import { nav, site, visit } from "@/content/site";
import { Logo } from "./Brand";
import { RollText } from "./RollText";

export function SiteFooter() {
  const location = visit.details.find((detail) => detail.label === "Location")?.value;
  return (
    <footer className="bg-ink px-5 pt-12 pb-24 text-cream sm:px-8 md:pb-12">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 sm:flex-row">
        <Link href="/" aria-label={`${site.name} home`}>
          <Logo className="h-4" />
        </Link>
        <nav aria-label="Footer" className="flex gap-6 text-sm text-sand">
          {nav.map((item) => (
            <Link key={item.href} href={item.href} className="roll-host transition-colors hover:text-cream">
              <RollText>{item.label}</RollText>
            </Link>
          ))}
        </nav>
        <div className="flex flex-col items-center gap-1 text-sm tracking-[0.02em] text-sand sm:items-end">
          <a
            href={site.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="roll-host transition-colors hover:text-cream"
          >
            <RollText>{`Instagram ${site.handle}`}</RollText>
          </a>
          {location && <p className="text-xs tracking-[0.06em] text-sand/70 uppercase">{location}</p>}
        </div>
      </div>
    </footer>
  );
}
