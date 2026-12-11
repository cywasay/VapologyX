import type { CSSProperties } from "react";
import { PAYMENT_METHODS, paymentNote } from "@/lib/orders";
import { PaymentCard, type PaymentCardData } from "./PaymentCard";

// Online orders are paid by bank transfer only.
const STEPS = [
  "Choose your items and place your order at checkout.",
  paymentNote("transfer", "delivery"),
  "Pay by bank transfer to that account. Every order is confirmed before it is sent.",
];

// 01 How to pay: the bank transfer card on black glass (the same glass as the home page payment panel), with its steps beside it.
export function PaymentWays() {
  const cards: PaymentCardData[] = PAYMENT_METHODS.map(method => ({ id: method.id, label: method.label, value: "Pay ahead", note: paymentNote(method.id, "delivery"), steps: [] }));
  return <section id="payment-ways" className="shell payment-part payment-ways" aria-labelledby="payment-ways-title">
    <div className="payment-ways-head">
      <div className="payment-head"><span className="payment-num">01</span><h2 id="payment-ways-title">How to pay</h2></div>
      <p>Every online order is paid by bank transfer. Here is how it works.</p>
    </div>
    <ul className="payment-cards">
      {cards.map((card, index) => <PaymentCard key={card.id} card={card} index={index} />)}
      <li className="payment-how">
        <ol>
          {STEPS.map((step, number) => <li key={number} style={{ "--k": number } as CSSProperties}><span aria-hidden="true">{number + 1}</span><p>{step}</p></li>)}
        </ol>
      </li>
    </ul>
  </section>;
}
