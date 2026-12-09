import { money } from "@/lib/products";
import type { DeliveryRules } from "@/lib/orders";

// The right column of the opening panel: a line drawn from the store to your door, then the delivery fee
// and the free-delivery limit from admin Settings → Delivery.
export function ShipRoute({ from, rules }: { from: string; rules: DeliveryRules }) {
  return <div className="ship-route">
    <div className="ship-map" aria-hidden="true">
      <svg viewBox="0 0 400 150" preserveAspectRatio="none" focusable="false">
        <path className="ship-map-base" d="M22 118 C 110 118, 120 40, 200 62 S 300 126, 378 34" pathLength={1} />
        <path className="ship-map-line" d="M22 118 C 110 118, 120 40, 200 62 S 300 126, 378 34" pathLength={1} />
      </svg>
      <span className="ship-pin is-from" />
      <span className="ship-pin is-to" />
    </div>
    <div className="ship-ends">
      <p><small>From the store</small><b>{from}</b></p>
      <p><small>To</small><b>Your door</b></p>
    </div>
    <dl className="ship-fees">
      <div><dt>Delivery fee</dt><dd>{money(rules.fee)}</dd></div>
      <div className="is-free"><dt>Free delivery</dt><dd>On orders of {money(rules.freeFrom)} or more</dd></div>
    </dl>
  </div>;
}
