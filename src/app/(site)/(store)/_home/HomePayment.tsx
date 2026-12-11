import Link from "next/link";
import { Glass } from "@/components/Glass";
import { paymentNote } from "@/lib/orders";
import { money } from "@/lib/products";
import { getDeliveryRules } from "@/lib/store-settings";
import { Words } from "./Words";

// How to pay, on black glass: bank transfer (the note comes from lib/orders.ts, the same words checkout uses), then the confirmation.
export async function HomePayment() {
  const { fee, freeFrom } = await getDeliveryRules();
  return <section className="shell section home-pay" aria-labelledby="pay-title">
    <Glass kind="payment" className="pay-panel">
      <div className="pay-copy">
        <span className="eyebrow">Payment</span>
        <h2 id="pay-title"><Words text="Pay simply by bank transfer." /></h2>
        <p>Delivery is {money(fee)}, and free on orders of {money(freeFrom)} or more. Store pickup is always free.</p>
        <Link className="button button-lime" href="/payment">How paying works</Link>
      </div>
      <ul className="pay-methods">
        <li><b>Bank transfer</b><small>{paymentNote("transfer", "delivery")}</small></li>
        <li><b>Confirmed first</b><small>We confirm every order by WhatsApp or phone call before it is sent.</small></li>
      </ul>
    </Glass>
  </section>;
}
