import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { PhotoGrid } from "@/components/PhotoGrid";
import { VisitSection } from "@/components/VisitSection";
import { galleryPage } from "@/content/site";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Inside Mova Haus: the studio and moments from our classes in Jahi, Abuja.",
};

export default function GalleryPage() {
  return (
    <main id="top" className="flex-1">
      <PageIntro eyebrow="Gallery" heading="Inside the Haus">
        <p data-reveal="up" data-reveal-delay="0.3" className="mt-8 max-w-xl text-xl font-medium tracking-[-0.01em] text-umber">
          The studio and our classes.
        </p>
      </PageIntro>
      <section aria-label="Photos" className="bg-cream px-2 pb-20 sm:px-3 md:pb-28">
        <PhotoGrid photos={galleryPage} />
      </section>
      <VisitSection hideTextOnMobile />
    </main>
  );
}
