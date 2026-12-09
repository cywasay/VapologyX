import type { CSSProperties } from "react";
import { Words } from "./Words";

// MOCK: these three reviews are placeholder text. Replace them with real customer reviews before the shop goes live.
const REVIEWS = [
  { name: "Customer name", city: "Islamabad", text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua." },
  { name: "Customer name", city: "Rawalpindi", text: "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat." },
  { name: "Customer name", city: "Lahore", text: "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur." },
];

const initials = (name: string) => name.split(/\s+/).map(part => part.charAt(0)).join("").slice(0, 2).toUpperCase();

// Three review cards; the middle one is dark so the row doesn't read as one flat strip. They start as one stacked
// hand and deal out into the row as it scrolls in, then each card's stars light one by one (home-motion.css).
export function Reviews() {
  return <section className="shell section home-reviews" aria-labelledby="reviews-title">
    <div className="section-heading home-heading"><h2 id="reviews-title"><Words text="What customers say" /></h2><p>Sample text for now. Real reviews will go here.</p></div>
    <ul className="review-list">
      {REVIEWS.map((review, index) => <li key={index} style={{ "--k": index } as CSSProperties}>
        <span className="review-stars" role="img" aria-label="5 out of 5 stars">
          {[0, 1, 2, 3, 4].map(star => <i key={star} aria-hidden="true" style={{ "--s": star } as CSSProperties}>★</i>)}
        </span>
        <blockquote>{review.text}</blockquote>
        <footer><span className="review-avatar" aria-hidden="true">{initials(review.name)}</span><span><b>{review.name}</b><small>{review.city}</small></span></footer>
      </li>)}
    </ul>
  </section>;
}
