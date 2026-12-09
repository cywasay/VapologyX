import Link from "next/link";
import type { CSSProperties } from "react";
import { ORDER_STEPS, statusLabel, statusNote } from "@/lib/orders";

// 01 on the lime panel: what happens after you order. The steps and their words are the same ones the
// Track order page shows (lib/orders.ts), so the two pages always agree.
export function ShipSteps() {
  return <section id="ship-steps" className="shell ship-part" aria-labelledby="ship-steps-title">
    <div className="ship-steps">
      <div className="ship-head"><span className="ship-num">01</span><h2 id="ship-steps-title">After you order</h2></div>
      <ol>
        {ORDER_STEPS.map((step, index) => <li key={step} style={{ "--k": index } as CSSProperties}>
          <span className="ship-step-mark" aria-hidden="true">{index + 1}</span>
          <h3>{statusLabel(step, "delivery")}</h3>
          <p>{statusNote(step, "delivery")}</p>
        </li>)}
      </ol>
      <div className="ship-steps-foot">
        <p>Already ordered? Follow it with your order number and mobile number.</p>
        <Link className="button button-primary ship-track" href="/track">Track your order <i aria-hidden="true">→</i></Link>
      </div>
    </div>
  </section>;
}
