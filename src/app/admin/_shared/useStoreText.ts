"use client";

import { useEffect, useState } from "react";
import { DEFAULT_CONTENT, mergeContent, type StoreText } from "@/lib/site-content";
import { createClient } from "@/utils/supabase/client";

// The store details as saved in Admin → Site text (address, hours, phone), for messages written in admin.
// Starts with the original details and switches once the saved ones load.
export function useStoreText(): StoreText {
  const [store, setStore] = useState<StoreText>(DEFAULT_CONTENT.store);
  useEffect(() => {
    let live = true;
    Promise.resolve(createClient().from("site_content").select("value").eq("key", "store").maybeSingle()).then(({ data }) => {
      if (live && data) setStore(mergeContent({ store: data.value as Record<string, unknown> }).store);
    });
    return () => { live = false; };
  }, []);
  return store;
}
