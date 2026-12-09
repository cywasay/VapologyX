import type { CSSProperties } from "react";
import { ORDER_STEPS, statusLabel, statusNote } from "@/lib/orders";

// Before a lookup: the steps every order moves through, with what each one means.
// Where store pickup uses a different name for a step, it is shown underneath.
export function TrackGuide() {
  return <section className="shell track-panel track-guide" aria-labelledby="track-guide-title">
    <div className="track-guide-head">
      <h2 id="track-guide-title">Steps your order moves through</h2>
      <p>Once you track an order, you&apos;ll see which of these it has reached.</p>
    </div>
    <ol className="track-guide-list">
      {ORDER_STEPS.map((step, index) => {
        const pickup = statusLabel(step, "pickup");
        return <li key={step} style={{ "--k": index } as CSSProperties}>
          <span className="track-guide-step" aria-hidden="true">{index + 1}</span>
          <h3>{statusLabel(step, "delivery")}</h3>
          <p>{statusNote(step, "delivery")}</p>
          {pickup !== statusLabel(step, "delivery") && <small>Store pickup: {pickup}</small>}
        </li>;
      })}
    </ol>
  </section>;
}

// While the lookup runs: the shape of the result, softly shimmering.
export function TrackLooking() {
  return <section className="shell track-panel track-looking" aria-busy="true" aria-labelledby="track-looking-title">
    <div className="track-status">
      <h2 id="track-looking-title" className="track-looking-title">Looking up your order…</h2>
      <span className="track-bone is-wide" aria-hidden="true" />
      <span className="track-bone" aria-hidden="true" />
      <div className="track-ghost" aria-hidden="true">
        {ORDER_STEPS.map(step => <i key={step} />)}
      </div>
    </div>
  </section>;
}
