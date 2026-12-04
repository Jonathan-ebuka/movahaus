import { HeroIntro } from "@/components/HeroIntro";
import { ScrollCue } from "@/components/ScrollCue";
import { VisitSection } from "@/components/VisitSection";
import { GallerySequence } from "@/components/sequence/GallerySequence";
import { book, gallerySequence, hero, menuHighlights, phone } from "@/content/site";

export default function Home() {
  return (
    <>
      <main id="top" className="flex-1">
        <HeroIntro
          title={hero.title}
          words={hero.words}
          images={hero.backgrounds}
          mobileImages={hero.mobileBackgrounds}
          intro={hero.intro}
          tiles={hero.tiles}
          book={{ label: book.label, href: book.href }}
          call={{ label: phone.label, href: phone.href }}
        />

        <GallerySequence
          title={gallerySequence.title}
          images={gallerySequence.images}
          focus={gallerySequence.focus}
          marker={gallerySequence.marker}
          services={menuHighlights}
          menuHref={book.href}
        />

        <VisitSection />
      </main>
      <ScrollCue />
    </>
  );
}
