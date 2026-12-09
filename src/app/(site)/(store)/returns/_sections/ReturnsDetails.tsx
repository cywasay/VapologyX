import { RichText } from "@/components/RichText";
import { DETAILS } from "./returns-text";

// 02, the full policy as rows with fine lines between them; the heading stays beside them on wide screens.
export function ReturnsDetails() {
  return <section className="shell ret-part ret-split" aria-labelledby="ret-details-title">
    <div className="ret-head"><span className="ret-num">02</span><h2 id="ret-details-title">The details</h2></div>
    <ul className="ret-rows">
      {DETAILS.map(item => <li key={item.title}>
        <h3>{item.title}</h3>
        <p><RichText text={item.text} /></p>
      </li>)}
    </ul>
  </section>;
}
