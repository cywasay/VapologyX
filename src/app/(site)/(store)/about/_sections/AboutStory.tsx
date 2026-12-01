import { fill } from "@/lib/site-content";
import { getSiteContent } from "@/lib/site-content-server";
import { getShelfCounts } from "../../_home/getShelfCounts";

// The shop's story, edited in Admin → Site text → About. {products} in a step becomes the live number of products.
export async function AboutStory() {
  const [counts, { about, store }] = await Promise.all([getShelfCounts(), getSiteContent()]);
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
  const steps = about.story.map(step => ({ year: fill(step.year, store, { products: total }), title: fill(step.title, store, { products: total }), text: fill(step.text, store, { products: total }) }));
  return <section className="shell section about-story" aria-labelledby="about-story-title">
    <div className="section-heading"><h2 id="about-story-title">Our story</h2></div>
    <ol>
      {steps.map((step, index) => <li key={index}>
        <span className="about-year">{step.year}</span>
        <h3>{step.title}</h3>
        <p>{step.text}</p>
      </li>)}
    </ol>
  </section>;
}
