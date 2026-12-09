import type { CSSProperties } from "react";
import { storeLinks } from "@/lib/site-content";
import { getSiteContent } from "@/lib/site-content-server";

// The fastest ways to reach the shop, as rows in the dark opening panel. WhatsApp first, because the owner confirms orders there.
export async function ContactLines() {
  const { store } = await getSiteContent();
  const links = storeLinks(store);
  const lines = [
    ...(links.whatsappLink ? [{ label: "WhatsApp", value: store.phone, note: "Quickest reply", href: links.whatsappLink, external: true }] : []),
    { label: "Call", value: store.phone, note: "During opening hours", href: links.phoneLink, external: false },
    { label: "Visit", value: store.shortAddress, note: "Open in Google Maps", href: store.mapLink, external: true },
  ];
  return <ul className="contact-lines" aria-label="Ways to reach us">
    {lines.map((line, index) => <li key={line.label} style={{ "--k": index } as CSSProperties}>
      <a href={line.href} className="contact-line" {...(line.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        <span className="contact-line-label">{line.label}</span>
        <span className="contact-line-value"><b>{line.value}</b><small>{line.note}</small></span>
        <i aria-hidden="true">{line.external ? "↗" : "→"}</i>
      </a>
    </li>)}
    <li style={{ "--k": lines.length } as CSSProperties}>
      <div className="contact-line">
        <span className="contact-line-label">Hours</span>
        <span className="contact-line-value"><b>{store.hoursDays}</b><small>{store.hoursTime}</small></span>
      </div>
    </li>
  </ul>;
}
