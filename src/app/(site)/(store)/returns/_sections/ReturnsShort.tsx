import type { CSSProperties } from "react";
import { SHORT } from "./returns-text";

// The right-hand column of the dark opening panel: the whole policy in three rows.
export function ReturnsShort() {
  return <div className="ret-short">
    <h2 id="ret-short-title">The short version</h2>
    <ul aria-labelledby="ret-short-title">
      {SHORT.map((item, index) => <li key={item.label} style={{ "--k": index } as CSSProperties}>
        <span className="ret-short-label">{item.label}</span>
        <span className="ret-short-value"><b>{item.value}</b><small>{item.note}</small></span>
      </li>)}
    </ul>
  </div>;
}
