import type { Metadata } from "next";
import { InfoHero } from "@/components/InfoHero";
import { PaymentCosts } from "./_sections/PaymentCosts";
import { PaymentNotes } from "./_sections/PaymentNotes";
import { PaymentWays } from "./_sections/PaymentWays";
import "./payment.css";

export const metadata: Metadata = { title: "Payment" };

// The dark opening panel, then three numbered parts: 01 the two ways to pay as glass cards that flip to show the steps,
// 02 what delivery costs on the one lime panel, 03 short rows of things to know. The methods and their notes come from
// lib/orders.ts (the same words checkout uses), the delivery fee from the store settings.
export default async function PaymentPage() {
  // "motion" keeps the animations on even when the device asks for less motion, like the home page (the user asked for this).
  return <div className="payment motion">
    <InfoHero id="payment-title" eyebrow="Payment" title="Two simple ways to pay." text="Cash or bank transfer: how paying works and what delivery costs."
      after={<a className="payment-next" href="#payment-ways">See both ways <i aria-hidden="true">↓</i></a>} />
    <PaymentWays />
    <PaymentCosts />
    <PaymentNotes />
  </div>;
}
