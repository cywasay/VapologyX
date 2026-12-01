"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Loader } from "@/components/loader/Loader";
import { useAccount } from "@/components/store/account-context";
import { logOut } from "@/lib/account";
import { DetailsTab } from "./DetailsTab";
import { OrdersTab } from "./OrdersTab";
import { PointsTab } from "./PointsTab";
import { WishlistTab } from "./WishlistTab";

const TABS = [
  { id: "orders", label: "Orders" },
  { id: "wishlist", label: "Wishlist" },
  { id: "points", label: "Loyalty points" },
  { id: "details", label: "My details" },
] as const;
type Tab = (typeof TABS)[number]["id"];

const tabFromHash = (): Tab => TABS.find(tab => `#${tab.id}` === window.location.hash)?.id ?? "orders";

// My account: orders, wishlist, Loyalty Club points and saved details. The open tab is kept in the address (#wishlist),
// so the back button and a shared link both work.
export function AccountView() {
  const { user } = useAccount();
  const [tab, setTab] = useState<Tab>("orders");
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const read = () => setTab(tabFromHash());
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  function open(next: Tab) {
    setTab(next);
    history.replaceState(null, "", `#${next}`);
  }

  async function leave() {
    setLeaving(true);
    await logOut();
    window.location.replace("/");
  }

  if (user === undefined) return <section className="shell flow"><Loader label="Loading your account" /></section>;
  if (user === null) return <section className="shell flow">
    <div className="flow-empty panel-light">
      <h2>You&apos;re logged out.</h2>
      <p>Log in to see your orders, wishlist and points.</p>
      <Link className="button button-primary" href="/login?next=/account">Log in</Link>
    </div>
  </section>;

  return <section className="shell flow account" aria-labelledby="account-title">
    <div className="flow-head account-head">
      <div>
        <h1 id="account-title">{user.name ? `Hi, ${user.name.split(" ")[0]}.` : "My account"}</h1>
        <p>{user.email}</p>
      </div>
      <button type="button" className="button button-outline" onClick={leave} disabled={leaving}>{leaving ? "Logging out…" : "Log out"}</button>
    </div>

    <div className="account-tabs" role="tablist" aria-label="My account">
      {TABS.map(item => <button key={item.id} type="button" role="tab" id={`account-tab-${item.id}`} aria-selected={tab === item.id} aria-controls="account-panel"
        className={tab === item.id ? "is-active" : ""} onClick={() => open(item.id)}>{item.label}</button>)}
    </div>

    <div id="account-panel" role="tabpanel" aria-labelledby={`account-tab-${tab}`} className="account-panel">
      {tab === "orders" && <OrdersTab />}
      {tab === "wishlist" && <WishlistTab />}
      {tab === "points" && <PointsTab onDetails={() => open("details")} />}
      {tab === "details" && <DetailsTab userId={user.id} email={user.email} fallbackName={user.name} />}
    </div>
  </section>;
}
