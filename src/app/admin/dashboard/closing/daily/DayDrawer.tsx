"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Select } from "@/components/dropdown";
import { counterApi, type Reply } from "../../../counter/counterApi";
import { EXPENSE_KINDS, type ExpenseKind } from "../../../counter/types";
import { rs } from "../format";
import type { DayReport } from "./dayApi";

// null when the box is empty or isn't a whole number, so a typo is never saved as 0.
const whole = (text: string) => { const clean = text.replace(/[,\s]/g, ""); return /^\d+$/.test(clean) ? Number(clean) : null; };

// The cash drawer of the day. Today is closed at the counter. An earlier day that was missed is closed (or corrected) here.
export function DayDrawer({ report, onChanged }: { report: DayReport; onChanged: () => void }) {
  const { drawer, closing, day } = report;
  const isToday = day === report.today;
  const open = !isToday && !report.locked && !report.monthLocked;
  const [opening, setOpening] = useState(String(drawer.opening));
  const [counted, setCounted] = useState("");
  const [kind, setKind] = useState<ExpenseKind>("Tea");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [fromDrawer, setFromDrawer] = useState(true);
  const [outAmount, setOutAmount] = useState("");
  const [outNote, setOutNote] = useState("");
  const [locking, setLocking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");

  async function act(action: () => Promise<Reply<unknown>>, done: string) {
    if (busy) return false;
    setBusy(true);
    const reply = await action();
    setBusy(false);
    setLocking(false);
    setStatus(reply.ok ? done : reply.error);
    if (reply.ok) onChanged();
    return reply.ok;
  }

  const openingAmount = whole(opening);
  const countedAmount = whole(counted);
  const expected = drawer.expected - drawer.opening + (openingAmount ?? drawer.opening);

  function close(event: FormEvent) {
    event.preventDefault();
    if (openingAmount === null || countedAmount === null) return setStatus("Type the morning cash and the counted cash as whole rupees.");
    void act(async () => {
      const saved = await counterApi.setOpening(openingAmount, day);
      return saved.ok ? counterApi.closeDay(countedAmount, day) : saved;
    }, "Day closed.");
  }
  async function addExpense(event: FormEvent) {
    event.preventDefault();
    const value = whole(amount);
    if (!value) return setStatus("Type the expense in whole rupees.");
    if (await act(() => counterApi.addExpense(kind, value, note, fromDrawer, day), "Expense added.")) { setAmount(""); setNote(""); }
  }
  async function addOut(event: FormEvent) {
    event.preventDefault();
    const value = whole(outAmount);
    if (!value) return setStatus("Type the cash taken out in whole rupees.");
    if (await act(() => counterApi.addCashOut(value, outNote, day), "Cash out added.")) { setOutAmount(""); setOutNote(""); }
  }

  // The day was closed, but something was added or changed afterwards.
  const changed = closing !== null && closing.expected !== drawer.expected;
  const state = report.locked || report.monthLocked ? "Locked. This day can't be changed." : closing ? `Closed on ${closing.at}.` : "Not closed yet.";

  return <section className="admin-card cl-card" aria-labelledby="dy-drawer">
    <h2 id="dy-drawer" className="cl-title">Cash drawer</h2>
    <p className="cl-muted">{state}{isToday && !report.locked && <> Close today at the <Link className="cl-link" href="/admin/counter">counter</Link>.</>}</p>
    <dl className="cl-rows">
      <div><dt>Cash in the morning</dt><dd>{rs(drawer.opening)}</dd></div>
      <div><dt>Cash sales</dt><dd>{rs(drawer.salesByPay.Cash ?? 0)}</dd></div>
      <div><dt>Refills (cash)</dt><dd>{rs(drawer.refills)}</dd></div>
      <div><dt>Cash taken out</dt><dd>{rs(-drawer.cashOuts)}</dd></div>
      <div><dt>Expenses from the drawer</dt><dd>{rs(-drawer.expensesFromDrawer)}</dd></div>
      <div className="is-total"><dt>Should be in the drawer</dt><dd>{rs(drawer.expected)}</dd></div>
      {closing && <div><dt>Counted</dt><dd>{rs(closing.counted)}</dd></div>}
      {closing && <div><dt>Result</dt><dd>{closing.difference === 0 ? "Matches" : `${closing.difference > 0 ? "Over" : "Short"} by ${rs(Math.abs(closing.difference))}`}</dd></div>}
      <div><dt>Bank sales</dt><dd>{rs(drawer.salesByPay.Bank ?? 0)}</dd></div>
      <div><dt>Wallet sales</dt><dd>{rs(drawer.salesByPay.Wallet ?? 0)}</dd></div>
    </dl>
    {changed && <p className="cl-warn">The figures changed after this day was closed.{open ? " Count and close it again to update the result." : ""}</p>}

    <h3 className="cl-subtitle">Expenses {rs(drawer.expenses)}</h3>
    {report.expenses.length === 0 && <p className="cl-muted">No expenses.</p>}
    <ul className="cl-list">{report.expenses.map(entry => <li key={entry.id}><span>{entry.kind}{entry.note ? ` · ${entry.note}` : ""}<small className="cl-ref">{entry.fromDrawer ? "From the drawer" : "Not from the drawer"}</small></span><b>{rs(entry.amount)}</b>{open && <button className="cl-link" disabled={busy} aria-label={`Remove ${entry.kind} ${entry.amount}`} onClick={() => act(() => counterApi.removeExpense(entry.id), "Expense removed.")}>Remove</button>}</li>)}</ul>
    {open && <form className="cl-day-form" onSubmit={addExpense}>
      <Select variant="pill" value={kind} options={EXPENSE_KINDS.map(item => ({ value: item, label: item }))} onChange={next => setKind(next as ExpenseKind)} aria-label="What the expense was for" />
      <div className="field cl-field"><input inputMode="numeric" placeholder="Rupees" aria-label="Expense amount" value={amount} onChange={event => setAmount(event.target.value)} /></div>
      <div className="field cl-field is-wide"><input placeholder="Note (optional)" maxLength={120} aria-label="Expense note" value={note} onChange={event => setNote(event.target.value)} /></div>
      <label className="cl-check"><input type="checkbox" checked={fromDrawer} onChange={event => setFromDrawer(event.target.checked)} />Paid from the drawer</label>
      <button type="submit" className="button button-outline" disabled={busy}>Add expense</button>
    </form>}

    <h3 className="cl-subtitle">Cash taken out</h3>
    {report.cashOuts.length === 0 && <p className="cl-muted">Nothing taken out.</p>}
    <ul className="cl-list">{report.cashOuts.map(entry => <li key={entry.id}><span>{entry.note}</span><b>{rs(entry.amount)}</b>{open && <button className="cl-link" disabled={busy} aria-label={`Remove ${entry.note} ${entry.amount}`} onClick={() => act(() => counterApi.removeCashOut(entry.id), "Cash out removed.")}>Remove</button>}</li>)}</ul>
    {open && <form className="cl-day-form" onSubmit={addOut}>
      <div className="field cl-field"><input inputMode="numeric" placeholder="Rupees" aria-label="Cash out amount" value={outAmount} onChange={event => setOutAmount(event.target.value)} /></div>
      <div className="field cl-field"><input placeholder="What for" maxLength={120} aria-label="Cash out reason" value={outNote} onChange={event => setOutNote(event.target.value)} /></div>
      <button type="submit" className="button button-outline" disabled={busy}>Add cash out</button>
    </form>}

    {open && <form className="cl-inputs" onSubmit={close}>
      <h3 className="cl-subtitle">{closing ? "Close this day again" : "Close this day"}</h3>
      <div className="cl-fieldset">
        <label className="field cl-field"><span>Cash in the morning</span><input inputMode="numeric" value={opening} onChange={event => setOpening(event.target.value)} /></label>
        <label className="field cl-field"><span>Cash counted</span><input inputMode="numeric" value={counted} onChange={event => setCounted(event.target.value)} /></label>
      </div>
      {countedAmount !== null && <p className="cl-muted">Should be {rs(expected)}. {countedAmount === expected ? "It matches." : `${countedAmount > expected ? "Over" : "Short"} by ${rs(Math.abs(countedAmount - expected))}.`}</p>}
      <div className="cl-status-actions">
        <button type="submit" className="button button-black" disabled={busy}>{closing ? "Close again" : "Close this day"}</button>
        {closing && !locking && <button type="button" className="button button-outline" onClick={() => setLocking(true)}>Lock day</button>}
        {locking && <><span>Lock forever? It can never be changed.</span><button type="button" className="button button-black" disabled={busy} onClick={() => act(() => counterApi.lockDay(day), "Day locked.")}>Yes, lock it</button><button type="button" className="button button-outline" onClick={() => setLocking(false)}>Cancel</button></>}
      </div>
    </form>}
    <p className="cl-muted" role="status">{status}</p>
  </section>;
}
