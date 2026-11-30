"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { money } from "@/lib/products";
import { useNotifications } from "../_data/Notifications";

const ago = (iso: string) => {
  const minutes = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  return hours < 24 ? `${hours} h ago` : new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
};

export const threadHref = (email: string) => `/admin/dashboard/messages?c=${encodeURIComponent(email)}`;
// Opens the Orders page with that order's window already open.
export const orderHref = (number: string) => `/admin/dashboard/orders?open=${encodeURIComponent(number)}`;

// The bell in the top bar: orders waiting to be confirmed and unread messages, the latest few of each,
// the chime for new orders, and a way to switch on desktop alerts.
export function NotificationBell() {
  const { unread, recent, newOrders, recentOrders, alerts, enableAlerts, sound, setSound } = useNotifications();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const total = unread + newOrders;

  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent | KeyboardEvent) => {
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !box.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", close); };
  }, [open]);

  return <div className="bell" ref={box}>
    <button className="bell-button" aria-label={total ? `Notifications, ${newOrders} new orders, ${unread} unread messages` : "Notifications"} aria-expanded={open} aria-haspopup="true" onClick={() => setOpen(!open)}>
      <svg className="admin-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 17V11a6 6 0 1 1 12 0v6l1.5 2h-15ZM10 21a2 2 0 0 0 4 0" /></svg>
      {total > 0 && <b className="bell-count keep-motion">{total > 9 ? "9+" : total}</b>}
    </button>
    {open && <div className="bell-panel keep-motion">
      <div className="bell-head"><strong>Notifications</strong>{total > 0 && <span>{[newOrders > 0 && `${newOrders} new ${newOrders === 1 ? "order" : "orders"}`, unread > 0 && `${unread} unread`].filter(Boolean).join(" · ")}</span>}</div>
      {total === 0 && <p className="bell-empty">You&apos;re all caught up.</p>}
      {recentOrders.length > 0 && <>
        <p className="bell-section">New orders</p>
        <ul>{recentOrders.map(order => <li key={order.id}><Link href={orderHref(order.number)} onClick={() => setOpen(false)}>
          <span className="bell-avatar is-order" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 8h14l-1 12H6L5 8ZM9 8V6a3 3 0 0 1 6 0v2" /></svg></span>
          <span className="bell-text"><strong>{order.number} · {money(order.total)}</strong><small>{order.customer_name}</small></span>
          <time dateTime={order.created_at}>{ago(order.created_at)}</time>
        </Link></li>)}</ul>
      </>}
      {recent.length > 0 && <>
        {recentOrders.length > 0 && <p className="bell-section">Messages</p>}
        <ul>{recent.map(item => <li key={item.id}><Link href={threadHref(item.email)} onClick={() => setOpen(false)}>
          <span className="bell-avatar" aria-hidden="true">{item.name.slice(0, 1).toUpperCase()}</span>
          <span className="bell-text"><strong>{item.name}</strong><small>{item.message}</small></span>
          <time dateTime={item.created_at}>{ago(item.created_at)}</time>
        </Link></li>)}</ul>
      </>}
      <div className="bell-links">
        <Link className="bell-all" href="/admin/dashboard/orders?status=placed" onClick={() => setOpen(false)}>New orders</Link>
        <Link className="bell-all" href="/admin/dashboard/messages" onClick={() => setOpen(false)}>All messages</Link>
      </div>
      <button className="bell-alerts" onClick={() => setSound(!sound)} aria-pressed={sound}>{sound ? "Sound for new orders: on" : "Sound for new orders: off"}</button>
      {alerts === "default" && <button className="bell-alerts" onClick={enableAlerts}>Turn on desktop alerts</button>}
      {alerts === "denied" && <p className="bell-empty">Desktop alerts are blocked in this browser.</p>}
    </div>}
  </div>;
}
