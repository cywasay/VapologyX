import { PAYMENT_METHODS, paymentNote, type PaymentId } from "@/lib/orders";
import { PaymentCard, type PaymentCardData } from "./PaymentCard";

// The short line under each method's name, and the steps on the back of its card.
const DETAILS: Record<PaymentId, { value: string; steps: string[]; extra?: string }> = {
  cod: {
    value: "Pay on arrival",
    steps: ["Choose Cash on delivery at checkout and place your order.", "We confirm your order by WhatsApp or phone call before it is sent.", paymentNote("cod", "delivery")],
    extra: `For store pickup: ${paymentNote("cod", "pickup")}`,
  },
  transfer: {
    value: "Pay ahead",
    steps: ["Choose Bank transfer at checkout and place your order.", paymentNote("transfer", "delivery"), "Pay ahead by bank transfer to that account. Every order is confirmed before it is sent."],
  },
};

// 01 Ways to pay: one black glass card per method (the same glass as the home page's payment panel).
export function PaymentWays() {
  const cards: PaymentCardData[] = PAYMENT_METHODS.map(method => ({ id: method.id, label: method.label, note: paymentNote(method.id, "delivery"), ...DETAILS[method.id] }));
  return <section id="payment-ways" className="shell payment-part payment-ways" aria-labelledby="payment-ways-title">
    <div className="payment-ways-head">
      <div className="payment-head"><span className="payment-num">01</span><h2 id="payment-ways-title">Ways to pay</h2></div>
      <p>Choose one at checkout. Open a card to see how it works, step by step.</p>
    </div>
    <ul className="payment-cards">
      {cards.map((card, index) => <PaymentCard key={card.id} card={card} index={index} />)}
    </ul>
  </section>;
}
