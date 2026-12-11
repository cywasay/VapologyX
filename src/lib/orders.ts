import { createClient } from "@/utils/supabase/client";
import { publicClient } from "@/utils/supabase/public";
import type { Category } from "./products";

// Delivery rules come from the store_settings table (admin → Settings → Delivery). place_order reads the same row.
// The defaults are only used if that row can't be read.
export type DeliveryRules = { fee: number; freeFrom: number };
export const DEFAULT_DELIVERY: DeliveryRules = { fee: 250, freeFrom: 10000 };

export const DELIVERY_METHODS = [
  { id: "delivery", label: "Home delivery" },
  { id: "pickup", label: "Store pickup" },
] as const;

// Online orders are paid by bank transfer only. "cod" is kept so older cash orders still show their label.
const PAYMENT_LABELS = { cod: "Cash on delivery", transfer: "Bank transfer" } as const;
export type PaymentId = keyof typeof PAYMENT_LABELS;
export const PAYMENT_METHODS: { id: PaymentId; label: string }[] = [{ id: "transfer", label: PAYMENT_LABELS.transfer }];

export const CITIES = ["Karachi", "Lahore", "Islamabad", "Rawalpindi", "Faisalabad", "Multan", "Peshawar", "Quetta", "Hyderabad", "Sialkot", "Gujranwala"];

export type DeliveryMethod = (typeof DELIVERY_METHODS)[number]["id"];
export type OrderStatus = "placed" | "confirmed" | "shipped" | "delivered" | "cancelled";

// The steps an order moves through, in order. "cancelled" can happen at any point.
export const ORDER_STEPS: OrderStatus[] = ["placed", "confirmed", "shipped", "delivered"];

const STATUS_TEXT: Record<OrderStatus, { label: string; pickupLabel?: string; note: string; pickupNote?: string }> = {
  placed: { label: "Order received", note: "We've got your order and will message you to confirm it." },
  confirmed: { label: "Confirmed", note: "Your order is confirmed and being packed." },
  shipped: { label: "On its way", pickupLabel: "Ready to collect", note: "Your order is on its way to you.", pickupNote: "Your order is packed and waiting for you at the store." },
  delivered: { label: "Delivered", pickupLabel: "Collected", note: "Your order has arrived. Enjoy!", pickupNote: "You've collected your order. Enjoy!" },
  cancelled: { label: "Cancelled", note: "This order was cancelled. Contact the store if you have any questions." },
};

export const statusLabel = (status: OrderStatus, method: DeliveryMethod) => (method === "pickup" && STATUS_TEXT[status].pickupLabel) || STATUS_TEXT[status].label;
export const statusNote = (status: OrderStatus, method: DeliveryMethod) => (method === "pickup" && STATUS_TEXT[status].pickupNote) || STATUS_TEXT[status].note;

export const paymentLabel = (id: PaymentId) => PAYMENT_LABELS[id] ?? id;
export const paymentNote = (id: PaymentId, method: DeliveryMethod) => id === "cod"
  ? (method === "pickup" ? "Pay in cash when you collect your order." : "Pay the rider in cash when your order arrives.")
  : "We message you the account details to confirm your order.";

export type OrderLine = {
  productId: string;
  slug: string;
  name: string;
  variety: string | null;
  unitPrice: number;
  quantity: number;
  category: Category;
  type: string;
  color: string;
  image_url: string | null;
};

export type Order = {
  number: string;
  createdAt: string;
  status: OrderStatus;
  customer: { name: string; phone: string; email: string };
  delivery: { method: DeliveryMethod; address: string; city: string; notes: string };
  payment: PaymentId;
  lines: OrderLine[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  // Loyalty Club: points taken off this order, points it earned (once delivered), and the online balance (order tracking only).
  pointsUsed?: number;
  pointsEarned?: number;
  pointsBalance?: number;
};

export type OrderDraft = Pick<Order, "customer" | "delivery" | "payment" | "lines">;

export function orderTotals(subtotal: number, method: DeliveryMethod, rules: DeliveryRules) {
  const deliveryFee = method === "delivery" && subtotal > 0 && subtotal < rules.freeFrom ? rules.fee : 0;
  return { subtotal, deliveryFee, total: subtotal + deliveryFee };
}

// Pakistani mobile numbers: 0300 1234567, +92 300 1234567 and 923001234567 all give 03001234567.
export function normalizePhone(input: string): string | null {
  const match = /^(?:\+92|0092|92|0)?(3\d{9})$/.exec(input.replace(/[\s\-().]/g, ""));
  return match ? `0${match[1]}` : null;
}


// Orders placed in this browser are also kept here, so the confirmation page can show one without asking for a mobile number.
const ORDERS_KEY = "vx-orders-v1";
const KEEP_ORDERS = 25;

function readOrders(): Order[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(ORDERS_KEY) ?? "null");
    const stored = (parsed as { orders?: unknown } | null)?.orders;
    return Array.isArray(stored) ? stored.filter((entry): entry is Order => Boolean(entry && typeof entry.number === "string" && Array.isArray(entry.lines) && entry.customer && entry.delivery)) : [];
  } catch {
    return [];
  }
}

function remember(order: Order) {
  try {
    localStorage.setItem(ORDERS_KEY, JSON.stringify({ v: 1, orders: [order, ...readOrders().filter(entry => entry.number !== order.number)].slice(0, KEEP_ORDERS) }));
  } catch {}
}

// True when an order failed because something in the cart sold out or was taken off the shop in the meantime.
export const isStockProblem = (error: unknown) => /out_of_stock|unavailable/.test(String((error as { message?: unknown } | null)?.message ?? ""));

// True when the database refused the order because this phone or connection has placed too many in a short time.
export const isTooManyOrders = (error: unknown) => /too_many_orders/.test(String((error as { message?: unknown } | null)?.message ?? ""));

// Sends the order to the database. The server works out the prices, delivery fee and stock itself; only what was bought is sent.
// It goes with the browser login, so an order placed while logged in shows up in that customer's account.
export async function placeOrder(draft: OrderDraft): Promise<Order> {
  const { data, error } = await createClient().rpc("place_order", {
    draft: {
      customer: draft.customer,
      delivery: draft.delivery,
      payment: draft.payment,
      lines: draft.lines.map(line => ({ productId: line.productId, variety: line.variety, quantity: line.quantity })),
    },
  });
  if (error) throw error;
  const order = data as Order;
  remember(order);
  return order;
}

// With a mobile number the order is looked up in the database, and only returned when both match.
// Without one, only orders placed in this browser can be found.
export async function findOrder(number: string, phone?: string): Promise<Order | null> {
  const wanted = number.trim().toUpperCase();
  if (phone === undefined) return readOrders().find(entry => entry.number === wanted) ?? null;
  const { data, error } = await publicClient().rpc("find_order", { p_number: wanted, p_phone: phone });
  if (error) throw error;
  return (data as Order | null) ?? null;
}
