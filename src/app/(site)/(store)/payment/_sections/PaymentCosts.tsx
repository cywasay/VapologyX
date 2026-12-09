import Link from "next/link";
import type { CSSProperties } from "react";
import { money } from "@/lib/products";
import { getDeliveryRules } from "@/lib/store-settings";

// 02 What delivery costs: the one lime panel. The fee and the free-delivery amount come from the store settings.
export async function PaymentCosts() {
  const { fee, freeFrom } = await getDeliveryRules();
  const costs = [
    { label: "Delivery", value: money(fee), text: `Delivery is ${money(fee)} on orders under ${money(freeFrom)}.` },
    { label: "Free delivery", value: money(freeFrom), text: `Orders of ${money(freeFrom)} or more are delivered free.` },
    { label: "Store pickup", value: "Free", text: "Store pickup is always free." },
  ];
  return <section className="shell payment-part" aria-labelledby="payment-costs-title">
    <div className="payment-costs">
      <div className="payment-costs-top">
        <div className="payment-head"><span className="payment-num">02</span><h2 id="payment-costs-title">What delivery costs</h2></div>
        <Link className="payment-costs-link" href="/shipping">Shipping &amp; delivery <i aria-hidden="true">→</i></Link>
      </div>
      <dl>
        {costs.map((cost, index) => <div key={cost.label} style={{ "--k": index } as CSSProperties}>
          <dt>{cost.label}</dt>
          <dd><b>{cost.value}</b><span>{cost.text}</span></dd>
        </div>)}
      </dl>
    </div>
  </section>;
}
