import type { CSSProperties, ReactNode } from "react";
import { getSiteContent } from "@/lib/site-content-server";
import { Words } from "./Words";

// One line icon per promise, in the same order as the About page values: genuine, know-how, advice. Each acts out its
// promise as its card scrolls in (home-motion.css): the shield draws and ticks, the bulb lights up, the chat bubble types.
const ICONS: ReactNode[] = [
  <>
    <path pathLength={1} d="M12 3 5 6v5.5c0 4.3 2.9 8 7 9.5 4.1-1.5 7-5.2 7-9.5V6Z" />
    <path className="why-tick" pathLength={1} d="m8.8 12.2 2.3 2.3 4.4-4.6" />
  </>,
  <>
    <path pathLength={1} d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.8.6 1.1 1.4 1.1 2.2h5c0-.8.3-1.6 1.1-2.2A6 6 0 0 0 12 3Z" />
    <g className="why-rays"><path d="M3 9H1.3M22.7 9H21M5.3 3.2 4.1 2M18.7 3.2 19.9 2" /></g>
  </>,
  <>
    <path pathLength={1} d="M20 11.5c0 4.1-3.6 7.5-8 7.5-1.2 0-2.3-.2-3.3-.6L4 20l1.4-3.7A7.2 7.2 0 0 1 4 11.5C4 7.4 7.6 4 12 4s8 3.4 8 7.5Z" />
    <circle className="why-dot" cx="8.5" cy="11.5" r="1" style={{ "--dot": 0 } as CSSProperties} />
    <circle className="why-dot" cx="12" cy="11.5" r="1" style={{ "--dot": 1 } as CSSProperties} />
    <circle className="why-dot" cx="15.5" cy="11.5" r="1" style={{ "--dot": 2 } as CSSProperties} />
  </>,
];

// The three promises from the About page ("values"), so one edit in Site text changes both places.
export async function WhyUs() {
  const { about } = await getSiteContent();
  return <section className="shell section home-why" aria-labelledby="why-title">
    <div className="section-heading home-heading"><h2 id="why-title"><Words text="Why buy from us" /></h2></div>
    <ul className="why-list">
      {about.values.slice(0, 3).map((value, index) => <li key={value.title} className={`is-icon-${index % ICONS.length}`} style={{ "--k": index } as CSSProperties}>
        <span className="why-icon" aria-hidden="true"><svg viewBox="0 0 24 24">{ICONS[index % ICONS.length]}</svg></span>
        <h3>{value.title}</h3>
        <p>{value.text}</p>
      </li>)}
    </ul>
  </section>;
}
