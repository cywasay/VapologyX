"use client";

import { phoneMedia } from "@/lib/phone-layout";
import { scrollPageTo } from "./SmoothScroll";

export function BackToTop() {
  return <button className="footer-up" onClick={() => {
    const instant = phoneMedia().matches && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (instant) window.scrollTo({ top: 0, behavior: "instant" });
    else scrollPageTo(0);
  }}>Back to top <i aria-hidden="true">↑</i></button>;
}
