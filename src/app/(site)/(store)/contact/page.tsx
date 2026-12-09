import type { Metadata } from "next";
import { InfoHero } from "@/components/InfoHero";
import { getSiteContent } from "@/lib/site-content-server";
import { ContactFind } from "./_sections/ContactFind";
import { ContactForm } from "./_sections/ContactForm";
import { ContactLines } from "./_sections/ContactLines";
import "./contact.css";

export const metadata: Metadata = { title: "Contact us" };

// The dark opening panel lists the quick ways to reach the shop; below it, one white panel holds the form and the map.
export default async function ContactPage() {
  const { contact } = await getSiteContent();
  return <div className="contact motion">
    <InfoHero id="contact-title" eyebrow="Contact us" title="Come by or send a message." text={contact.text}>
      <ContactLines />
    </InfoHero>
    <section className="shell contact-panel" aria-label="Send a message or find the store">
      <ContactForm />
      <ContactFind />
    </section>
  </div>;
}
