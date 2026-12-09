import type { CSSProperties } from "react";
import { RichText } from "@/components/RichText";

// 01: every question as a row with a fine line above it. A row opens to show its answer; the plus turns into a minus.
export function FaqList({ items }: { items: { q: string; a: string }[] }) {
  return <section className="shell faq-part faq-page-split" aria-labelledby="faq-list-title">
    <div className="faq-head">
      <span className="faq-num">01</span>
      <h2 id="faq-list-title">Common questions</h2>
      <p>{items.length} {items.length === 1 ? "answer" : "answers"}. Open a question to read the answer.</p>
    </div>
    <ol className="faq-list">
      {items.map((item, index) => <li key={index} className="faq-row" style={{ "--k": index } as CSSProperties}>
        <details>
          <summary>
            <span className="faq-row-num" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
            <span className="faq-row-q">{item.q}</span>
            <i className="faq-row-icon" aria-hidden="true" />
          </summary>
          <div className="faq-row-a"><p><RichText text={item.a} /></p></div>
        </details>
      </li>)}
    </ol>
  </section>;
}
