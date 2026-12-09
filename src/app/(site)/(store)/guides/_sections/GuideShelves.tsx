import Link from "next/link";
import type { CSSProperties } from "react";
import { categories } from "@/components/categories";

// After reading: one white panel with the four shelves side by side, split by fine lines.
export function GuideShelves() {
  return <section className="shell guides-part" aria-labelledby="guides-shop-title">
    <div className="guides-head guides-head-row">
      <div><span className="guides-pill">03</span><h2 id="guides-shop-title">Ready to choose?</h2></div>
      <p>Go straight to a shelf once you know what you need.</p>
    </div>
    <ul className="guides-shelves">
      {categories.map((shelf, index) => <li key={shelf.href} style={{ "--k": index } as CSSProperties}>
        <Link href={shelf.href} className="guides-shelf">
          <span className="guides-shelf-art" aria-hidden="true">{shelf.art}</span>
          <span className="guides-shelf-name">{shelf.name} <i aria-hidden="true">→</i></span>
          <span className="guides-shelf-text">{shelf.blurb}</span>
        </Link>
      </li>)}
    </ul>
  </section>;
}
