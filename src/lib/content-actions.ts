"use server";

import { updateTag } from "next/cache";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";

// Clears the shop's cached site text after an admin saves it. Checks the verified login like refreshShop.
export async function refreshContent() {
  const { data } = await createClient(await cookies()).auth.getClaims();
  if (data?.claims?.app_metadata?.role !== "admin") return { ok: false };
  updateTag("content");
  return { ok: true };
}
