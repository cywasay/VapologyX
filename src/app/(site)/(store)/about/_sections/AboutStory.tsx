import type { CSSProperties } from "react";
import { fill } from "@/lib/site-content";
import { getSiteContent } from "@/lib/site-content-server";
import { getShelfCounts } from "../../_home/getShelfCounts";

// The shop's story, edited in Admin → Site text → About. {products} in a step becomes the live number of products.
// Each step is a row with a big year that fills in as it scrolls into view.
export async function AboutStory() {
  const [counts, { about, store }] = await Promise.all([getShelfCounts(), getSiteContent()]);
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
  const steps = about.story.map(step => ({ year: fill(step.year, store, { products: total }), title: fill(step.title, store, { products: total }), text: fill(step.text, store, { products: total }) }));
  return <section id="about-story" className="shell about-part about-split" aria-labelledby="about-story-title">
    <div className="about-head"><span className="about-num">01</span><h2 id="about-story-title">Our story</h2></div>
    <ol className="about-rows about-timeline">
      {steps.map((step, index) => <li key={index} style={{ "--k": index } as CSSProperties}>
        <b className="about-year" data-year={step.year}>{step.year}</b>
        <div><h3>{step.title}</h3><p>{step.text}</p></div>
      </li>)}
    </ol>
  </section>;
}
