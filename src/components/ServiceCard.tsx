import Link from "next/link";
import { bookingFlowHref, type Service } from "@/content/site";
import { slug } from "@/lib/slug";
import { ServiceIllustration } from "./ServiceIllustration";

const CARD =
  "group flex h-full scroll-mt-24 flex-col rounded-[10px] bg-[#dfe4dc] p-4 text-[#2f352e] transition-[transform,box-shadow,background-color] duration-500 ease-out sm:p-6";
const HOVER = "hover:-translate-y-1.5 hover:bg-[#d7ddd3] hover:shadow-[0_18px_40px_rgba(47,53,46,0.12)]";

/**
 * Grey-green card: number and category, a line drawing, then the service.
 * Bookable services link to the booking flow with that service picked.
 */
export function ServiceCard({ service, index }: { service: Service; index: number }) {
  const body = (
    <>
      <p className="flex justify-between gap-2 text-[10px] font-medium uppercase sm:text-[12px]">
        <span>({String(index + 1).padStart(2, "0")})</span>
        <span className="text-right">{service.category}</span>
      </p>
      <ServiceIllustration
        kind={service.illustration}
        className="mx-auto my-4 w-3/4 text-[#3d463c] transition-transform duration-700 ease-out group-hover:scale-[1.05] sm:my-6"
      />
      <div className="mt-auto">
        <h2 className="text-[15px] leading-tight font-semibold tracking-[-0.01em] sm:text-[17px]">{service.name}</h2>
        <p className="mt-1.5 line-clamp-3 text-[12px] leading-[1.5] text-[#2f352e]/80 sm:mt-2 sm:line-clamp-4 sm:text-[14px] sm:leading-[1.6]">
          {service.description}
        </p>
        {(service.price || service.duration) && (
          <p className="mt-3 text-[10px] font-medium uppercase sm:mt-4 sm:text-[12px]">
            {[service.price, service.duration].filter(Boolean).join(" · ")}
          </p>
        )}
        {service.group && (
          <p className="mt-3 flex items-center justify-between border-t border-[#2f352e]/15 pt-3 text-[11px] font-semibold tracking-[0.06em] uppercase sm:mt-4 sm:text-[12px]">
            Book
            <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">→</span>
          </p>
        )}
      </div>
    </>
  );

  if (!service.group) {
    return (
      <article id={slug(service.name)} className={CARD}>
        {body}
      </article>
    );
  }
  return (
    <Link
      id={slug(service.name)}
      href={`${bookingFlowHref}?service=${slug(service.name)}`}
      aria-label={`Book ${service.name}`}
      className={`${CARD} ${HOVER}`}
    >
      {body}
    </Link>
  );
}
