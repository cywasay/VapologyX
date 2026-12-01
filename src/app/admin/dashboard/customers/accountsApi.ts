import type { OrderStatus } from "@/lib/orders";
import { createClient } from "@/utils/supabase/client";

export type AccountRow = { id: string; email: string; name: string; phone: string; confirmed: boolean; joined: string; orders: number; spent: number; lastOrder: string | null };
export type AccountList = { total: number; items: AccountRow[] };
export type AccountDetail = {
  id: string; email: string; name: string; phone: string; confirmed: boolean; joined: string; lastLogin: string | null; wishlist: number;
  addresses: { label: string; address: string; city: string; isDefault: boolean }[];
  orders: { id: string; number: string; status: OrderStatus; total: number; date: string }[];
};
export type Reply<T> = { ok: true; data: T } | { ok: false; error: string };

async function call<T>(fn: string, args: Record<string, unknown>): Promise<Reply<T>> {
  const { data, error } = await createClient().rpc(fn, args);
  return error ? { ok: false, error: error.message.includes("not_found") ? "That account is gone. Reload the page." : "Something went wrong. Please try again." } : { ok: true, data: data as T };
}

// Website accounts (people who registered to shop online). Read only: customers change their own details in My account.
export const accountsApi = {
  list: (search: string, offset: number, limit: number) => call<AccountList>("admin_accounts", { p_search: search, p_offset: offset, p_limit: limit }),
  account: (id: string) => call<AccountDetail>("admin_account", { p_user: id }),
};
