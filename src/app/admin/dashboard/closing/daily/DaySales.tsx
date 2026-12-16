import { rs } from "../format";
import type { DayLine, DayReport } from "./dayApi";

// The day's sales in the same lists as the Excel: Hardware (with For Cash Adjustment), Bottles and Coils, then online orders.
export function DaySales({ report }: { report: DayReport }) {
  const { figures: f, lines, stock } = report;
  const groups: { id: DayLine["section"]; title: string; total: { sales: number; cost: number; profit: number } }[] = [
    { id: "hardware", title: "Hardware", total: { sales: f.hardware.sales - f.cashAdjustment.sales, cost: f.hardware.cost - f.cashAdjustment.cost, profit: f.hardware.profit - f.cashAdjustment.sales + f.cashAdjustment.cost } },
    { id: "adjustment", title: "For Cash Adjustment", total: { sales: f.cashAdjustment.sales, cost: f.cashAdjustment.cost, profit: f.cashAdjustment.sales - f.cashAdjustment.cost } },
    { id: "bottles", title: "Bottles", total: f.bottles },
    { id: "coils", title: "Coils", total: f.coils },
    { id: "online", title: "Online orders delivered", total: f.online },
  ];
  const used = groups.map(group => ({ ...group, rows: lines.filter(line => line.section === group.id) })).filter(group => group.rows.length > 0);

  return <>
    <section className="admin-card cl-card" aria-labelledby="dy-sales">
      <h2 id="dy-sales" className="cl-title">Sales of the day</h2>
      {used.length === 0 && <p className="cl-muted">Nothing was sold on this day.</p>}
      {used.length > 0 && <div className="cl-table-wrap"><table className="cl-table">
        <thead><tr><td /><th scope="col">Sale</th><th scope="col">Cost</th><th scope="col">Profit</th></tr></thead>
        {used.map(group => <tbody key={group.id}>
          <tr className="cl-group"><th colSpan={4} scope="rowgroup">{group.title}</th></tr>
          {group.rows.map((line, index) => <tr key={`${line.ref}:${index}`}>
            <th scope="row">{line.name}<small className="cl-ref">{line.time} · {line.ref}</small></th>
            <td data-label="Sale">{rs(line.sell)}</td><td data-label="Cost">{rs(line.cost)}</td><td data-label="Profit">{rs(line.sell - line.cost)}</td>
          </tr>)}
          <tr className="cl-subtotal"><th scope="row">{group.title} total</th><td data-label="Sale">{rs(group.total.sales)}</td><td data-label="Cost">{rs(group.total.cost)}</td><td data-label="Profit">{rs(group.total.profit)}</td></tr>
        </tbody>)}
        <tfoot><tr><th scope="row">Total</th><td data-label="Sale">{rs(f.salesTotal)}</td><td data-label="Cost">{rs(f.salesTotal - f.profit)}</td><td data-label="Profit">{rs(f.profit)}</td></tr></tfoot>
      </table></div>}
      <p className="cl-muted">Voided sales are left out. The Excel adds For Cash Adjustment to its Hardware total.</p>
    </section>

    {stock.length > 0 && <section className="admin-card cl-card" aria-labelledby="dy-stock">
      <h2 id="dy-stock" className="cl-title">Stock in and out</h2>
      <dl className="cl-rows">
        {stock.map((move, index) => <div key={index}><dt>{move.change > 0 ? "+" : "−"}{Math.abs(move.change)} {move.name}<small className="cl-ref">{move.reason === "restock" ? "Restock" : "Removed"}{move.note ? ` · ${move.note}` : ""}</small></dt><dd>{rs(Math.abs(move.value))}</dd></div>)}
        {f.paidRestock > 0 && <div className="is-total"><dt>Restock, at cost</dt><dd>{rs(f.paidRestock)}</dd></div>}
        {f.writeOffs > 0 && <div className="is-total"><dt>Removed, at cost</dt><dd>{rs(f.writeOffs)}</dd></div>}
      </dl>
    </section>}
  </>;
}
