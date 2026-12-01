import { cacheLife, cacheTag } from "next/cache";
import { publicClient } from "@/utils/supabase/public";
import { CONTENT_KEYS, DEFAULT_CONTENT, mergeContent, type ContentKey, type SiteContent } from "./site-content";

// The site text, cached like the products and cleared by refreshContent when an admin saves.
// If the database can't be reached the shop shows the original text instead of failing.
export async function getSiteContent(): Promise<SiteContent> {
  "use cache";
  cacheTag("content");
  cacheLife("hours");
  const { data, error } = await publicClient().from("site_content").select("key, value");
  if (error || !data) return DEFAULT_CONTENT;
  const saved: Partial<Record<ContentKey, Record<string, unknown>>> = {};
  for (const row of data as { key: string; value: Record<string, unknown> }[]) {
    if (CONTENT_KEYS.includes(row.key as ContentKey)) saved[row.key as ContentKey] = row.value;
  }
  return mergeContent(saved);
}
