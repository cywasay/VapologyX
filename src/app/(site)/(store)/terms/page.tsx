import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { PolicyList } from "@/components/PolicyList";
import { fill } from "@/lib/site-content";
import { getSiteContent } from "@/lib/site-content-server";

export const metadata: Metadata = { title: "Terms & conditions" };

// Edited in Admin → Site text → Terms.
export default async function TermsPage() {
  const { terms, store } = await getSiteContent();
  return <>
    <PageHead eyebrow="Legal" title="Terms & conditions" text="The rules for buying from VapologyX, in the shop and online." />
    <PolicyList label="Terms" sections={terms.sections.map(section => ({ title: fill(section.title, store), text: fill(section.text, store) }))} />
  </>;
}
