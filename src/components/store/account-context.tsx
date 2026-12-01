"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { getWishlist, setWished } from "@/lib/account";
import { createClient } from "@/utils/supabase/client";

export type AccountUser = { id: string; email: string; name: string; admin: boolean };

type Account = {
  // undefined while the login is still being read, null when nobody is logged in.
  user: AccountUser | null | undefined;
  wished: Set<string>;
  toggleWish: (productId: string) => void;
};

// The header link: Log in, My account, or Admin for the shop owner.
export const accountLink = (user: AccountUser | null | undefined) => !user ? { href: "/login", label: "Log in" }
  : user.admin ? { href: "/admin/dashboard", label: "Admin" } : { href: "/account", label: "My account" };

const AccountContext = createContext<Account | null>(null);

export function useAccount() {
  const value = useContext(AccountContext);
  if (!value) throw new Error("useAccount must be used inside AccountProvider");
  return value;
}

// Who is logged in, for the header and the wishlist hearts. The shop pages are static, so this is read in the browser.
export function AccountProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<AccountUser | null | undefined>(undefined);
  const [wished, setWishedIds] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    const supabase = createClient();
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const found = session?.user;
      setUser(current => {
        if (!found) return null;
        if (current?.id === found.id) return current;
        return { id: found.id, email: found.email ?? "", name: String(found.user_metadata?.name ?? ""), admin: found.app_metadata?.role === "admin" };
      });
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    let live = true;
    getWishlist().then(ids => { if (live) setWishedIds(new Set(ids)); }).catch(() => {});
    return () => { live = false; };
  }, [user]);

  const toggleWish = useCallback((productId: string) => {
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    const next = !wished.has(productId);
    const change = (add: boolean) => setWishedIds(current => {
      const copy = new Set(current);
      if (add) copy.add(productId);
      else copy.delete(productId);
      return copy;
    });
    change(next);
    setWished(productId, next).catch(() => change(!next));
  }, [user, wished, router]);

  return <AccountContext.Provider value={{ user, wished: user ? wished : new Set(), toggleWish }}>{children}</AccountContext.Provider>;
}
