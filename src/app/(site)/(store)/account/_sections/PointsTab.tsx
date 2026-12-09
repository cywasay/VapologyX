"use client";

import { useEffect, useState } from "react";
import { Loader } from "@/components/loader/Loader";
import { getMyPoints, type Points } from "@/lib/account";
import { LOYALTY, points } from "@/lib/loyalty";
import { money } from "@/lib/products";
import { shortDate } from "./OrdersTab";

const KIND = { earn: "Earned", redeem: "Used", adjust: "Changed", reverse: "Returned" };

// Loyalty Club points, found by the mobile in My details. Shop and online points are kept apart, as at the counter.
export function PointsTab({ onDetails }: { onDetails: () => void }) {
  const [result, setResult] = useState<Points | null | "loading" | "failed">("loading");

  useEffect(() => {
    let live = true;
    getMyPoints().then(found => { if (live) setResult(found); }).catch(() => { if (live) setResult("failed"); });
    return () => { live = false; };
  }, []);

  const rules = <ul className="account-rules">
    <li>1 point for every {money(LOYALTY.spendPerPoint)} spent on full-price items.</li>
    <li>1 point = {money(LOYALTY.pointValue)} off. Use them once you have {points(LOYALTY.minToUse)}, for up to {Math.round(LOYALTY.maxShare * 100)}% of a bill.</li>
    <li>Points last {LOYALTY.months} months. Shop points are used in the shop, online points on online orders.</li>
  </ul>;

  if (result === "loading") return <Loader label="Loading your points" />;
  if (result === "failed" || result === null) return <p className="flow-error" role="alert">We couldn&apos;t load your points. Please refresh the page.</p>;

  if (result.state !== "member") {
    const text = result.state === "no_phone" ? "Add your mobile number in My details to see your points."
      : result.state === "no_order" ? `Your points will show here once we've confirmed an order from this account with ${result.phone}. We call that number to confirm, which keeps anyone else from seeing your points.`
      : `${result.phone} has no points yet. Points are added when a shop sale or an online order is complete.`;
    return <div className="panel-light checkout-card account-points-empty">
      <h2>{LOYALTY.name}</h2>
      <p>{text}</p>
      {result.state === "no_phone" && <button type="button" className="button button-primary" onClick={onDetails}>Add my mobile</button>}
      {rules}
    </div>;
  }

  return <div className="account-points">
    <div className="account-balances">
      <div className="panel-light account-balance"><span>In the shop</span><b>{points(result.shop)}</b></div>
      <div className="panel-light account-balance"><span>Online</span><b>{points(result.online)}</b></div>
    </div>
    <div className="panel-light checkout-card">
      <h2>Recent points</h2>
      {result.history.length === 0 ? <p className="account-muted">Nothing yet.</p> : <ul className="account-history">
        {result.history.map((entry, index) => <li key={`${entry.date}-${index}`}>
          <span>{shortDate(entry.date)} · {entry.channel === "shop" ? "Shop" : "Online"} · {KIND[entry.kind]}</span>
          <small>{entry.note}</small>
          <b className={entry.points < 0 ? "is-minus" : ""}>{entry.points > 0 ? "+" : "−"}{Math.abs(entry.points).toLocaleString("en-US")}</b>
        </li>)}
      </ul>}
    </div>
    <div className="panel-light checkout-card"><h2>How it works</h2>{rules}</div>
  </div>;
}
