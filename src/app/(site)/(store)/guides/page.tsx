import type { Metadata } from "next";
import { InfoHero } from "@/components/InfoHero";
import { GuideFeature } from "./_sections/GuideFeature";
import { GuideIndex } from "./_sections/GuideIndex";
import { GuideShelves } from "./_sections/GuideShelves";
import { GUIDES } from "./_sections/guides";
import "./guides.css";

export const metadata: Metadata = { title: "Guides" };

// The dark opening panel, the first guide large, the rest as an index, then the four shelves.
export default function GuidesPage() {
  const [featured, ...rest] = GUIDES;
  // "motion" keeps the animations on even when the device asks for less motion (the owner asked for this).
  return <div className="guides motion">
    <InfoHero id="guides-title" eyebrow="Help · Guides" title="Short guides to help you choose" text="Short how-tos to help you choose and order."
      after={<a className="guides-next" href={`#${featured.id}`}>{GUIDES.length} guides <i aria-hidden="true">↓</i></a>} />
    <GuideFeature guide={featured} />
    <GuideIndex guides={rest} start={1} />
    <GuideShelves />
  </div>;
}
