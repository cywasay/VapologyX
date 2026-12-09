import Link from "next/link";
import { storeLinks } from "@/lib/site-content";
import { getSiteContent } from "@/lib/site-content-server";

// 02: the one lime panel. The quickest ways to ask the shop directly, made from the store's phone number.
export async function FaqAsk() {
  const { store } = await getSiteContent();
  const links = storeLinks(store);
  return <section id="faq-ask" className="shell faq-part" aria-labelledby="faq-ask-title">
    <div className="faq-ask">
      <div className="faq-ask-copy">
        <span className="faq-num">02</span>
        <h2 id="faq-ask-title">Still have a question?</h2>
        <p>Send us a message and we will help. {store.hoursDays}, {store.hoursTime}.</p>
      </div>
      <div className="faq-ask-actions">
        {links.whatsappLink && <a className="button button-dark" href={links.whatsappLink} target="_blank" rel="noopener noreferrer">WhatsApp {store.phone} <i aria-hidden="true">↗</i></a>}
        {links.whatsappLink
          ? <a className="button button-outline" href={links.phoneLink}>Call us <i aria-hidden="true">→</i></a>
          : <a className="button button-dark" href={links.phoneLink}>Call {store.phone} <i aria-hidden="true">→</i></a>}
        <Link className="faq-ask-link" href="/contact">Contact page</Link>
      </div>
    </div>
  </section>;
}
