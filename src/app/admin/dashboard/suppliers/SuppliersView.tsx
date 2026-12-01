"use client";

import { useEffect, useState } from "react";
import { waLink } from "@/lib/whatsapp";
import { EmptyState } from "../../_shared/EmptyState";
import { Icon } from "../../_shared/Icon";
import { TableSkeleton } from "../../_shared/TableSkeleton";
import { SupplierDialog } from "./SupplierDialog";
import { suppliersApi, type Supplier, type SupplierRow } from "./suppliersApi";

const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

// Who the shop buys stock from. Pick one in Counter → Restock → Add stock and the delivery is counted here.
export function SuppliersView() {
  const [rows, setRows] = useState<SupplierRow[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Supplier | null | "new">(null);
  const [notice, setNotice] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let stale = false;
    suppliersApi.list().then(reply => {
      if (stale) return;
      setFailed(!reply.ok);
      if (reply.ok) setRows(reply.data);
    });
    return () => { stale = true; };
  }, [refreshKey]);

  const needle = search.trim().toLowerCase();
  const shown = rows?.filter(row => !needle || `${row.name} ${row.phone} ${row.notes}`.toLowerCase().includes(needle)) ?? [];

  return <>
    <div className="admin-page-head">
      <h1 className="admin-title is-small">Suppliers</h1>
      <div className="admin-head-actions">
        <button className="button button-black" onClick={() => { setNotice(""); setEditing("new"); }}><Icon name="plus" />Add supplier</button>
      </div>
    </div>
    <p className="admin-note">Pick a supplier when you add stock at the counter (Restock → Add stock). Their deliveries are counted here.</p>
    {rows && rows.length > 0 && <label className="admin-search">
      <Icon name="search" />
      <span className="sr-only">Search suppliers</span>
      <input type="search" placeholder="Search by name, phone or notes" value={search} onChange={event => setSearch(event.target.value)} />
    </label>}
    {notice && <p className="admin-notice" role="status">{notice}</p>}
    {failed && <p className="form-status is-error" role="alert">We couldn&apos;t load the suppliers. Please refresh the page.</p>}
    {!failed && !rows && <TableSkeleton label="Loading suppliers" rows={4} headers={["Supplier", "Phone", "Deliveries", "Units", "Last delivery", ""]} />}
    {rows && shown.length === 0 && <EmptyState icon="supplier" title={needle ? "No suppliers match your search" : "No suppliers yet"}>
      {needle ? "Try a different name or number." : "Add the people and companies you buy stock from."}
    </EmptyState>}
    {shown.length > 0 && <div className="admin-table is-cards">
      <table>
        <thead><tr><th>Supplier</th><th>Phone</th><th>Deliveries</th><th>Units</th><th>Last delivery</th><th><span className="sr-only">Actions</span></th></tr></thead>
        <tbody>{shown.map(row => {
          const whatsapp = row.phone ? waLink(row.phone) : null;
          return <tr key={row.id}>
            <td data-label="Supplier" data-wide><div className="admin-order-customer"><span>{row.name}</span>{row.notes && <small className="supplier-notes">{row.notes}</small>}</div></td>
            <td data-label="Phone">{row.phone ? <span className="supplier-phone">
              <a href={`tel:${row.phone.replace(/[^0-9+]/g, "")}`}>{row.phone}</a>
              {whatsapp && <a href={whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
            </span> : "–"}</td>
            <td data-label="Deliveries">{row.deliveries.toLocaleString("en-US")}</td>
            <td data-label="Units">{row.units.toLocaleString("en-US")}</td>
            <td data-label="Last delivery">{row.last ? day(row.last) : "–"}</td>
            <td data-wide><div className="admin-row-actions">
              <button className="admin-row-link" onClick={() => { setNotice(""); setEditing(row); }} aria-label={`Edit ${row.name}`} title="Edit"><Icon name="edit" /></button>
            </div></td>
          </tr>;
        })}</tbody>
      </table>
    </div>}
    {editing && <SupplierDialog supplier={editing === "new" ? null : editing} onClose={() => setEditing(null)} onSaved={text => { setNotice(text); setRefreshKey(key => key + 1); }} />}
  </>;
}
