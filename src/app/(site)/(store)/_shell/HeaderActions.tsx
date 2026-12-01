"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { SearchGlyph } from "@/components/art";
import { accountLink, useAccount } from "@/components/store/account-context";
import { useStore } from "@/components/store/store-context";

// Search, log in, the cart button and the phone menu button.
export function HeaderActions({ menuOpen, onToggleMenu, onOpenDialog }: { menuOpen: boolean; onToggleMenu: () => void; onOpenDialog: () => void }) {
  const { count, openCart, openSearch, toast } = useStore();
  const account = accountLink(useAccount().user);
  const badge = useRef<HTMLElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  // Each time something is added, the cart button nudges and its count pops. Only transform is animated, so it stays smooth on a phone.
  useEffect(() => {
    if (toast?.kind !== "added") return;
    const pop = badge.current?.animate([{ transform: "scale(1)" }, { transform: "scale(1.45)" }, { transform: "scale(1)" }], { duration: 420, easing: "cubic-bezier(.3, 1.6, .4, 1)" });
    const nudge = button.current?.animate([{ transform: "scale(1)" }, { transform: "scale(1.07)" }, { transform: "scale(1)" }], { duration: 320, easing: "ease-out" });
    return () => { pop?.cancel(); nudge?.cancel(); };
  }, [toast]);
  return <div className="header-actions">
    <button className="search-button" onClick={() => { onOpenDialog(); openSearch(); }} aria-label="Search products"><SearchGlyph /></button>
    <Link href={account.href} className="login-link">{account.label}</Link>
    <button ref={button} className="cart-button" onClick={() => { onOpenDialog(); openCart(); }} aria-label={`Open cart, ${count} items`}>Cart <b ref={badge}>{count}</b></button>
    <button className="menu-toggle" aria-expanded={menuOpen} aria-controls="mobile-menu" aria-label={menuOpen ? "Close menu" : "Open menu"} onClick={onToggleMenu}>
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d={menuOpen ? "m5 5 10 10M15 5 5 15" : "M3 6h14M3 10h14M3 14h14"} /></svg>
    </button>
  </div>;
}
