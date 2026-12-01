import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { PolicyList } from "@/components/PolicyList";
import { fill } from "@/lib/site-content";
import { getSiteContent } from "@/lib/site-content-server";

export const metadata: Metadata = { title: "Privacy" };

// Edited in Admin → Site text → Privacy.
export default async function PrivacyPage() {
  const { privacy, store } = await getSiteContent();
  return <>
    <PageHead eyebrow="Legal" title="Privacy" text="How we handle the details you give us when you order." />
    <PolicyList label="Privacy" sections={privacy.sections.map(section => ({ title: fill(section.title, store), text: fill(section.text, store) }))} />
  </>;
}
