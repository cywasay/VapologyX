"use client";

import Link from "next/link";
import { categories } from "@/components/categories";
import { accountLink, useAccount } from "@/components/store/account-context";
import { NavLink } from "./NavLink";

// The phone menu, opened from the button in the header.
export function MobileMenu() {
  const account = accountLink(useAccount().user);
  return <div id="mobile-menu" className="mobile-menu">
    <div className="menu-tiles">
      {categories.map(item => <Link key={item.href} href={item.href}>{item.art}<span>{item.name}</span></Link>)}
    </div>
    <nav aria-label="More pages">
      <NavLink href="/about">About</NavLink>
      <NavLink href="/contact">Contact</NavLink>
      <NavLink href="/deals">Deals & new</NavLink>
      <NavLink href="/loyalty">Loyalty Club</NavLink>
      <NavLink href="/track">Track order</NavLink>
      <NavLink href={account.href}>{account.label}</NavLink>
    </nav>
  </div>;
}
