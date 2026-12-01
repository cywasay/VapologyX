"use client";

import { useCallback, useEffect, useState } from "react";
import { LOYALTY, points, type LoyaltyChannel } from "@/lib/loyalty";
import { money } from "@/lib/products";
import { EmptyState } from "../../_shared/EmptyState";
import { Icon } from "../../_shared/Icon";
import { ADMIN_PAGE_SIZE, Pager } from "../../_shared/Pager";
import { Pills } from "../../_shared/Pills";
import { TableSkeleton } from "../../_shared/TableSkeleton";
import { AccountsList } from "./AccountsList";
import { accountsApi } from "./accountsApi";
import { CustomerDialog } from "./CustomerDialog";
import { loyaltyApi, type MemberList, type MemberRow } from "./loyaltyApi";

type Tab = LoyaltyChannel | "accounts";
const TABS: { value: Tab; label: string }[] = [{ value: "shop", label: "Shop" }, { value: "online", label: "Online" }, { value: "accounts", label: "Website accounts" }];

// Loyalty Club members, kept apart by where they shop: the counter (Shop) or the website (Online).
// The same person can be in both tabs with two separate balances. Website accounts (people who registered online) have their own tab.
export function CustomersView() {
  const [tab, setTab] = useState<Tab>("shop");
  const channel: LoyaltyChannel = tab === "accounts" ? "shop" : tab;
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [list, setList] = useState<MemberList | null>(null);
  const [counts, setCounts] = useState<Record<Tab, number | string>>({ shop: "…", online: "…", accounts: "…" });
  const setAccountsTotal = useCallback((total: number) => setCounts(current => ({ ...current, accounts: total })), []);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState<MemberRow | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => { setQuery(search.trim()); setPage(0); }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (tab === "accounts") return;
    let stale = false;
    loyaltyApi.list(channel, query, page * ADMIN_PAGE_SIZE, ADMIN_PAGE_SIZE).then(reply => {
      if (stale) return;
      setFailed(!reply.ok);
      if (reply.ok) setList(reply.data);
    });
    return () => { stale = true; };
  }, [tab, channel, query, page, refreshKey]);

  useEffect(() => {
    let stale = false;
    Promise.all([loyaltyApi.list("shop", "", 0, 1), loyaltyApi.list("online", "", 0, 1), accountsApi.list("", 0, 1)]).then(([shop, online, accounts]) => {
      if (!stale) setCounts({ shop: shop.ok ? shop.data.total : "–", online: online.ok ? online.data.total : "–", accounts: accounts.ok ? accounts.data.total : "–" });
    });
    return () => { stale = true; };
  }, [refreshKey]);

  return <>
    <div className="admin-page-head">
      <h1 className="admin-title is-small">Customers</h1>
      {tab === "accounts" ? <p className="admin-note">Everyone who registered on the website. Their orders, saved addresses and wishlist count are here; they change their own details in My account.</p> : <p className="admin-note">{LOYALTY.name}: 1 point per Rs {LOYALTY.spendPerPoint} on full-price items, 1 point = Rs {LOYALTY.pointValue}, usable from {LOYALTY.minToUse.toLocaleString("en-US")} points, up to 20% of a bill, valid {LOYALTY.months} months.</p>}
    </div>
    <Pills label="Shop, online or website accounts" options={TABS} value={tab} onChange={next => { setTab(next as Tab); setPage(0); setList(null); }} count={option => counts[option as Tab]} />
    <label className="admin-search">
      <Icon name="search" />
      <span className="sr-only">{tab === "accounts" ? "Search accounts by email, name or mobile" : "Search customers by mobile or name"}</span>
      <input type="search" placeholder={tab === "accounts" ? "Search by email, name or mobile" : "Search by mobile or name"} value={search} onChange={event => setSearch(event.target.value)} />
    </label>
    {tab === "accounts" ? <AccountsList query={query} onTotal={setAccountsTotal} /> : <>
    {list && list.total > 0 && <p className="admin-notice" role="status">{channel === "shop" ? "Shop" : "Online"} customers hold {points(list.pointsOut)} in total (worth {money(list.pointsOut * LOYALTY.pointValue)}).</p>}
    {failed && <p className="form-status is-error" role="alert">We couldn&apos;t load the customers. Please refresh the page.</p>}
    {!failed && !list && <TableSkeleton label="Loading customers" headers={["Customer", "Balance", "Expiring soon", "Earned", "Used", "Last activity", ""]} />}
    {list && list.items.length === 0 && <EmptyState icon="customers" title={query ? "No customers match your search" : `No ${channel} members yet`}>
      {query ? "Try a mobile number or a name." : channel === "shop" ? "Customers join when staff enter their mobile number at the counter." : "Online customers join when their first order is delivered."}
    </EmptyState>}
    {list && list.items.length > 0 && <>
      <div className="admin-table is-cards">
        <table>
          <thead><tr><th>Customer</th><th>Balance</th><th>Expiring soon</th><th>Earned</th><th>Used</th><th>Last activity</th><th><span className="sr-only">Actions</span></th></tr></thead>
          <tbody>{list.items.map(row => <tr key={row.id}>
            <td data-label="Customer" data-wide><div className="admin-order-customer"><span>{row.name || "No name"}</span><small>{row.phone}</small></div></td>
            <td data-label="Balance"><strong>{points(row.balance)}</strong></td>
            <td data-label="Expiring soon">{row.expiring > 0 ? <span className="loyalty-expiring">{points(row.expiring)}</span> : "–"}</td>
            <td data-label="Earned">{row.earned.toLocaleString("en-US")}</td>
            <td data-label="Used">{row.used.toLocaleString("en-US")}</td>
            <td data-label="Last activity">{row.last}</td>
            <td data-wide><div className="admin-row-actions"><button className="admin-row-link" onClick={() => setOpen(row)} aria-label={`Open ${row.phone}`} title="Open"><Icon name="arrow" /></button></div></td>
          </tr>)}</tbody>
        </table>
      </div>
      <Pager page={page} pageSize={ADMIN_PAGE_SIZE} shown={list.items.length} total={list.total} onPage={setPage} />
    </>}
    </>}
    {open && <CustomerDialog id={open.id} channel={channel} onClose={() => setOpen(null)} onChanged={() => setRefreshKey(key => key + 1)} />}
  </>;
}
