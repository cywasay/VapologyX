import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { getSiteContent } from "@/lib/site-content-server";
import { ContactDetails } from "./_sections/ContactDetails";
import { ContactForm } from "./_sections/ContactForm";
import { ContactQuick } from "./_sections/ContactQuick";

export const metadata: Metadata = { title: "Contact us" };

export default async function ContactPage() {
  const { contact } = await getSiteContent();
  return <>
    <PageHead eyebrow="Contact us" title="Come by or send a message." text={contact.text} />
    <ContactQuick />
    <section className="shell page-body contact-grid" aria-label="Contact">
      <ContactForm />
      <ContactDetails />
    </section>
  </>;
}
