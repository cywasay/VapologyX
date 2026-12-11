"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { Glass } from "@/components/Glass";
import type { PaymentId } from "@/lib/orders";

export type PaymentCardData = { id: PaymentId; label: string; value: string; note: string; steps: string[]; extra?: string };

// A cash note, or a bank's columns.
const ICONS: Record<PaymentId, ReactNode> = {
  cod: <svg viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="8" width="26" height="16" rx="3" /><circle cx="16" cy="16" r="4" /><path d="M8 12v0M24 20v0" /></svg>,
  transfer: <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 12 16 5l12 7Z" /><path d="M7 14v9M13 14v9M19 14v9M25 14v9M4 27h24" /></svg>,
};

// One payment method on glass. The front says what it is; when it has steps, a button turns the card over to them.
// On a mouse the card leans a little toward the pointer and a soft light follows it (the CSS only uses this with a fine pointer).
export function PaymentCard({ card, index }: { card: PaymentCardData; index: number }) {
  const [flipped, setFlipped] = useState(false);
  const box = useRef<HTMLLIElement>(null);
  const front = useRef<HTMLButtonElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const turned = useRef(false);

  // After a turn, focus moves to the button on the side now showing (the other side is inert).
  useEffect(() => {
    if (!turned.current) return;
    (flipped ? back : front).current?.focus({ preventScroll: true });
  }, [flipped]);

  const turn = () => { turned.current = true; setFlipped(value => !value); };
  const lean = (event: PointerEvent<HTMLLIElement>) => {
    if (event.pointerType !== "mouse" || !box.current) return;
    const rect = box.current.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    box.current.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
    box.current.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
    box.current.style.setProperty("--ry", `${((x - .5) * 7).toFixed(2)}deg`);
    box.current.style.setProperty("--rx", `${((.5 - y) * 7).toFixed(2)}deg`);
  };
  const rest = () => { for (const name of ["--mx", "--my", "--rx", "--ry"]) box.current?.style.removeProperty(name); };

  const canTurn = card.steps.length > 0;
  const titleId = `payment-card-${card.id}`;
  return <li ref={box} className={`payment-card${flipped ? " is-flipped" : ""}`} style={{ "--k": index } as CSSProperties} onPointerMove={lean} onPointerLeave={rest}>
    <div className="payment-card-tilt">
      <div className="payment-card-turn">
        <Glass kind="payment" className="payment-face payment-front" inert={flipped}>
          <div className="payment-face-top">
            <span className="payment-card-num">{String(index + 1).padStart(2, "0")}</span>
            <span className="payment-card-icon">{ICONS[card.id]}</span>
          </div>
          <div className="payment-face-body">
            <h3 id={titleId}>{card.label}</h3>
            <strong>{card.value}</strong>
            <p>{card.note}</p>
            {card.extra && <small>{card.extra}</small>}
          </div>
          {canTurn && <button ref={front} type="button" className="payment-turn" onClick={turn} aria-describedby={titleId}>
            How it works <i aria-hidden="true">→</i>
          </button>}
        </Glass>
        {canTurn && <Glass kind="payment" className="payment-face payment-back" inert={!flipped}>
          <p className="payment-back-title">{card.label}, step by step</p>
          <ol className="payment-steps">
            {card.steps.map((step, number) => <li key={number}><span aria-hidden="true">{number + 1}</span><p>{step}</p></li>)}
          </ol>
          <button ref={back} type="button" className="payment-turn is-back" onClick={turn} aria-describedby={titleId}>
            <i aria-hidden="true">←</i> Back
          </button>
        </Glass>}
      </div>
    </div>
  </li>;
}
