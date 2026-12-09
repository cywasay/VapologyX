import type { CSSProperties } from "react";
import { RichText } from "@/components/RichText";
import { STEPS } from "./returns-text";

// 01, the one lime panel: what to do if something is wrong, as three calm numbered steps.
export function ReturnsSteps() {
  return <section id="ret-steps" className="shell ret-part" aria-labelledby="ret-steps-title">
    <div className="ret-steps">
      <div className="ret-head"><span className="ret-num">01</span><h2 id="ret-steps-title">If something&apos;s wrong</h2></div>
      <ol>
        {STEPS.map((step, index) => <li key={step.title} style={{ "--k": index } as CSSProperties}>
          <span className="ret-step-num" aria-hidden="true">{index + 1}</span>
          <h3>{step.title}</h3>
          <p><RichText text={step.text} /></p>
        </li>)}
      </ol>
    </div>
  </section>;
}
