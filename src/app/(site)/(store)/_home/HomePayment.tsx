import Link from "next/link";
import { Glass } from "@/components/Glass";
import { PAYMENT_METHODS, paymentNote } from "@/lib/orders";
import { money } from "@/lib/products";
import { getDeliveryRules } from "@/lib/store-settings";
import { Words } from "./Words";

// How to pay, on black glass. The two methods and their notes come from lib/orders.ts, the same words checkout uses.
export async function HomePayment() {
  const { fee, freeFrom } = await getDeliveryRules();
  return <section className="shell section home-pay" aria-labelledby="pay-title">
    <Glass kind="payment" className="pay-panel">
      <div className="pay-copy">
        <span className="eyebrow">Payment</span>
        <h2 id="pay-title"><Words text="Pay the way that suits you." /></h2>
        <p>Delivery is {money(fee)}, and free on orders of {money(freeFrom)} or more. Store pickup is always free.</p>
        <Link className="button button-lime" href="/payment">How paying works</Link>
      </div>
      <ul className="pay-methods">
        {PAYMENT_METHODS.map(method => <li key={method.id}><b>{method.label}</b><small>{paymentNote(method.id, "delivery")}</small></li>)}
      </ul>
    </Glass>
  </section>;
}
