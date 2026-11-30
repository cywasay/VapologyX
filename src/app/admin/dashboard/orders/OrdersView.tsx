"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { EmptyState } from "../../_shared/EmptyState";
import { Icon } from "../../_shared/Icon";
import { Pager } from "../../_shared/Pager";
import { Pills } from "../../_shared/Pills";
import { TableSkeleton } from "../../_shared/TableSkeleton";
import { useNotifications } from "../_data/Notifications";
import { useOrderStats } from "../_data/useOrderStats";
import { OrderDialog } from "./OrderDialog";
import { orderOptions, orderStatuses, statusName } from "./orderStatuses";
import { OrdersTable } from "./OrdersTable";
import { ORDERS_PAGE_SIZE, useOrderList, type AdminOrder } from "./useOrderList";

export function OrdersView() {
  const params = useSearchParams();
  const asked = params.get("status");
  // ?open=ORDER-NUMBER (from the bell or a new-order toast) opens that order straight away.
  const wanted = params.get("open");
  const status = orderStatuses.find(item => item === asked) ?? "all";
  const [open, setOpen] = useState<AdminOrder | null>(null);
  const [notice, setNotice] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const { count, refresh } = useOrderStats();
  const { orderArrivals, refresh: refreshAlerts } = useNotifications();
  // A new order arriving reloads the list and the counts. Both numbers only go up, so their sum changes whenever either does.
  const list = useOrderList(status, refreshKey + orderArrivals);
  useEffect(() => { if (orderArrivals) refresh(); }, [orderArrivals, refresh]);

  useEffect(() => {
    if (!wanted) return;
    let stale = false;
    Promise.resolve(createClient().from("orders").select("*").eq("number", wanted).maybeSingle()).then(({ data }) => {
      if (!stale && data) setOpen(data as AdminOrder);
    });
    return () => { stale = true; };
  }, [wanted]);

  // Closing the order window drops ?open from the address, so a reload doesn't open it again.
  function close() {
    setOpen(null);
    if (wanted) {
      const next = new URLSearchParams(params.toString());
      next.delete("open");
      window.history.replaceState(null, "", next.size ? `?${next}` : window.location.pathname);
    }
  }
  const { results } = list;

  function changed(message: string) {
    close();
    refreshAlerts();
    setNotice(message);
    setRefreshKey(key => key + 1);
    refresh();
  }

  const label = status === "all" ? "" : `${statusName[status as keyof typeof statusName].toLowerCase()} `;
  return <>
    <h1 className="admin-title is-small">Orders</h1>
    <Pills label="Filter orders" options={orderOptions} value={status} onChange={next => { window.history.replaceState(null, "", next === "all" ? window.location.pathname : `?status=${next}`); list.setPage(0); }} count={option => count(option)} />
    <label className="admin-search">
      <Icon name="search" />
      <span className="sr-only">Search orders by number, name or mobile</span>
      <input type="search" placeholder="Search by order number, name or mobile" value={list.search} onChange={event => list.setSearch(event.target.value)} />
    </label>
    {notice && <p className="admin-notice" role="status">{notice}</p>}
    {list.failed && <p className="form-status is-error" role="alert">We couldn&apos;t load your orders. Please refresh the page.</p>}
    {!list.failed && !results && <TableSkeleton label="Loading orders" headers={["Order", "Customer", "Items", "Total", "Status", "Placed", ""]} />}
    {results && results.items.length === 0 && <EmptyState icon="orders" title={list.query ? "No orders match your search" : `No ${label}orders yet`}>{list.query ? "Try an order number, a name or a mobile number." : "Orders placed in the shop will appear here."}</EmptyState>}
    {results && results.items.length > 0 && <>
      <OrdersTable items={results.items} onOpen={order => { setNotice(""); setOpen(order); }} />
      <Pager page={list.page} pageSize={ORDERS_PAGE_SIZE} shown={results.items.length} total={results.total} onPage={list.setPage} />
    </>}
    {open && <OrderDialog key={open.id} order={open} onClose={close} onChanged={changed} />}
  </>;
}
