import { createClient } from "@/utils/supabase/client";
import type { Bottle, CashOut, CounterItem, Expense, ExpenseKind, Member, MemberMatch, Pay, Sale } from "./types";

// Everything the counter screen needs when it opens.
export type CounterState = {
  day: string;
  // Days of the last week that were never closed.
  unclosed?: string[];
  opening: number;
  closed: boolean;
  locked: boolean;
  closing: { counted: number; expected: number; difference: number } | null;
  items: CounterItem[];
  sales: Sale[];
  bottles: Bottle[];
  refillsToday: number;
  refillsAll: number;
  cashOuts: CashOut[];
  expenses: Expense[];
};

export type Closing = { counted: number; expected: number; difference: number };
export type Reply<T> = { ok: true; data: T } | { ok: false; error: string };

// The database refuses bad requests with short codes. These are the words staff see instead.
function friendly(message: string) {
  const [code, detail = ""] = message.split(": ");
  switch (code) {
    case "day_closed":
    case "day_locked": return "This day is locked. Nothing can change.";
    case "month_locked": return "This month is locked. Nothing can change.";
    case "invalid_day": return "That day hasn't come yet.";
    case "close_first": return "Close the day first, then lock it.";
    case "out_of_stock": return `${detail || "That item"} doesn't have enough left in stock.`;
    case "unavailable": return "That item can't be sold from here.";
    case "no_cost": return `${detail || "That bottle"} has no cost set yet. Add its cost first, then open it.`;
    case "old_sale": return "Only today's sales can be voided.";
    case "already_voided": return "That sale is already voided.";
    case "old_entry": return "That refill was made on an earlier day, so it can't be taken back.";
    case "not_found": return "That record is gone. Reload the page and try again.";
    case "invalid_expense": return "Pick what the expense was for and enter an amount of 1 or more.";
    case "invalid_stock": return detail === "note" ? "Please say why the stock is being removed." : "Enter a whole number of 1 or more.";
    case "invalid_sale": return detail === "given" ? "The cash given is less than the total." : "That sale couldn't be saved.";
    case "invalid_phone": return "That mobile number doesn't look right. Use the 03XX XXXXXXX format.";
    case "invalid_points": return "Type the points as a whole number.";
    case "points_need_phone": return "Enter the customer's mobile number to use their points.";
    case "points_minimum": return "Points can be used once the customer has 1,000 or more.";
    case "points_balance": return "The customer doesn't have that many points.";
    case "points_limit": return "Points can pay at most 20% of the bill.";
    default: return "Something went wrong. Please try again.";
  }
}

async function call<T>(fn: string, args?: Record<string, unknown>): Promise<Reply<T>> {
  const { data, error } = await createClient().rpc(fn, args);
  return error ? { ok: false, error: friendly(error.message) } : { ok: true, data: data as T };
}

// The drawer and expense actions take the day they belong to, so a till left open past midnight still saves to the right day.
export const counterApi = {
  state: () => call<CounterState>("counter_state"),
  sell: (pay: Pay, received: number | null, lines: { productId: string; quantity: number }[], loyalty: { phone: string; name: string; points: number }) =>
    call<Sale>("counter_sell_points", { draft: { pay, received: received === null ? null : String(received), lines, phone: loyalty.phone, name: loyalty.name, points: String(loyalty.points) } }),
  lookup: (phone: string) => call<Member>("loyalty_lookup", { p_phone: phone }),
  search: (query: string) => call<MemberMatch[]>("loyalty_search", { p_query: query }),
  belowCost: (received: number, lines: { productId: string; quantity: number }[]) => call<boolean>("counter_below_cost", { draft: { received: String(received), lines } }),
  lockDay: (day: string) => call<{ locked: boolean }>("counter_lock_day", { p_day: day }),
  voidSale: (id: string) => call<Sale>("counter_void", { p_sale: id, p_reason: "" }),
  openBottle: (productId: string) => call<Bottle>("counter_open_bottle", { p_product: productId }),
  addRefill: (bottleId: string, amount: number) => call<Bottle>("counter_add_refill", { p_bottle: bottleId, p_amount: amount }),
  undoRefill: (bottleId: string) => call<Bottle>("counter_undo_refill", { p_bottle: bottleId }),
  finishBottle: (bottleId: string) => call<Bottle>("counter_finish_bottle", { p_bottle: bottleId }),
  setOpening: (amount: number, day: string) => call<number>("counter_set_opening", { p_amount: amount, p_day: day }),
  addCashOut: (amount: number, note: string, day: string) => call<CashOut>("counter_add_cash_out", { p_amount: amount, p_note: note, p_day: day }),
  removeCashOut: (id: string) => call<null>("counter_remove_cash_out", { p_id: id }),
  addExpense: (kind: ExpenseKind, amount: number, note: string, fromDrawer: boolean, day: string) => call<Expense>("counter_add_expense", { p_kind: kind, p_amount: amount, p_note: note, p_from_drawer: fromDrawer, p_day: day }),
  removeExpense: (id: string) => call<null>("counter_remove_expense", { p_id: id }),
  restock: (productId: string, quantity: number, note: string, supplierId: string | null) => call<number>("counter_restock", { p_product: productId, p_quantity: quantity, p_note: note, p_supplier: supplierId }),
  writeOff: (productId: string, quantity: number, note: string) => call<number>("counter_write_off", { p_product: productId, p_quantity: quantity, p_note: note }),
  closeDay: (counted: number, day: string) => call<Closing>("counter_close_day", { p_counted: counted, p_day: day }),
};
