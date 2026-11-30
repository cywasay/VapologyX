"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { money } from "@/lib/products";
import { createClient } from "@/utils/supabase/client";
import { chime, unlockChime } from "../../_shared/chime";

export type Incoming = { id: string; name: string; email: string; message: string; created_at: string };
// An online order still waiting to be confirmed ("placed").
export type NewOrder = { id: string; number: string; customer_name: string; total: number; created_at: string };
export type Toast = { kind: "message"; item: Incoming } | { kind: "order"; item: NewOrder };
type State = {
  unread: number;
  // Goes up by one for every message that arrives, so a page showing messages knows to reload.
  arrivals: number;
  recent: Incoming[];
  // Orders waiting to be confirmed: how many, the latest few, and a counter that goes up when one arrives.
  newOrders: number;
  recentOrders: NewOrder[];
  orderArrivals: number;
  toast: Toast | null;
  dismissToast: () => void;
  // Called by the Messages and Orders pages when they change things, so the bell and the counts stay right.
  refresh: () => void;
  // The conversation the Messages page has open right now. A new message in it doesn't need a toast.
  watching: (email: string | null) => void;
  alerts: "unsupported" | "default" | "granted" | "denied";
  enableAlerts: () => void;
  // The chime for new orders, on or off. Remembered on this device.
  sound: boolean;
  setSound: (on: boolean) => void;
};

const Context = createContext<State | null>(null);

// How often the panel checks by itself, in case the live connection was cut.
// A phone drops that connection whenever the screen locks or the tab goes to the background.
const CHECK_EVERY = 20_000;
const SOUND_KEY = "vx-order-sound";

// A desktop alert, only when the admin allowed them and the tab is in the background.
function desktopAlert(title: string, body: string, tag: string) {
  if (typeof Notification !== "undefined" && Notification.permission === "granted" && document.hidden) {
    try { new Notification(title, { body, tag }); } catch { /* some browsers only allow this from a service worker */ }
  }
}

