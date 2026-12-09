import Link from "next/link";
import { RichText } from "@/components/RichText";
import { fill, storeLinks } from "@/lib/site-content";
import { getSiteContent } from "@/lib/site-content-server";
import { REACH } from "./returns-text";

// 03, a white panel: how to reach the store, with the WhatsApp, call and contact links made from the phone number in Admin → Site text.
export async function ReturnsHelp() {
  const { store } = await getSiteContent();
  const links = storeLinks(store);
  return <section className="shell ret-part" aria-labelledby="ret-help-title">
    <div className="ret-help">
      <div className="ret-help-copy">
        <div className="ret-head"><span className="ret-num">03</span><h2 id="ret-help-title">Tell us about it</h2></div>
        <p><RichText text={fill(REACH, store)} /></p>
      </div>
      <div className="ret-help-actions">
        {links.whatsappLink && <a className="button button-lime" href={links.whatsappLink} target="_blank" rel="noopener noreferrer">WhatsApp {store.phone} <i aria-hidden="true">↗</i></a>}
        <a className="button button-primary" href={links.phoneLink}>Call {store.phone}</a>
        <Link className="button button-outline" href="/contact">Contact page <i aria-hidden="true">→</i></Link>
      </div>
    </div>
  </section>;
}
