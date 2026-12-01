import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { RichText } from "@/components/RichText";
import { fill } from "@/lib/site-content";
import { getSiteContent } from "@/lib/site-content-server";

export const metadata: Metadata = { title: "Questions & answers" };

// The questions and answers are edited in Admin → Site text → FAQ.
export default async function FaqPage() {
  const { faq, store } = await getSiteContent();
  return <>
    <PageHead eyebrow="Help" title="Questions & answers" text="Quick answers about ordering, paying and delivery." />
    <section className="shell page-body" aria-label="Frequently asked questions">
      <div className="panel-light faq keep-motion">
        {faq.items.map((item, index) => <details key={index}>
          <summary>{fill(item.q, store)}</summary>
          <p><RichText text={fill(item.a, store)} /></p>
        </details>)}
      </div>
    </section>
  </>;
}
