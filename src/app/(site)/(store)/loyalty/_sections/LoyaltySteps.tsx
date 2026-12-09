import type { CSSProperties } from "react";
import { LOYALTY, points } from "@/lib/loyalty";
import { money } from "@/lib/products";
import { Roll } from "../../_home/Roll";

// 01 How it works: join, earn, spend, side by side on one drawn line. Every number comes from lib/loyalty.ts.
export function LoyaltySteps() {
  const steps = [
    { title: "Join", fact: "Free", note: "Nothing to pay, no card to carry", text: "Give your mobile number at the counter, or order online." },
    { title: "Earn", fact: "1 point", note: `For every ${money(LOYALTY.spendPerPoint)} on full-price items`, text: "Shop sales and online orders both earn. Online points are added when your order is delivered." },
    { title: "Spend", fact: `${Math.round(LOYALTY.maxShare * 100)}%`, note: `Of a bill, once you have ${points(LOYALTY.minToUse)}`, text: `Each point is worth ${money(LOYALTY.pointValue)} off. Use them on your next bill in the shop or online.` },
  ];
  return <section className="shell loy-part" aria-labelledby="loy-how-title">
    <div className="loy-head"><span className="loy-num">01</span><h2 id="loy-how-title">How it works</h2></div>
    <ol className="loy-steps">
      {steps.map((step, index) => <li key={step.title} style={{ "--k": index } as CSSProperties}>
        <span className="loy-step-mark" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
        <h3>{step.title}</h3>
        <p className="loy-step-fact"><Roll text={step.fact} /></p>
        <p className="loy-step-note">{step.note}</p>
        <p className="loy-step-text">{step.text}</p>
      </li>)}
    </ol>
  </section>;
}
