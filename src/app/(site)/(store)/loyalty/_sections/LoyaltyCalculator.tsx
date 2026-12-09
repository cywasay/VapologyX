"use client";

import { useId, useState, type CSSProperties } from "react";
import { LOYALTY, maxPointsFor, points, pointsFor } from "@/lib/loyalty";
import { money } from "@/lib/products";

const MIN = 1000;
const MAX = 50000;
const STEP = 500;

// 02 Work out your points: slide an order total and see what it earns, using the same sums the shop uses (lib/loyalty.ts).
export function LoyaltyCalculator() {
  const id = useId();
  const [bill, setBill] = useState(5000);
  const earned = pointsFor(bill);
  const orders = earned > 0 ? Math.ceil(LOYALTY.minToUse / earned) : 0;
  // What points could take off a bill this size, for someone who already has enough of them.
  const canPay = maxPointsFor(bill, Number.MAX_SAFE_INTEGER) * LOYALTY.pointValue;
  const fill = `${((bill - MIN) / (MAX - MIN)) * 100}%`;
  const share = `${Math.min(1, earned / LOYALTY.minToUse) * 100}%`;

  return <section className="shell loy-part" aria-labelledby="loy-calc-title">
    <div className="loy-calc">
      <div className="loy-calc-copy">
        <div className="loy-head"><span className="loy-num">02</span><h2 id="loy-calc-title">Work out your points</h2></div>
        <p className="loy-calc-lead">Slide to an order total to see what it earns. Only full-price items count.</p>
        <div className="loy-slider">
          <label htmlFor={id}>Order total</label>
          <b className="loy-slider-value">{money(bill)}</b>
          <input id={id} type="range" min={MIN} max={MAX} step={STEP} value={bill} aria-valuetext={money(bill)}
            style={{ "--fill": fill } as CSSProperties} onChange={event => setBill(Number(event.target.value))} />
          <div className="loy-slider-ends" aria-hidden="true"><span>{money(MIN)}</span><span>{money(MAX)}</span></div>
        </div>
      </div>
      <div className="loy-result">
        <span className="loy-result-label">You earn</span>
        <output htmlFor={id} className="loy-result-big" key={earned}>{points(earned)}</output>
        <div className="loy-meter" aria-hidden="true"><i style={{ "--share": share } as CSSProperties} /></div>
        <p className="loy-meter-note">{earned.toLocaleString("en-US")} of the {points(LOYALTY.minToUse)} you need before you can use them</p>
        <dl className="loy-result-rows">
          <div><dt>Worth</dt><dd key={`w${earned}`}>{money(earned * LOYALTY.pointValue)}</dd></div>
          <div><dt>Orders like this to reach {points(LOYALTY.minToUse)}</dt><dd key={`o${orders}`}>{orders.toLocaleString("en-US")}</dd></div>
          <div><dt>Points can take off a bill this size</dt><dd key={`p${canPay}`}>up to {money(canPay)}</dd></div>
        </dl>
      </div>
    </div>
  </section>;
}
