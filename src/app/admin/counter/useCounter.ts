"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { counterApi, type Closing, type CounterState, type Reply } from "./counterApi";
import { maxPointsFor, pointsFor } from "@/lib/loyalty";
import { shopToday } from "../dashboard/closing/format";
import type { Bottle, CashOut, CounterItem, Expense, ExpenseKind, Member, MemberMatch, Pay, Sale } from "./types";

export const earnedFrom = (bottle: Bottle) => bottle.entries.reduce((sum, amount) => sum + amount, 0);

const swap = (bottles: Bottle[], next: Bottle) => bottles.map(bottle => bottle.id === next.id ? next : bottle);

// All the counter's state in one place: the sale being rung up, stock, today's sales, refill bottles and the cash drawer.
// The database holds the truth. Each action is saved first, and the screen changes only once the database has accepted it.
export function useCounter() {
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [day, setDay] = useState("");
  const [unclosed, setUnclosed] = useState<string[]>([]);
  const [items, setItems] = useState<CounterItem[]>([]);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [pay, setPay] = useState<Pay>("Cash");
  const [received, setReceivedText] = useState("");
  const [warned, setWarned] = useState("");
  // Loyalty Club: the customer's mobile, their name (for new members), what was found, and the points to use on this bill.
  const [phone, setPhoneText] = useState("");
  const [memberName, setMemberName] = useState("");
  const [member, setMember] = useState<Member | null>(null);
  const [pointsText, setPointsText] = useState("");
  const [lookingUp, setLookingUp] = useState(false);
  // Members found by name or last digits (null = nothing searched yet). Only the newest search or lookup may update the screen.
  const [matches, setMatches] = useState<MemberMatch[] | null>(null);
  const lookupId = useRef(0);
  const searchTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [bottles, setBottles] = useState<Bottle[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [receipt, setReceipt] = useState<Sale | null>(null);
  const [refillsToday, setRefillsToday] = useState(0);
  const [refillsAll, setRefillsAll] = useState(0);
  const [opening, setOpening] = useState(0);
  const [cashOuts, setCashOuts] = useState<CashOut[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [closed, setClosed] = useState(false);
  const [locked, setLocked] = useState(false);
  const [closing, setClosing] = useState<Closing | null>(null);
  const [note, setNote] = useState("");
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const working = useRef(false);

  const apply = useCallback((state: CounterState) => {
    setDay(state.day);
    setUnclosed(state.unclosed ?? []);
    setItems(state.items);
    setSales(state.sales);
    setBottles(state.bottles);
    setRefillsToday(state.refillsToday);
    setRefillsAll(state.refillsAll);
    setOpening(state.opening);
    setCashOuts(state.cashOuts);
    setExpenses(state.expenses);
    setClosed(state.closed);
    setLocked(state.locked);
    setClosing(state.closing);
  }, []);

  const load = useCallback(async () => {
    const reply = await counterApi.state();
    if (!reply.ok) return setStatus("failed");
    apply(reply.data);
    setStatus("ready");
  }, [apply]);

  // Reloads the figures quietly, without the full-screen loader or an error screen.
  const refresh = useCallback(async () => {
    const reply = await counterApi.state();
    if (reply.ok) apply(reply.data);
  }, [apply]);

  useEffect(() => {
    let stale = false;
    counterApi.state().then(reply => {
      if (stale) return;
      if (!reply.ok) return setStatus("failed");
      apply(reply.data);
      setStatus("ready");
    });
    return () => { stale = true; };
  }, [apply]);

  // A till left open past midnight moves to the new day by itself. Coming back to this tab also checks whether a missed day was closed.
  useEffect(() => {
    if (!day) return;
    const check = () => { if (shopToday() > day && !working.current) refresh(); };
    const back = () => { if (document.visibilityState === "visible" && (unclosed.length > 0 || shopToday() > day)) refresh(); };
    const timer = setInterval(check, 30_000);
    document.addEventListener("visibilitychange", back);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", back); };
  }, [day, unclosed.length, refresh]);

  // Runs one saved action at a time, so a double tap can't ring up the same thing twice.
  async function run<T>(action: () => Promise<Reply<T>>, onDone: (data: T) => void, onError?: (message: string) => void) {
    if (working.current) return false;
    working.current = true;
    setBusy(true);
    setProblem("");
    const reply = await action();
    working.current = false;
    setBusy(false);
    if (!reply.ok) {
      (onError ?? setProblem)(reply.error);
      refresh();
      return false;
    }
    onDone(reply.data);
    return true;
  }

  const lines = items.filter(item => cart[item.id]).map(item => ({ item, quantity: cart[item.id] }));
  const total = lines.reduce((sum, line) => sum + line.item.price * line.quantity, 0);
  // Sale items (shown with a was-price) earn no points.
  const fullPrice = lines.filter(line => line.item.wasPrice === null).reduce((sum, line) => sum + line.item.price * line.quantity, 0);
  const pointsMax = member ? maxPointsFor(total, member.shop) : 0;
  const pointsWanted = pointsText.trim() === "" ? 0 : Number(pointsText.replace(/[,\s]/g, ""));
  const pointsValid = Number.isInteger(pointsWanted) && pointsWanted >= 0 && pointsWanted <= pointsMax;
  const pointsUsed = pointsValid ? pointsWanted : 0;
  const payable = total - pointsUsed;

  const kept = sales.filter(sale => !sale.voided);
  const salesToday = { total: kept.reduce((sum, sale) => sum + sale.total, 0), count: kept.length };
  const byPay = (method: Pay) => kept.filter(sale => sale.pay === method).reduce((sum, sale) => sum + sale.total, 0);
  const cashOutTotal = cashOuts.reduce((sum, entry) => sum + entry.amount, 0);
  const expensesTotal = expenses.reduce((sum, entry) => sum + entry.amount, 0);
  const drawerExpensesTotal = expenses.filter(entry => entry.fromDrawer).reduce((sum, entry) => sum + entry.amount, 0);
  // The cash that should be in the drawer: what it started with, cash sales and refills, less cash taken out and expenses paid from the till.
  const expectedCash = opening + byPay("Cash") + refillsToday - cashOutTotal - drawerExpensesTotal;

  // What the shop kept for this sale, after any change was given back. Empty means the full bill.
  const receivedAmount = received.trim() === "" ? null : Number(received.replace(/[,\s]/g, ""));
  const receivedValid = receivedAmount === null || (Number.isInteger(receivedAmount) && receivedAmount >= 0);
  const adjustment = receivedAmount === null || !receivedValid ? 0 : receivedAmount - payable;
  // Points this bill will earn: none when the bill is discounted.
  const pointsToEarn = adjustment < 0 ? 0 : pointsFor(fullPrice - pointsUsed);

  // A full mobile number looks the customer up straight away. A name, or 3+ digits of a mobile (like the last 4),
  // searches members after a short pause so staff can pick a regular without asking for the whole number.
  async function setPhone(text: string) {
    setPhoneText(text);
    setMember(null);
    setPointsText("");
    setMatches(null);
    clearTimeout(searchTimer.current);
    const ask = ++lookupId.current;
    const query = text.trim();
    const byName = /\p{L}/u.test(query);
    const digits = query.replace(/\D/g, "");
    if (!byName && /^(0|92)?3\d{9}$/.test(digits)) {
      setLookingUp(true);
      const reply = await counterApi.lookup(query);
      if (ask !== lookupId.current) return;
      setLookingUp(false);
      if (reply.ok) { setMember(reply.data); if (reply.data.found) setMemberName(reply.data.name); }
      return;
    }
    setLookingUp(false);
    if (byName ? query.length < 2 : digits.length < 3) return;
    setLookingUp(true);
    searchTimer.current = setTimeout(async () => {
      const reply = await counterApi.search(query);
      if (ask !== lookupId.current) return;
      setLookingUp(false);
      setMatches(reply.ok ? reply.data : []);
    }, 250);
  }
  useEffect(() => () => clearTimeout(searchTimer.current), []);
  const setPoints = (text: string) => { setPointsText(text); setWarned(""); };
  const setReceived = (text: string) => { setReceivedText(text); setWarned(""); };

  function add(id: string) {
    const item = items.find(entry => entry.id === id);
    if (!item) return;
    setNote("");
    if ((cart[id] ?? 0) >= item.stock) return;
    setCart(current => ({ ...current, [id]: (current[id] ?? 0) + 1 }));
  }

  // A scanner types the barcode into the search box and presses Enter. Returns the item's name, or null when no item has that code.
  function scan(code: string) {
    const item = items.find(entry => entry.code !== "" && entry.code === code.trim());
    if (!item) return null;
    if (item.stock < 1) return `${item.name} is sold out`;
    add(item.id);
    return `Added ${item.name}`;
  }

  function setQuantity(id: string, quantity: number) {
    setCart(current => {
      const next = { ...current };
      if (quantity <= 0) delete next[id];
      else next[id] = Math.min(quantity, items.find(entry => entry.id === id)?.stock ?? 0);
      return next;
    });
  }

  function clearSale() {
    setCart({});
    setReceived("");
    setPhoneText("");
    setMemberName("");
    setMember(null);
    setPointsText("");
    setMatches(null);
    clearTimeout(searchTimer.current);
    lookupId.current++;
    setLookingUp(false);
  }

  async function completeSale() {
    if (locked) return setNote("Today is locked. Sales are switched off.");
    if (total === 0) return setNote("Tap an item to start a sale.");
    if (!receivedValid) return setNote("Type the amount received as a whole number.");
    if (!pointsValid) return setNote(pointsMax === 0 ? "This customer can't use points on this bill yet." : `Use between 0 and ${pointsMax.toLocaleString("en-US")} points.`);
    if (phone.trim() !== "" && !member && !lookingUp) return setNote(matches ? "Pick the customer from the list, type their full mobile, or clear the box to sell without points." : "Check the customer's mobile number, or clear it to sell without points.");
    const bought = lines.map(({ item, quantity }) => ({ productId: item.id, quantity }));
    // A discount below what the goods cost only warns. Pressing Complete sale again sells anyway.
    const key = `${receivedAmount}:${JSON.stringify(bought)}`;
    if (receivedAmount !== null && receivedAmount < payable && warned !== key) {
      const check = await counterApi.belowCost(receivedAmount, bought);
      if (check.ok && check.data) {
        setWarned(key);
        return setNote("This is below what the items cost. Press Complete sale again to sell anyway.");
      }
    }
    await run(
      () => counterApi.sell(pay, receivedAmount, bought, { phone: member ? member.phone : "", name: memberName, points: pointsUsed }),
      sale => {
        setItems(current => current.map(item => ({ ...item, stock: item.stock - (cart[item.id] ?? 0) })));
        setSales(current => [...current, sale]);
        setReceipt(sale);
        setNote("");
        clearSale();
      },
      setNote,
    );
  }

  // Cancels a sale made by mistake: the items go back on the shelf and the money leaves today's totals.
  async function voidSale(id: string) {
    await run(() => counterApi.voidSale(id), voided => {
      setItems(current => current.map(item => {
        const line = voided.lines.find(entry => entry.itemId === item.id);
        return line ? { ...item, stock: item.stock + line.quantity } : item;
      }));
      setSales(current => current.map(entry => entry.id === id ? voided : entry));
    });
  }

  async function openBottle(itemId: string) {
    await run(() => counterApi.openBottle(itemId), bottle => {
      setItems(current => current.map(entry => entry.id === itemId ? { ...entry, stock: entry.stock - 1 } : entry));
      setBottles(current => [...current, bottle]);
    });
  }

  async function addRefill(id: string, amount: number) {
    if (!Number.isInteger(amount) || amount < 1) return;
    await run(() => counterApi.addRefill(id, amount), bottle => {
      setBottles(current => swap(current, bottle));
      setRefillsToday(current => current + amount);
      setRefillsAll(current => current + amount);
    });
  }

  async function undoRefill(id: string) {
    const last = bottles.find(bottle => bottle.id === id)?.entries.at(-1);
    if (last === undefined) return;
    await run(() => counterApi.undoRefill(id), bottle => {
      setBottles(current => swap(current, bottle));
      setRefillsToday(current => Math.max(0, current - last));
      setRefillsAll(current => Math.max(0, current - last));
    });
  }

  const finishBottle = (id: string) => run(() => counterApi.finishBottle(id), bottle => setBottles(current => swap(current, bottle)));

  // The opening cash is typed freely, then saved once the field is left.
  // This doesn't take the "one action at a time" lock, so it never swallows the tap that made the field lose focus.
  const saveOpening = () => { counterApi.setOpening(opening, day).then(reply => { if (!reply.ok) setProblem(reply.error); }); };

  async function addCashOut(amount: number, text: string) {
    if (!Number.isInteger(amount) || amount < 1) return;
    await run(() => counterApi.addCashOut(amount, text, day), entry => setCashOuts(current => [...current, entry]));
  }

  async function addExpense(kind: ExpenseKind, amount: number, text: string, fromDrawer: boolean) {
    if (!Number.isInteger(amount) || amount < 1) return false;
    return run(() => counterApi.addExpense(kind, amount, text, fromDrawer, day), entry => setExpenses(current => [...current, entry]));
  }

  const removeExpense = (id: string) => run(() => counterApi.removeExpense(id), () => setExpenses(current => current.filter(entry => entry.id !== id)));

  const removeCashOut = (id: string) => run(() => counterApi.removeCashOut(id), () => setCashOuts(current => current.filter(entry => entry.id !== id)));

  // Saves the opening cash again first, so the closing sum always uses the figure on screen.
  const closeDay = (counted: number) => run(async () => {
    const saved = await counterApi.setOpening(opening, day);
    return saved.ok ? counterApi.closeDay(counted, day) : saved;
  }, result => {
    setClosing(result);
    setClosed(true);
  });

  const lockDay = () => run(() => counterApi.lockDay(day), () => setLocked(true));

  return {
    status, day, unclosed, reload: load, refresh, problem, dismissProblem: () => setProblem(""), busy,
    items, lines, total, pay, setPay, received, setReceived, adjustment, add, scan, setQuantity, completeSale, clearSale, note,
    phone, setPhone, matches, memberName, setMemberName, member, lookingUp, pointsText, setPoints, pointsMax, pointsUsed, pointsValid, payable, pointsToEarn,
    sales, salesToday, byPay, voidSale, receipt, closeReceipt: () => setReceipt(null), openReceipt: setReceipt,
    bottles, refillsToday, refillsAll, openBottle, addRefill, undoRefill, finishBottle,
    opening, setOpening, saveOpening, cashOuts, addCashOut, removeCashOut, cashOutTotal, expenses, expensesTotal, drawerExpensesTotal, addExpense, removeExpense, expectedCash,
    closed, locked, closing, closeDay, lockDay,
  };
}

export type Counter = ReturnType<typeof useCounter>;
