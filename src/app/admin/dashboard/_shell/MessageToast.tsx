"use client";

import Link from "next/link";
import { money } from "@/lib/products";
import { useNotifications } from "../_data/Notifications";
import { orderHref, threadHref } from "./NotificationBell";

// Pops up when a message or an online order arrives while an admin page is open. Opens it in one tap.
// At the counter (newTab) the link opens in a new tab, so a sale being rung up isn't lost.
export function MessageToast({ newTab = false }: { newTab?: boolean }) {
  const { toast, dismissToast } = useNotifications();
  if (!toast) return null;
  const tab = newTab ? { target: "_blank", rel: "noopener" } : {};
  if (toast.kind === "order") {
    const order = toast.item;
    return <div className="msg-toast is-order keep-motion" role="status" key={order.id}>
      <span className="bell-avatar is-order" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 8h14l-1 12H6L5 8ZM9 8V6a3 3 0 0 1 6 0v2" /></svg></span>
      <span className="bell-text"><strong>New order {order.number}</strong><small>{money(order.total)} · {order.customer_name}</small></span>
      <Link href={orderHref(order.number)} onClick={dismissToast} {...tab}>Open</Link>
      <button type="button" aria-label="Dismiss" onClick={dismissToast}>×</button>
    </div>;
  }
  const message = toast.item;
  return <div className="msg-toast keep-motion" role="status" key={message.id}>
    <span className="bell-avatar" aria-hidden="true">{message.name.slice(0, 1).toUpperCase()}</span>
    <span className="bell-text"><strong>New message from {message.name}</strong><small>{message.message}</small></span>
    <Link href={threadHref(message.email)} onClick={dismissToast} {...tab}>Open</Link>
    <button type="button" aria-label="Dismiss" onClick={dismissToast}>×</button>
  </div>;
}
