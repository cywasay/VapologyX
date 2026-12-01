import { createClient } from "@/utils/supabase/client";
import type { Order } from "./orders";

// Customer accounts. Every read and write goes through the logged-in browser client, and the database only ever
// returns the customer's own rows (row level security), so nothing here can reach another customer's data.

export type Profile = { name: string; phone: string | null };
export type Address = { id: string; label: string; address: string; city: string; is_default: boolean };
export type PointsEntry = { date: string; channel: "shop" | "online"; kind: "earn" | "redeem" | "adjust" | "reverse"; points: number; note: string };
export type Points =
  | { state: "no_phone" }
  | { state: "no_order" | "not_member"; phone: string }
  | { state: "member"; phone: string; shop: number; online: number; history: PointsEntry[] };

const db = () => createClient();

function checked<T>(result: { data: T | null; error: { message: string } | null }): T | null {
  if (result.error) throw new Error(result.error.message);
  return result.data;
}

export async function getProfile(userId: string): Promise<Profile | null> {
  return checked(await db().from("customer_profiles").select("name, phone").eq("user_id", userId).maybeSingle());
}

export async function saveProfile(userId: string, profile: Profile) {
  checked(await db().from("customer_profiles").upsert({ user_id: userId, name: profile.name, phone: profile.phone }));
}

export async function getAddresses(): Promise<Address[]> {
  return checked(await db().from("customer_addresses").select("id, label, address, city, is_default").order("created_at")) ?? [];
}

export async function addAddress(address: Omit<Address, "id">) {
  checked(await db().from("customer_addresses").insert(address));
}

export async function updateAddress(id: string, address: Partial<Omit<Address, "id">>) {
  checked(await db().from("customer_addresses").update(address).eq("id", id));
}

export async function removeAddress(id: string) {
  checked(await db().from("customer_addresses").delete().eq("id", id));
}

// The default address first, otherwise the oldest.
export const preferredAddress = (addresses: Address[]) => addresses.find(entry => entry.is_default) ?? addresses[0] ?? null;

export async function getWishlist(): Promise<string[]> {
  const rows = checked(await db().from("wishlist").select("product_id").order("created_at", { ascending: false })) ?? [];
  return rows.map(row => row.product_id as string);
}

export async function setWished(productId: string, wished: boolean) {
  if (wished) checked(await db().from("wishlist").upsert({ product_id: productId }, { ignoreDuplicates: true }));
  else checked(await db().from("wishlist").delete().eq("product_id", productId));
}

export async function getMyOrders(): Promise<Order[]> {
  return (checked(await db().rpc("my_orders")) as Order[] | null) ?? [];
}

export async function getMyPoints(): Promise<Points | null> {
  return checked(await db().rpc("my_points")) as Points | null;
}

export async function logOut() {
  await db().auth.signOut();
}
