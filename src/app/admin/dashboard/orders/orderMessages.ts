import { LOYALTY, points } from "@/lib/loyalty";
import { paymentLabel } from "@/lib/orders";
import { BRAND, money } from "@/lib/products";
import type { StoreText } from "@/lib/site-content";
import type { AdminOrder } from "./useOrderList";

// Ready-made WhatsApp messages for an online order. Staff open one, check it, and press send in WhatsApp.
// Change the wording here.
export type OrderMessage = { id: string; label: string; text: (order: AdminOrder, site: string, store: StoreText) => string };

const firstName = (order: AdminOrder) => order.customer_name.trim().split(/\s+/)[0] || order.customer_name;

export const ORDER_MESSAGES: OrderMessage[] = [
  {
    id: "confirm",
    label: "Confirm order",
    text: (order, _site, store) => {
      const pickup = order.delivery_method === "pickup";
      return [
        `Hi ${firstName(order)}, thank you for your ${BRAND} order *${order.number}*.`,
        "",
        ...order.lines.map(line => `${line.quantity} × ${line.name}${line.variety ? ` (${line.variety})` : ""}: ${money(line.unitPrice * line.quantity)}`),
        pickup ? "Pickup from our store" : `Delivery: ${order.delivery_fee === 0 ? "Free" : money(order.delivery_fee)}`,
        ...(order.points_used > 0 ? [`Loyalty points: −${money(order.points_used * LOYALTY.pointValue)}`] : []),
        `*Total: ${money(order.total)}* (${paymentLabel(order.payment)})`,
        "",
        pickup ? `Collect from: ${store.address}` : `Deliver to: ${order.address}, ${order.city}`,
        "",
        order.payment === "transfer"
          ? "Please reply to confirm your order, and we'll send you our bank details here."
          : "Please reply to confirm your order, and we'll get it ready.",
      ].join("\n");
    },
  },
  {
    id: "on-the-way",
    label: "On its way / ready",
    text: (order, site, store) => order.delivery_method === "pickup"
      ? `Hi ${firstName(order)}, your ${BRAND} order *${order.number}* is ready to collect.\n\n${store.address}\n${store.hours}`
      : `Hi ${firstName(order)}, your ${BRAND} order *${order.number}* is on its way.\n\nTrack it here: ${site}/track`,
  },
  {
    id: "thanks",
    label: "Thank you",
    text: order => [
      `Hi ${firstName(order)}, thank you for shopping with ${BRAND}. We hope you enjoy your order *${order.number}*.`,
      ...(order.points_earned > 0 ? ["", `You earned ${points(order.points_earned)} in the ${LOYALTY.name}.`] : []),
    ].join("\n"),
  },
];
