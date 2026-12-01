"use client";

import { useEffect, useState } from "react";
import { money } from "@/lib/products";
import { EmptyState } from "../../_shared/EmptyState";
import { Icon } from "../../_shared/Icon";
import { ADMIN_PAGE_SIZE, Pager } from "../../_shared/Pager";
import { TableSkeleton } from "../../_shared/TableSkeleton";
import { AccountDialog } from "./AccountDialog";
import { accountsApi, type AccountList } from "./accountsApi";

// People who registered on the website, newest first. Read only.
export function AccountsList({ query, onTotal }: { query: string; onTotal: (total: number) => void }) {
  const [page, setPage] = useState(0);
  const [shownQuery, setShownQuery] = useState(query);
  const [list, setList] = useState<AccountList | null>(null);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState<string | null>(null);

  // A new search starts again from the first page.
  if (shownQuery !== query) { setShownQuery(query); setPage(0); }

  useEffect(() => {
    let stale = false;
    accountsApi.list(query, page * ADMIN_PAGE_SIZE, ADMIN_PAGE_SIZE).then(reply => {
      if (stale) return;
      setFailed(!reply.ok);
      if (reply.ok) { setList(reply.data); if (!query) onTotal(reply.data.total); }
    });
    return () => { stale = true; };
  }, [query, page, onTotal]);

  if (failed) return <p className="form-status is-error" role="alert">We couldn&apos;t load the accounts. Please refresh the page.</p>;
  if (!list) return <TableSkeleton label="Loading accounts" headers={["Customer", "Mobile", "Joined", "Orders", "Delivered total", "Last order", ""]} />;
  if (list.items.length === 0) return <EmptyState icon="customers" title={query ? "No accounts match your search" : "No accounts yet"}>
    {query ? "Try an email, a name or a mobile number." : "Customers appear here when they register on the website (Log in → Register)."}
  </EmptyState>;

  return <>
    <div className="admin-table is-cards">
      <table>
        <thead><tr><th>Customer</th><th>Mobile</th><th>Joined</th><th>Orders</th><th>Delivered total</th><th>Last order</th><th><span className="sr-only">Actions</span></th></tr></thead>
        <tbody>{list.items.map(row => <tr key={row.id}>
          <td data-label="Customer" data-wide><div className="admin-order-customer"><span>{row.name || "No name"}</span><small>{row.email}{!row.confirmed && " · email not confirmed"}</small></div></td>
          <td data-label="Mobile">{row.phone || "–"}</td>
          <td data-label="Joined">{row.joined}</td>
          <td data-label="Orders">{row.orders}</td>
          <td data-label="Delivered total">{row.spent ? money(row.spent) : "–"}</td>
          <td data-label="Last order">{row.lastOrder ?? "–"}</td>
          <td data-wide><div className="admin-row-actions"><button className="admin-row-link" onClick={() => setOpen(row.id)} aria-label={`Open ${row.email}`} title="Open"><Icon name="arrow" /></button></div></td>
        </tr>)}</tbody>
      </table>
    </div>
    <Pager page={page} pageSize={ADMIN_PAGE_SIZE} shown={list.items.length} total={list.total} onPage={setPage} />
    {open && <AccountDialog id={open} onClose={() => setOpen(null)} />}
  </>;
}
