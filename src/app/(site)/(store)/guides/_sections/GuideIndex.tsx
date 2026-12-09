import Link from "next/link";
import type { CSSProperties } from "react";
import { guideNumber, type Guide } from "./guides";

// The other guides as an index: big number, title, short text and topic, with a round arrow that turns on hover.
export function GuideIndex({ guides, start }: { guides: Guide[]; start: number }) {
  return <section className="shell guides-part guides-split" aria-labelledby="guides-index-title">
    <div className="guides-head"><span className="guides-pill">02</span><h2 id="guides-index-title">More guides</h2></div>
    <ul className="guides-rows">
      {guides.map((guide, index) => <li key={guide.id} id={guide.id} style={{ "--k": index } as CSSProperties}>
        <Link href={guide.link.href} prefetch={false} className="guides-row">
          <span className="guides-row-num" aria-hidden="true">{guideNumber(start + index)}</span>
          <span className="guides-row-copy">
            <span className="guides-topic">{guide.topic}</span>
            <h3>{guide.title}</h3>
            <span className="guides-row-text">{guide.text}</span>
            <span className="guides-row-cta">{guide.link.label}</span>
          </span>
          <span className="guides-row-go" aria-hidden="true">→</span>
        </Link>
      </li>)}
    </ul>
  </section>;
}
