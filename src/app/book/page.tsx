import type { Metadata } from "next";
import Image from "next/image";
import { PageIntro } from "@/components/PageIntro";
import { CtaPill } from "@/components/CtaPill";
import { ServiceCard } from "@/components/ServiceCard";
import { VisitSection } from "@/components/VisitSection";
import { bookingFlowHref, menu, phone, services } from "@/content/site";

export const metadata: Metadata = {
  title: "Book now",
  description: `${menu.intro} ${services.map((service) => service.name).join(", ")}.`,
};

const strip = [
  { src: "/images/photos/reformer-weights.jpg", alt: "Light hand weights on a reformer in the sun" },
  { src: "/images/photos/step-class.jpg", alt: "A group class in silhouette against a warm glow" },
  { src: "/images/photos/ball-pose.jpg", alt: "Leg lift with a small Pilates ball" },
];

export default function BookPage() {
  return (
    <main id="top" className="flex-1">
      <PageIntro heading={menu.heading}>
        <p data-reveal="up" data-reveal-delay="0.3" className="mt-8 max-w-xl text-xl font-medium tracking-[-0.01em] text-umber">{menu.intro}</p>
      </PageIntro>

      <section aria-label="Studio" className="bg-cream px-5 pb-16 sm:px-8 sm:pb-24">
        <div data-reveal="stagger" data-reveal-delay="0.2" className="mx-auto grid max-w-6xl grid-cols-3 gap-3">
          {strip.map((photo) => (
            <div key={photo.src} className="relative aspect-[3/4] overflow-hidden rounded-[3px]">
              <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 1152px) 380px, 33vw" className="object-cover transition-transform duration-1000 ease-out hover:scale-[1.04]" />
            </div>
          ))}
        </div>
      </section>

      <section aria-label="Classes, memberships and private sessions" className="bg-white px-2 py-16 sm:px-8 sm:py-24">
        <div data-reveal="stagger" className="mx-auto grid max-w-6xl grid-cols-2 gap-2 md:grid-cols-3 md:gap-3 lg:grid-cols-4">
          {services.map((service, index) => (
            <ServiceCard key={service.name} service={service} index={index} />
          ))}
          <div className="col-span-2 flex flex-col justify-between gap-8 rounded-[10px] bg-umber p-5 text-cream sm:p-7">
            <p className="text-[12px] font-medium uppercase">{menu.help.label}</p>
            <p className="max-w-xl text-2xl leading-[1.05] font-bold tracking-[-0.03em] uppercase md:text-4xl">
              {menu.help.text}
            </p>
            <div>
              <div className="flex flex-wrap gap-3"><CtaPill label="Request a booking" href={bookingFlowHref} /><CtaPill label={phone.label} href={phone.href} variant="outline" /></div>
            </div>
          </div>
        </div>
      </section>

      <VisitSection hideTextOnMobile hideTextOnDesktop cta={{ label: phone.label, href: phone.href }} />
    </main>
  );
}
