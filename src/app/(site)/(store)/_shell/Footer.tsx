import Link from "next/link";
import type { CSSProperties } from "react";
import { Wordmark } from "@/components/art";
import { categories } from "@/components/categories";
import { BRAND, MINIMUM_AGE } from "@/lib/products";
import { storeLinks } from "@/lib/site-content";
import { getSiteContent } from "@/lib/site-content-server";
import { BackToTop } from "./BackToTop";
// Everything the footer looks like and how it moves, in one file.
import "./footer.css";

const COLUMNS: [string, [string, string][]][] = [
  ["Shop", [...categories.map(({ name, href }): [string, string] => [name, href]), ["Brands", "/brands"], ["Deals & new", "/deals"]]],
  ["Help", [["Track order", "/track"], ["Shipping & delivery", "/shipping"], ["Payment", "/payment"], ["Returns & refunds", "/returns"], ["Questions & answers", "/faq"]]],
  ["The shop", [["Loyalty Club", "/loyalty"], ["Guides", "/guides"], ["About us", "/about"], ["Contact", "/contact"]]],
];
const LEGAL = [["Privacy", "/privacy"], ["Terms & conditions", "/terms"]];
const PROMISES = ["Bank transfer", "Delivery across Pakistan", "Free store pickup"];

// The footer, in two stacked panels:
// a dark one with the "not sure what to get?" help and a little WhatsApp chat that plays out as it scrolls in,
// then the logo, the links and a card for visiting the store;
// and a lime one underneath with a giant wordmark. On wide screens the dark panel lifts off the lime one at the very
// end of the page, and the giant letters rise out of it (see footer.css).
export async function Footer() {
  const { store, home } = await getSiteContent();
  const links = storeLinks(store);
  const mark = BRAND.slice(0, -1);
  return <footer className="site-footer motion">
    <div className="shell footer-body">
      <section className="footer-help" aria-labelledby="footer-help-title">
        <div className="footer-help-copy">
          <span className="footer-chip"><i aria-hidden="true" />Ask us anything</span>
          <h2 id="footer-help-title"><span><span>Not sure what</span></span> <span><span>to <em>get?</em></span></span></h2>
          <p>Message us on WhatsApp and we&apos;ll help you choose.</p>
          <div className="footer-actions">
            {links.whatsappLink ? <a className="button button-lime" href={links.whatsappLink} target="_blank" rel="noopener noreferrer">WhatsApp {store.phone} <i aria-hidden="true">↗</i></a> : null}
            <a className={`button ${links.whatsappLink ? "button-outline" : "button-lime"}`} href={links.phoneLink}>{links.whatsappLink ? "Call us" : `Call ${store.phone}`}</a>
          </div>
        </div>
        {/* A made-up example of a chat, only a picture of what messaging the shop is like. */}
        {links.whatsappLink ? <div className="footer-chat" aria-hidden="true">
          <div className="chat-head"><span className="chat-avatar">{BRAND.slice(-1)}</span><span><b>{BRAND}</b><small>on WhatsApp</small></span></div>
          <p className="chat-msg is-them">Which coil fits my device?</p>
          <p className="chat-typing"><i /><i /><i /></p>
          <p className="chat-msg is-us">Send us its name and we&apos;ll tell you.<small>✓✓</small></p>
        </div> : null}
      </section>

      <div className="footer-main">
        <div className="footer-brand">
          <Link className="footer-logo" href="/" aria-label={`${BRAND} home`}><Wordmark /></Link>
          <p className="footer-tagline">{home.heroLines.join(" ")}</p>
          <ul className="footer-promises" aria-label="How you can order">{PROMISES.map(promise => <li key={promise}>{promise}</li>)}</ul>
        </div>
        {COLUMNS.map(([title, items], column) => <nav key={title} className="footer-col" aria-label={title} style={{ "--c": column + 1 } as CSSProperties}>
          <h3>{title}</h3>
          <ul>{items.map(([name, href]) => <li key={href}><Link href={href}>{name}</Link></li>)}</ul>
        </nav>)}
        <div className="footer-visit">
          <div className="footer-map" aria-hidden="true"><span className="map-pin"><i /></span></div>
          <div className="footer-visit-text">
            <h3>Visit the store</h3>
            <p>{store.address}</p>
            <p className="footer-hours"><b>{store.hoursDays}</b> {store.hoursTime}</p>
            <a className="footer-directions" href={store.mapLink} target="_blank" rel="noopener noreferrer">Open in Google Maps <i aria-hidden="true">↗</i></a>
          </div>
        </div>
      </div>
    </div>

    <div className="shell footer-base">
      <div className="footer-giant" aria-hidden="true">
        {[...mark].map((letter, index) => <span key={index} style={{ "--i": index } as CSSProperties}>{letter}</span>)}
        <span className="giant-x" style={{ "--i": mark.length } as CSSProperties}><b>{BRAND.slice(-1)}</b></span>
      </div>
      <div className="footer-legal">
        <p>© {BRAND}. For adults {MINIMUM_AGE} and over. This is a demo: products, specs and prices are placeholders, and nothing here is for sale.</p>
        <nav className="footer-legal-links" aria-label="Legal">
          {LEGAL.map(([name, href]) => <Link key={href} href={href}>{name}</Link>)}
          <span className="footer-age">{MINIMUM_AGE}+ only</span>
        </nav>
        <BackToTop />
      </div>
    </div>
  </footer>;
}
