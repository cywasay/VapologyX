import { storeLinks } from "@/lib/site-content";
import { getSiteContent } from "@/lib/site-content-server";

// The fastest ways to reach the shop, as big tappable cards. WhatsApp first, because the owner confirms orders there.
export async function ContactQuick() {
  const { store } = await getSiteContent();
  const links = storeLinks(store);
  const cards = [
    ...(links.whatsappLink ? [{ label: "WhatsApp", value: store.phone, note: "Quickest reply", href: links.whatsappLink, external: true, tone: "is-lime" }] : []),
    { label: "Call us", value: store.phone, note: "During opening hours", href: links.phoneLink, external: false, tone: "is-dark" },
    { label: "Visit", value: store.shortAddress, note: "Open in Google Maps", href: store.mapLink, external: true, tone: "is-light" },
  ];
  return <section className="shell contact-quick" aria-label="Ways to reach us">
    {cards.map(card => <a key={card.label} href={card.href} className={`contact-card ${card.tone}`} {...(card.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      <span className="contact-card-label">{card.label}</span>
      <strong>{card.value}</strong>
      <small>{card.note} <i aria-hidden="true">↗</i></small>
    </a>)}
    <div className="contact-card is-hours">
      <span className="contact-card-label">Hours</span>
      <strong>{store.hoursDays}</strong>
      <small>{store.hoursTime}</small>
    </div>
  </section>;
}
