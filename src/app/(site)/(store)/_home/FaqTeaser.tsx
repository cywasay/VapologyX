import Link from "next/link";
import { RichText } from "@/components/RichText";
import { fill, storeLinks } from "@/lib/site-content";
import { getSiteContent } from "@/lib/site-content-server";
import { Words } from "./Words";

// The first four questions of the FAQ page, next to a dark card that offers WhatsApp help for anything else.
// The questions unfold one under another and the help card pops up like a chat bubble (home-motion.css).
export async function FaqTeaser() {
  const { faq, store } = await getSiteContent();
  const links = storeLinks(store);
  return <section className="shell section home-faq" aria-labelledby="faq-title">
    <div className="section-heading home-heading"><h2 id="faq-title"><Words text="Common questions" /></h2><Link className="view-all" href="/faq">All questions <i aria-hidden="true">→</i></Link></div>
    <div className="faq-split">
      <div className="panel-light faq keep-motion">
        {faq.items.slice(0, 4).map(item => <details key={item.q}><summary>{fill(item.q, store)}</summary><p><RichText text={fill(item.a, store)} /></p></details>)}
      </div>
      <aside className="faq-help" aria-label="Ask us">
        <h3>Still not sure?</h3>
        <p>Message us with your question and we&apos;ll help you out.</p>
        {links.whatsappLink ? <a className="button button-lime" href={links.whatsappLink} target="_blank" rel="noopener noreferrer">WhatsApp us</a>
          : <a className="button button-lime" href={links.phoneLink}>Call {store.phone}</a>}
        <Link className="faq-help-link" href="/faq">See all questions</Link>
      </aside>
    </div>
  </section>;
}
