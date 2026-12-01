"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { money } from "@/lib/products";
import { waLink } from "@/lib/whatsapp";
import { StatusTag } from "../orders/StatusTag";
import { accountsApi, type AccountDetail } from "./accountsApi";

// One website account: details, saved addresses and their orders (each opens on the Orders page).
export function AccountDialog({ id, onClose }: { id: string; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [account, setAccount] = useState<AccountDetail | null>(null);
  const [error, setError] = useState("");

  useEffect(() => { dialog.current?.showModal(); }, []);
  useEffect(() => {
    let stale = false;
    accountsApi.account(id).then(reply => {
      if (stale) return;
      if (reply.ok) setAccount(reply.data); else setError(reply.error);
    });
    return () => { stale = true; };
  }, [id]);

  const whatsapp = account?.phone ? waLink(account.phone) : null;
  return <dialog ref={dialog} className="product-form" aria-labelledby="account-title" onClose={event => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="product-form-top">
      <h2 id="account-title">{account ? account.name || account.email : "Account"}</h2>
      <button type="button" className="cart-close" aria-label="Close" onClick={() => dialog.current?.close()}>×</button>
    </div>
    <div className="product-form-body">
      {!account && !error && <p className="admin-note">Loading…</p>}
      {account && <>
        <section className="product-form-group">
          <dl className="account-facts">
            <div><dt>Email</dt><dd><a href={`mailto:${account.email}`}>{account.email}</a>{!account.confirmed && <small> · not confirmed yet</small>}</dd></div>
            <div><dt>Mobile</dt><dd>{account.phone ? <>{account.phone}{whatsapp && <> · <a href={whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a></>}</> : "Not added"}</dd></div>
            <div><dt>Joined</dt><dd>{account.joined}</dd></div>
            <div><dt>Last log in</dt><dd>{account.lastLogin ?? "–"}</dd></div>
            <div><dt>Wishlist</dt><dd>{account.wishlist} item{account.wishlist === 1 ? "" : "s"}</dd></div>
          </dl>
          <p className="admin-note">Loyalty points are on the Shop and Online tabs, found by mobile number.</p>
        </section>

        <section className="product-form-group">
          <h3 className="admin-subtitle">Saved addresses</h3>
          {account.addresses.length === 0 ? <p className="admin-note">None yet.</p> : <ul className="account-facts-list">
            {account.addresses.map((entry, index) => <li key={index}><b>{entry.label || "Address"}{entry.isDefault && " · default"}</b><span>{entry.address}, {entry.city}</span></li>)}
          </ul>}
        </section>

        <section className="product-form-group">
          <h3 className="admin-subtitle">Orders ({account.orders.length})</h3>
          {account.orders.length === 0 ? <p className="admin-note">No orders from this account yet. Orders placed without logging in aren&apos;t linked to it.</p> : <ul className="account-facts-list">
            {account.orders.map(order => <li key={order.id} className="account-facts-order">
              <Link href={`/admin/dashboard/orders?open=${encodeURIComponent(order.number)}`}><b>{order.number}</b></Link>
              <span>{order.date} · {money(order.total)}</span>
              <StatusTag status={order.status} />
            </li>)}
          </ul>}
        </section>
      </>}
    </div>
    <div className="product-form-foot">
      <p className="form-status is-error" role="alert">{error}</p>
      <div><button type="button" className="button button-outline" onClick={() => dialog.current?.close()}>Close</button></div>
    </div>
  </dialog>;
}
