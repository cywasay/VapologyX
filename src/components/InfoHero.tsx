import { Fragment, type CSSProperties, type ReactNode } from "react";
import "./info-hero.css";

// The big dark opening panel of the About and Contact pages: a small label, a large title whose last word sits on a
// lime pill (like the home page and footer), a line of text, and an optional right-hand column.
// Each word of the title is wrapped so it can rise into place when the page opens (see info-hero.css).
export function InfoHero({ id, eyebrow, title, text, children, after }: { id: string; eyebrow: string; title: string; text: string; children?: ReactNode; after?: ReactNode }) {
  const words = title.trim().split(/\s+/);
  return <section className={`shell info-hero ${children ? "has-side" : "is-wide"}`} aria-labelledby={id}>
    <div className="info-hero-copy">
      <span className="info-chip"><i aria-hidden="true" />{eyebrow}</span>
      <h1 id={id} className="info-title" style={{ "--n": words.length } as CSSProperties}>
        {words.map((word, index) => <Fragment key={index}>
          {index > 0 && " "}
          <span style={{ "--w": index } as CSSProperties}><span>{index === words.length - 1 ? <em>{word}</em> : word}</span></span>
        </Fragment>)}
      </h1>
      <div className="info-hero-foot">
        <p>{text}</p>
        {after}
      </div>
    </div>
    {children && <div className="info-hero-side">{children}</div>}
  </section>;
}
