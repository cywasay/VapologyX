"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { OrderDetails } from "@/components/flow/OrderDetails";
import { OrderNumber } from "@/components/flow/OrderNumber";
import { SummaryLine } from "@/components/flow/SummaryLine";
import { LOYALTY, points } from "@/lib/loyalty";
import { ORDER_STEPS, statusLabel, statusNote, type Order } from "@/lib/orders";
import { money } from "@/lib/products";

// The order that was found: a dark status card with the progress line, then the customer's details and a receipt.
export function TrackResult({ order }: { order: Order }) {
  const ref = useRef<HTMLElement>(null);
  const method = order.delivery.method;
  const cancelled = order.status === "cancelled";

  // On a phone the result opens below the form, out of sight, so it is brought into view.
  useEffect(() => {
    const element = ref.current;
    if (element && element.getBoundingClientRect().top > window.innerHeight * .7) element.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  return <section ref={ref} className="shell track-panel track-order" aria-labelledby="track-order-title">
    <div className={`track-status ${cancelled ? "is-cancelled" : ""}`}>
      <div className="track-status-top">
        <span className="track-status-label">Order</span>
        <OrderNumber number={order.number} />
      </div>
      <h2 id="track-order-title" className="track-status-title"><i aria-hidden="true" />{statusLabel(order.status, method)}</h2>
      <p className="track-status-note">{statusNote(order.status, method)}</p>
      {!cancelled && <TrackProgress order={order} />}
    </div>

    <div className="track-sheet">
      <div className="track-details">
        <h3>Your details</h3>
        <OrderDetails order={order} />
      </div>
      <TrackReceipt order={order} />
    </div>
  </section>;
}

// How far along the order is: a line through the steps that fills up to the current one.
function TrackProgress({ order }: { order: Order }) {
  const method = order.delivery.method;
  const current = ORDER_STEPS.indexOf(order.status);
  const finished = order.status === "delivered";
  return <ol className="track-steps" aria-label="Order progress" style={{ "--p": Math.max(0, current) / (ORDER_STEPS.length - 1), "--c": Math.max(0, current) } as CSSProperties}>
    {ORDER_STEPS.map((step, index) => {
      const done = index < current || (finished && index === current);
      return <li key={step} style={{ "--n": index } as CSSProperties} className={done ? "is-done" : index === current ? "is-current" : ""} aria-current={index === current ? "step" : undefined}>
        <span className="track-dot" aria-hidden="true">
          {done ? <svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg> : index + 1}
        </span>
        <span className="track-step-label">{statusLabel(step, method)}</span>
      </li>;
    })}
  </ol>;
}

// The same figures as the order summary on the confirmation page, laid out like a receipt.
function TrackReceipt({ order }: { order: Order }) {
  return <section className="track-receipt" aria-labelledby="track-receipt-title">
    <h3 id="track-receipt-title">Order summary</h3>
    <ul className="track-receipt-lines">
      {order.lines.map((line, index) => <SummaryLine key={`${line.productId}-${line.variety ?? ""}-${index}`} art={line} name={line.name} variety={line.variety} quantity={line.quantity} total={line.unitPrice * line.quantity} />)}
    </ul>
    <dl className="track-receipt-totals">
      <div><dt>Subtotal</dt><dd>{money(order.subtotal)}</dd></div>
      <div><dt>{order.delivery.method === "pickup" ? "Pickup" : "Delivery"}</dt><dd>{order.deliveryFee === 0 ? "Free" : money(order.deliveryFee)}</dd></div>
      {(order.pointsUsed ?? 0) > 0 && <div><dt>Loyalty points</dt><dd>−{money((order.pointsUsed ?? 0) * LOYALTY.pointValue)}</dd></div>}
      <div className="track-receipt-total"><dt>Total</dt><dd>{money(order.total)}</dd></div>
    </dl>
    {(order.pointsEarned ?? 0) > 0 && <p className="track-receipt-note">You earned {points(order.pointsEarned ?? 0)} with this order.</p>}
    {order.pointsBalance !== undefined && <p className="track-points"><b>{LOYALTY.name}</b> Your online points: {points(order.pointsBalance)}</p>}
  </section>;
}