// Listens for new Contact messages and new online orders while an admin page (dashboard or counter) is open: keeps the
// bell's counts and lists, shows a toast, chimes for orders, and (when allowed) shows a desktop alert for a background tab.
// Nothing runs when no admin tab is open.
export function NotificationsProvider({ children }: { children: ReactNode }) {
  const [unread, setUnread] = useState(0);
  const [arrivals, setArrivals] = useState(0);
  const [recent, setRecent] = useState<Incoming[]>([]);
  const [newOrders, setNewOrders] = useState(0);
  const [recentOrders, setRecentOrders] = useState<NewOrder[]>([]);
  const [orderArrivals, setOrderArrivals] = useState(0);
  const [toast, setToast] = useState<Toast | null>(null);
  const [alerts, setAlerts] = useState<State["alerts"]>("unsupported");
  const [sound, setSoundState] = useState(true);
  const soundOn = useRef(true);
  const open = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // What was already announced. null until the first check, so what was waiting before the page opened doesn't pop up.
  const seen = useRef<Set<string> | null>(null);
  const seenOrders = useRef<Set<string> | null>(null);

  const show = useCallback((next: Toast, seconds: number) => {
    setToast(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), seconds * 1000);
  }, []);


  // Tells the admin about one new message: a toast, a desktop alert, and a nudge for pages showing messages.
  // Each message is announced once, whether the live connection or the regular check hears about it first.
  const announce = useCallback((message: Incoming) => {
    seen.current ??= new Set();
    if (seen.current.has(message.id)) return;
    seen.current.add(message.id);
    setArrivals(count => count + 1);
    if (open.current === message.email) return;
    show({ kind: "message", item: message }, 9);
    desktopAlert(`New message from ${message.name}`, message.message.slice(0, 120), message.id);
  }, [show]);

  // Same for a new order, plus the chime. An order toast stays longer, because an order matters more than a message.
  const announceOrder = useCallback((order: NewOrder) => {
    seenOrders.current ??= new Set();
    if (seenOrders.current.has(order.id)) return;
    seenOrders.current.add(order.id);
    setOrderArrivals(count => count + 1);
    show({ kind: "order", item: order }, 20);
    if (soundOn.current) chime();
    desktopAlert(`New order ${order.number}`, `${order.customer_name} · ${money(order.total)}`, order.id);
  }, [show]);

  const refreshMessages = useCallback(() => {
    const supabase = createClient();
    Promise.resolve(supabase.from("contact_messages").select("id", { count: "exact", head: true }).is("read_at", null)).then(({ count, error }) => { if (!error && count !== null) setUnread(count); });
    Promise.resolve(supabase.from("contact_messages").select("id,name,email,message,created_at").is("read_at", null).order("created_at", { ascending: false }).limit(6)).then(({ data, error }) => {
      if (error || !data) return;
      const rows = data as Incoming[];
      setRecent(rows);
      if (seen.current === null) { seen.current = new Set(rows.map(row => row.id)); return; }
      // Anything unread that was never announced arrived while the live connection was down. Oldest first, so the newest ends up in the toast.
      for (const row of [...rows].reverse()) announce(row);
    });
  }, [announce]);

  const refreshOrders = useCallback(() => {
    Promise.resolve(createClient().from("orders").select("id,number,customer_name,total,created_at", { count: "exact" }).eq("status", "placed").order("created_at", { ascending: false }).limit(6)).then(({ data, count, error }) => {
      if (error || !data) return;
      const rows = data as NewOrder[];
      setRecentOrders(rows);
      if (count !== null) setNewOrders(count);
      if (seenOrders.current === null) { seenOrders.current = new Set(rows.map(row => row.id)); return; }
      for (const row of [...rows].reverse()) announceOrder(row);
    });
  }, [announceOrder]);

  const refresh = useCallback(() => { refreshMessages(); refreshOrders(); }, [refreshMessages, refreshOrders]);

  useEffect(() => {
    refresh();
    const setup = setTimeout(() => {
      if (typeof Notification !== "undefined") setAlerts(Notification.permission);
      try { const saved = localStorage.getItem(SOUND_KEY) !== "0"; soundOn.current = saved; setSoundState(saved); } catch { /* sound stays on */ }
    }, 0);
    const lockSound = unlockChime();
    const supabase = createClient();
    const channel = supabase.channel("admin-alerts")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "contact_messages" }, payload => {
        announce(payload.new as Incoming);
        refreshMessages();
      })
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "orders" }, payload => {
        const row = payload.new as NewOrder & { status?: string };
        if (row.status === "placed") announceOrder(row);
        refreshOrders();
      })
      // Confirming or cancelling an order (here or in another tab) changes how many are waiting.
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "orders" }, () => refreshOrders())
      .subscribe();

    // Back from a locked phone or a background tab, or the network returned: check straight away. Otherwise check every so often.
    const check = () => { if (!document.hidden) refresh(); };
    const interval = setInterval(check, CHECK_EVERY);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("online", check);
    window.addEventListener("focus", check);
    return () => {
      clearTimeout(setup);
      clearTimeout(timer.current);
      clearInterval(interval);
      lockSound();
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("online", check);
      window.removeEventListener("focus", check);
      void supabase.removeChannel(channel);
    };
  }, [refresh, refreshMessages, refreshOrders, announce, announceOrder]);

  const value = useMemo<State>(() => ({
    unread, arrivals, recent, newOrders, recentOrders, orderArrivals, toast, alerts, refresh, sound,
    dismissToast: () => { clearTimeout(timer.current); setToast(null); },
    watching: email => { open.current = email; },
    enableAlerts: () => { if (typeof Notification !== "undefined") void Notification.requestPermission().then(setAlerts); },
    setSound: on => {
      soundOn.current = on;
      setSoundState(on);
      try { localStorage.setItem(SOUND_KEY, on ? "1" : "0"); } catch { /* remembered for this visit only */ }
      if (on) chime();
    },
  }), [unread, arrivals, recent, newOrders, recentOrders, orderArrivals, toast, alerts, refresh, sound]);

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useNotifications() {
  const value = useContext(Context);
  if (!value) throw new Error("useNotifications must be used inside the dashboard");
  return value;
}
