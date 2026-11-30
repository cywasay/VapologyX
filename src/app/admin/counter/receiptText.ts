import { LOYALTY, points } from "@/lib/loyalty";
import { BRAND, money } from "@/lib/products";
import type { Sale } from "./types";

// The receipt as a WhatsApp message: the same lines as the printed slip. Change the wording here.
export function receiptText(sale: Sale, date: string) {
  const used = sale.pointsUsed ?? 0;
  const saved = Math.max(0, sale.listTotal - used - sale.total);
  // Like the slip: extra charged is spread over the lines, a discount is shown on its own.
  const scale = sale.total + used > sale.listTotal && sale.listTotal > 0 ? (sale.total + used) / sale.listTotal : 1;
  const rows = [
    `*${BRAND} receipt*`,
    `Sale #${sale.number} · ${date} ${sale.time}${sale.voided ? " · VOIDED" : ""}`,
    "",
    ...sale.lines.map(line => `${line.quantity} × ${line.name}: ${money(Math.round(line.price * line.quantity * scale))}`),
  ];
  if (saved > 0) rows.push(`Discount: −${money(saved)}`);
  if (used > 0) rows.push(`Loyalty points used: −${money(used * LOYALTY.pointValue)}`);
  rows.push(`*Total: ${money(sale.total)}*`, `Paid by ${sale.pay}`);
  if (saved > 0) rows.push(`You saved ${money(saved)}`);
  if (sale.customer) {
    rows.push("", `*${LOYALTY.name}*`);
    if ((sale.pointsEarned ?? 0) > 0) rows.push(`Earned: ${points(sale.pointsEarned ?? 0)}`);
    if (sale.pointsBalance !== undefined) rows.push(`Shop balance: ${points(sale.pointsBalance)}`);
  }
  rows.push("", `Thank you for shopping at ${BRAND}.`);
  return rows.join("\n");
}
