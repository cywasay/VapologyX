import { fill, storeLinks } from "@/lib/site-content";
import { getSiteContent } from "@/lib/site-content-server";

// 02: the delivery details, edited in Admin → Site text → Shipping, as numbered rows with fine lines between them.
export async function ShipDetails() {
  const { shipping, store } = await getSiteContent();
  const { phoneLink, whatsappLink } = storeLinks(store);
  return <section className="shell ship-part" aria-labelledby="ship-details-title">
    <div className="ship-split">
      <div className="ship-head">
        <span className="ship-num">02</span>
        <h2 id="ship-details-title">The details</h2>
        <p className="ship-ask">Still not sure? Ask us on <a href={phoneLink}>{store.phone}</a>{whatsappLink && <> or <a href={whatsappLink} target="_blank" rel="noopener noreferrer">WhatsApp</a></>}.</p>
      </div>
      <ol className="ship-rows">
        {shipping.sections.map((section, index) => <li key={index}>
          <span className="ship-row-num" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
          <h3>{fill(section.title, store)}</h3>
          <p>{fill(section.text, store)}</p>
        </li>)}
      </ol>
    </div>
  </section>;
}
