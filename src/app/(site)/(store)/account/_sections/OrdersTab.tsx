"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { OrderDetails } from "@/components/flow/OrderDetails";
import { OrderSummary } from "@/components/flow/OrderSummary";
import { StatusTimeline } from "@/components/flow/StatusTimeline";
import { Loader } from "@/components/loader/Loader";
import { useStore } from "@/components/store/store-context";
import { getMyOrders } from "@/lib/account";
import { cartKey } from "@/lib/cart-store";
import { statusLabel, type Order } from "@/lib/orders";
import { money, PRODUCT_COLUMNS, type Product } from "@/lib/products";
import { publicClient } from "@/utils/supabase/public";

type State = { state: "loading" } | { state: "failed" } | { state: "ready"; orders: Order[] };

export const shortDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

// Orders placed while logged in to this account, newest first. Orders placed as a guest stay on Track order.
export function OrdersTab() {
  const [result, setResult] = useState<State>({ state: "loading" });
  const [open, setOpen] = useState<string | null>(null);
  const [again, setAgain] = useState<{ number: string; text: string } | null>(null);
  const { add, setQuantity, openCart } = useStore();

  useEffect(() => {
    let live = true;
    getMyOrders().then(orders => { if (live) setResult({ state: "ready", orders }); }).catch(() => { if (live) setResult({ state: "failed" }); });
    return () => { live = false; };
  }, []);

  // Puts the same items back in the cart at today's prices. Anything sold out or no longer sold is left out.
  async function buyAgain(order: Order) {
    setAgain({ number: order.number, text: "Adding…" });
    try {
      const ids = [...new Set(order.lines.map(line => line.productId))];
      const { data, error } = await publicClient().from("products").select(PRODUCT_COLUMNS).in("id", ids).eq("is_published", true);
      if (error) throw error;
      const products = new Map(((data ?? []) as unknown as Product[]).map(product => [product.id, product]));
      let added = 0;
      for (const line of order.lines) {
        const product = products.get(line.productId);
        const variety = line.variety ? product?.variants.find(option => option.name === line.variety) ?? null : null;
        if (!product || (line.variety && !variety)) continue;
        if (add(product, variety) !== "added") continue;
        setQuantity(cartKey(product.id, variety), line.quantity);
        added++;
      }
      const left = order.lines.length - added;
      setAgain({ number: order.number, text: added === 0 ? "None of these items are available right now." : left > 0 ? `Added. ${left} item${left === 1 ? " is" : "s are"} not available right now.` : "Added to your cart." });
      if (added > 0) openCart();
    } catch {
      setAgain({ number: order.number, text: "We couldn't add these items. Please try again." });
    }
  }

  if (result.state === "loading") return <Loader label="Loading your orders" />;
  if (result.state === "failed") return <p className="flow-error" role="alert">We couldn&apos;t load your orders. Please refresh the page.</p>;
  if (result.orders.length === 0) return <div className="flow-empty panel-light">
    <h2>No orders yet.</h2>
    <p>Orders you place while logged in show up here, with their progress. Orders placed without logging in can be found on Track order.</p>
    <div className="account-empty-links"><Link className="button button-primary" href="/devices">Start shopping</Link><Link className="text-link" href="/track">Track order</Link></div>
  </div>;

  return <ul className="account-orders">
    {result.orders.map(order => {
      const expanded = open === order.number;
      const count = order.lines.reduce((sum, line) => sum + line.quantity, 0);
      return <li key={order.number} className="panel-light account-order">
        <div className="account-order-row">
          <div className="account-order-main">
            <b>{order.number}</b>
            <span>{shortDate(order.createdAt)} · {count} item{count === 1 ? "" : "s"} · {money(order.total)}</span>
          </div>
          <span className={`account-status is-${order.status}`}>{statusLabel(order.status, order.delivery.method)}</span>
          <div className="account-order-actions">
            <button type="button" className="button button-add" onClick={() => buyAgain(order)}>Buy again</button>
            <button type="button" className="button button-outline account-toggle" aria-expanded={expanded} onClick={() => setOpen(expanded ? null : order.number)}>{expanded ? "Hide" : "Details"}</button>
          </div>
        </div>
        {again?.number === order.number && <p className="form-status is-success" role="status">{again.text}</p>}
        {expanded && <div className="order-layout account-order-detail">
          <div className="order-main">
            <StatusTimeline order={order} />
            <div className="panel-light checkout-card account-subcard">
              <h2>Delivery details</h2>
              <OrderDetails order={order} />
            </div>
          </div>
          <OrderSummary order={order} />
        </div>}
      </li>;
    })}
  </ul>;
}
