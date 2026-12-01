"use client";

import { createContext, useContext, type ReactNode } from "react";
import { DEFAULT_CONTENT, type StoreText } from "@/lib/site-content";

const StoreTextContext = createContext<StoreText>(DEFAULT_CONTENT.store);

// The store's address, hours and phone (Admin → Site text), read once by the shop layout so parts that run
// in the browser, like the pickup box at checkout, show the saved details too.
export function StoreTextProvider({ store, children }: { store: StoreText; children: ReactNode }) {
  return <StoreTextContext.Provider value={store}>{children}</StoreTextContext.Provider>;
}

export const useShopDetails = () => useContext(StoreTextContext);
