"use client";

import { useEffect, useRef, useState } from "react";
import { LOYALTY, points } from "@/lib/loyalty";
import { BRAND, money } from "@/lib/products";
import { openWhatsApp } from "@/lib/whatsapp";
import { receiptText } from "../receiptText";
import type { Sale } from "../types";

// A simple slip for the customer, shown after a sale or opened again from the sales list.
export function ReceiptDialog({ sale, onClose }: { sale: Sale; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [message, setMessage] = useState("");
  // WhatsApp: a Loyalty Club customer's number is known. Otherwise staff type the customer's mobile first.
  const [asking, setAsking] = useState(false);
  const [mobile, setMobile] = useState("");
  useEffect(() => { dialog.current?.showModal(); }, []);
  // A discount is shown to the customer. Extra charged is not: the slip then shows each item at the amount actually paid.
  const used = sale.pointsUsed ?? 0;
  const saved = Math.max(0, sale.listTotal - used - sale.total);
  const scale = sale.total + used > sale.listTotal && sale.listTotal > 0 ? (sale.total + used) / sale.listTotal : 1;
  const linePrice = (amount: number) => Math.round(amount * scale);
  const date = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

  function sendTo(phone: string) {
    if (openWhatsApp(phone, receiptText(sale, date))) { setMessage("WhatsApp opened with the receipt. Check it and press send."); setAsking(false); }
    else setMessage("That mobile number doesn't look right. Use the 03XX XXXXXXX format.");
  }

  return <dialog ref={dialog} className="ct-receipt" aria-labelledby="ct-receipt-title" onClose={onClose} onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
    <div className="ct-slip">
      <h2 id="ct-receipt-title">{BRAND}</h2>
      <p className="ct-slip-sub">Sale #{sale.number} · {date} {sale.time}{sale.voided ? " · VOIDED" : ""}</p>
      <ul>
        {sale.lines.map(line => <li key={line.itemId}><span>{line.quantity} × {line.name}</span><b>{money(linePrice(line.price * line.quantity))}</b></li>)}
      </ul>
      {saved > 0 && <div className="ct-slip-row"><span>Discount</span><b>−{money(saved)}</b></div>}
      {used > 0 && <div className="ct-slip-row"><span>Loyalty points used</span><b>−{money(used * LOYALTY.pointValue)}</b></div>}
      <div className="ct-slip-total"><span>Total</span><b>{money(sale.total)}</b></div>
      {saved > 0 && <p className="ct-slip-saved">You saved {money(saved)}</p>}
      <p className="ct-slip-sub">Paid by {sale.pay}</p>
      {sale.customer && <div className="ct-slip-points">
        <strong>{LOYALTY.name}</strong>
        <span>{sale.customer.name ? `${sale.customer.name} · ` : ""}{sale.customer.phone}</span>
        {(sale.pointsEarned ?? 0) > 0 && <span>Earned: {points(sale.pointsEarned ?? 0)}</span>}
        {sale.pointsBalance !== undefined && <span>Shop balance: {points(sale.pointsBalance)}</span>}
      </div>}
      <p className="ct-slip-sub">Thank you. Adults 18+ only.</p>
    </div>
    <div className="ct-receipt-actions">
      <button className="ct-primary" onClick={() => window.print()}>Print</button>
      <button onClick={() => { if (sale.customer) sendTo(sale.customer.phone); else { setAsking(true); setMessage(""); } }}>Send on WhatsApp</button>
      <button onClick={() => dialog.current?.close()}>Close</button>
    </div>
    {asking && <form className="ct-cash-row ct-receipt-wa" onSubmit={event => { event.preventDefault(); sendTo(mobile); }}>
      <input inputMode="tel" autoFocus placeholder="Customer mobile (03XX XXXXXXX)" aria-label="Customer mobile for WhatsApp" value={mobile} onChange={event => setMobile(event.target.value)} maxLength={16} />
      <button type="submit">Open WhatsApp</button>
    </form>}
    <p className="ct-note" role="status">{message}</p>
  </dialog>;
}
