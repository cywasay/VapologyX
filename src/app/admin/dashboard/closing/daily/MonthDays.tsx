import { dayName, rs } from "../format";
import type { DaySummary } from "./dayApi";

// Every day of the month at a glance. Picking one opens it.
export function MonthDays({ days, current, onPick }: { days: DaySummary[]; current: string; onPick: (day: string) => void }) {
  const state = (day: DaySummary) => day.locked ? "Locked" : day.closed ? "Closed" : day.sales || day.expenses ? "Not closed" : "–";
  return <section className="admin-card cl-card" aria-labelledby="dy-days">
    <h2 id="dy-days" className="cl-title">Days this month</h2>
    <div className="cl-table-wrap"><table className="cl-table">
      <thead><tr><td /><th scope="col">Sales</th><th scope="col">Profit</th><th scope="col">Drawer</th></tr></thead>
      <tbody>{days.map(day => <tr key={day.day} className={day.day === current ? "cl-current" : undefined}>
        <th scope="row"><button className="cl-link" aria-current={day.day === current ? "date" : undefined} onClick={() => onPick(day.day)}>{dayName(day.day)}</button></th>
        <td data-label="Sales">{rs(day.sales)}</td><td data-label="Profit">{rs(day.profit)}</td>
        <td data-label="Drawer">{state(day)}{day.difference ? <small className="cl-ref">{day.difference > 0 ? "over" : "short"} {rs(Math.abs(day.difference))}</small> : null}</td>
      </tr>)}</tbody>
    </table></div>
  </section>;
}
