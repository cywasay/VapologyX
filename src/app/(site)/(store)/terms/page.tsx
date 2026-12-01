import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { TermsList } from "./_sections/TermsList";

export const metadata: Metadata = { title: "Terms & conditions" };

export default function TermsPage() {
  return <>
    <PageHead eyebrow="Legal" title="Terms & conditions" text="The rules for buying from VapologyX, in the shop and online." />
    <TermsList />
  </>;
}
