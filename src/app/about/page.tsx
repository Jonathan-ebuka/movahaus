import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { CaseHero } from "@/components/case/CaseHero";
import { DragGallery } from "@/components/case/DragGallery";
import { IdeaBlock } from "@/components/case/IdeaBlock";
import { MetaBar } from "@/components/case/MetaBar";
import { NextProject } from "@/components/case/NextProject";
import { Statement } from "@/components/case/Statement";
import { StatsList } from "@/components/case/StatsList";
import { aboutStory as story } from "@/content/about-story";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "About",
  description: site.description,
};

export default function AboutPage() {
  return (
    <main
      id="top"
      className="flex-1 bg-[#0B0B0B] text-[#F2F2F2]"
      style={{ "--accent": story.accent } as CSSProperties}
    >
      <CaseHero title={story.title} image={story.heroImage} />
      <MetaBar category={story.meta.category} detail={story.meta.detail} />
      <Statement text={story.statement} />
      <IdeaBlock {...story.idea} />
      <StatsList stats={story.stats} />
      <DragGallery photos={story.gallery} />
      <NextProject {...story.next} />
    </main>
  );
}
