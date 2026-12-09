import Link from "next/link";
import type { CSSProperties } from "react";
import { Words } from "./Words";

const STEPS = [
  { title: "Choose and order", text: "Add what you like to your cart and fill in your details at checkout. No account needed." },
  { title: "We confirm", text: "We message you on WhatsApp or call to confirm your order before anything is sent." },
  { title: "Delivery or pickup", text: "We deliver across Pakistan, or you can collect from the store for free." },
];

// Three short steps from cart to door. The words match the FAQ and the shipping page. On wide screens the section
// holds still for a moment while you scroll, and a parcel rides the line from step to step, lighting each number as it
// arrives (home-motion.css). Everywhere else it scrolls normally and each step draws in on its own.
export function HowItWorks() {
  return <section className="shell section home-steps" aria-labelledby="how-title">
    <div className="steps-scroll">
      <div className="steps-pin">
        <div className="section-heading home-heading"><h2 id="how-title"><Words text="How ordering works" /></h2><Link className="view-all" href="/guides">Read the guides <i aria-hidden="true">→</i></Link></div>
        <div className="panel-light steps-board">
          <div className="steps-track" aria-hidden="true">
            <span className="steps-fill" />
            <span className="steps-rider"><svg viewBox="0 0 24 24"><path d="M3.5 7.8 12 3.8l8.5 4v8.4L12 20.2l-8.5-4ZM3.5 7.8 12 12l8.5-4.2M12 12v8.2M7.8 5.8l8.4 4.1" /></svg></span>
          </div>
          <ol className="step-list">
            {STEPS.map((step, index) => <li key={step.title} style={{ "--k": index } as CSSProperties}><span className="step-number" aria-hidden="true">{index + 1}</span><div><h3>{step.title}</h3><p>{step.text}</p></div></li>)}
          </ol>
        </div>
      </div>
    </div>
  </section>;
}
