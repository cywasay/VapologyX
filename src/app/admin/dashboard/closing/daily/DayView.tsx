"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ClosingTabs } from "../ClosingTabs";
import { dayName, rs, shiftDay, shopToday } from "../format";
import { dayApi, type DayReport, type DaySummary } from "./dayApi";
import { DayDrawer } from "./DayDrawer";
import { DaySales } from "./DaySales";
import { MonthDays } from "./MonthDays";

// One day's closing, laid out like the owner's Excel so the two can be checked side by side.
// The day is kept in the address (?day=2026-12-11), so a day can be linked to and reloaded.
export function DayView() {
  const router = useRouter();
  const asked = useSearchParams().get("day") ?? "";
  const today = shopToday();
  const day = /^\d{4}-\d{2}-\d{2}$/.test(asked) && !Number.isNaN(Date.parse(asked)) && asked <= today ? asked : today;
  const [report, setReport] = useState<DayReport | null>(null);
  const [days, setDays] = useState<DaySummary[]>([]);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const refresh = () => setRefreshKey(key => key + 1);

  useEffect(() => {
    let stale = false;
    Promise.all([dayApi.report(day), dayApi.month(day)]).then(([one, all]) => {
      if (stale) return;
      if (!one.ok) return setError(one.error);
      setReport(one.data);
      if (all.ok) setDays(all.data);
      setError(all.ok ? "" : all.error);
    });
    return () => { stale = true; };
  }, [day, refreshKey]);

  const go = (next: string) => { if (next && next <= today) router.replace(`/admin/dashboard/closing/daily?day=${next}`, { scroll: false }); };
  // While another day loads, the old day's figures must not sit under the new date.
  const shown = report?.day === day ? report : null;
  const f = shown?.figures;
  const m = shown?.monthSoFar;

  return <>
    <div className="admin-page-head">
      <div className="cl-heading"><h1 className="admin-title is-small">Daily closing</h1><ClosingTabs current="daily" /></div>
      <div className="admin-head-actions cl-month">
        <button className="button button-outline" onClick={() => go(shiftDay(day, -1))} aria-label="Previous day">‹</button>
        <input className="cl-date" type="date" aria-label="Day" value={day} max={today} onChange={event => go(event.target.value)} />
        <button className="button button-outline" onClick={() => go(shiftDay(day, 1))} disabled={day >= today} aria-label="Next day">›</button>
      </div>
    </div>

    {error && <p className="form-status" role="alert">{error} <button className="cl-link" onClick={refresh}>Try again</button></p>}
    {!shown && !error && <p className="cl-muted" role="status">Loading…</p>}

    {shown && f && m && <>
      <div className="cl-kpis">
        <div className="cl-kpi"><span>Sales, {dayName(day)}</span><b>{rs(f.salesTotal)}</b><small>Shop {rs(f.salesTotal - f.online.sales)} · Online {rs(f.online.sales)}</small></div>
        <div className="cl-kpi is-key"><span>Profit, {dayName(day)}</span><b>{rs(f.profit)}</b><small>Before rent, bills, pay, expenses and charity</small></div>
        <div className="cl-kpi"><span>Month so far: sales</span><b>{rs(m.salesTotal)}</b><small>Total Sales on the Excel</small></div>
        <div className="cl-kpi"><span>Month so far: profit</span><b>{rs(m.profit)}</b><small>Total Profit on the Excel</small></div>
      </div>
      <div className="cl-layout">
        <div className="cl-col"><DaySales report={shown} /></div>
        <div className="cl-col">
          <DayDrawer key={`${day}:${shown.drawer.opening}`} report={shown} onChanged={refresh} />
          <MonthDays days={days} current={day} onPick={go} />
        </div>
      </div>
    </>}
  </>;
}
