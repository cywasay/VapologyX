import type { Metadata } from "next";
import { InfoHero } from "@/components/InfoHero";
import { BRAND } from "@/lib/products";
import { getSiteContent } from "@/lib/site-content-server";
import { AboutPoints } from "./_sections/AboutPoints";
import { AboutStory } from "./_sections/AboutStory";
import { AboutValues } from "./_sections/AboutValues";
import "./about.css";

export const metadata: Metadata = { title: "About us" };

// The title, text, story, values and shelf lines are all edited in Admin → Site text → About.
export default async function AboutPage() {
  const { about } = await getSiteContent();
  // "motion" keeps the scroll animations on even when the device asks for less motion, like the home page (the user asked for this).
  return <div className="about motion">
    <InfoHero id="about-title" eyebrow={`About ${BRAND}`} title={about.title} text={about.text}
      after={<a className="about-next" href="#about-story">Our story <i aria-hidden="true">↓</i></a>} />
    <AboutStory />
    <AboutValues />
    <AboutPoints />
  </div>;
}
