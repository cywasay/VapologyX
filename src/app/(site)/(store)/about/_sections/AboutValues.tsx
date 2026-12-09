import type { CSSProperties } from "react";
import { getSiteContent } from "@/lib/site-content-server";

// What the shop stands for, edited in Admin → Site text → About. One lime panel, the values side by side.
export async function AboutValues() {
  const { about: { values } } = await getSiteContent();
  return <section className="shell about-part" aria-labelledby="about-values-title">
    <div className="about-values">
      <div className="about-head"><span className="about-num">02</span><h2 id="about-values-title">What we stand for</h2></div>
      <ol>
        {values.map((value, index) => <li key={index} style={{ "--k": index } as CSSProperties}>
          <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
          <h3>{value.title}</h3>
          <p>{value.text}</p>
        </li>)}
      </ol>
    </div>
  </section>;
}
