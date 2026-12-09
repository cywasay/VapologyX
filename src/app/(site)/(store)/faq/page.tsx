import type { Metadata } from "next";
import { InfoHero } from "@/components/InfoHero";
import { fill } from "@/lib/site-content";
import { getSiteContent } from "@/lib/site-content-server";
import { FaqAsk } from "./_sections/FaqAsk";
import { FaqList } from "./_sections/FaqList";
import "./faq.css";

export const metadata: Metadata = { title: "Questions & answers" };

// The questions and answers are edited in Admin → Site text → FAQ.
// The dark opening panel, then 01 the questions as an accordion, then 02 a lime "still have a question?" panel.
export default async function FaqPage() {
  const { faq, store } = await getSiteContent();
  const items = faq.items.map(item => ({ q: fill(item.q, store), a: fill(item.a, store) }));
  // The same questions for search engines, with [words](/page) links turned back into plain words.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map(item => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a.replace(/\[([^\]\n]{1,80})\]\([^)\s]*\)/g, "$1") },
    })),
  };
  // "motion" keeps the animations on even when the device asks for less motion (the owner asked for this).
  return <div className="faq-page motion">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    <InfoHero id="faq-title" eyebrow="Help" title="Questions & answers" text="Quick answers about ordering, paying and delivery."
      after={<a className="faq-next" href="#faq-ask">Ask us something else <i aria-hidden="true">↓</i></a>} />
    <FaqList items={items} />
    <FaqAsk />
  </div>;
}
