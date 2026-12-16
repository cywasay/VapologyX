"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { effectsMedia } from "@/lib/phone-layout";

// The site's reveal effects are written in CSS as scroll-driven animations. Left alone, they follow the scrollbar:
// half-played while a section is half in view, and playing backwards when the visitor scrolls away. Here each one
// is moved onto the normal clock instead, held at its start, and played once, at its own pace, when its part of the
// page reaches the screen. After that it stays put for good. Effects that only played as a section scrolled away
// are dropped. Computers only: phones and tablets never get these effects (see EFFECTS_MEDIA).

// How long one percent of a scroll range lasts once it's on the clock. A "cover" range spans a whole screen
// and more, so its percents are worth more time than an "entry" range's.
const PACE: Record<string, number> = { entry: 9, "entry-crossing": 9, contain: 12, cover: 22 };
// A part plays once its top is above this line (a fraction of the screen's height from the top).
const LINE = .92;

const percent = (value: unknown) => {
  try {
    const offset = (value as { offset?: { to?: (unit: string) => { value: number } } }).offset;
    const parsed = offset?.to ? offset.to("percent").value : parseFloat(String(offset));
    return Number.isFinite(parsed) ? parsed : 0;
  } catch { return 0; }
};
const rangeName = (value: unknown) => typeof value === "object" && value && "rangeName" in value ? String((value as { rangeName: string }).rangeName) : "cover";

// Kept outside the component: an animation is moved onto the clock only once, so whatever is still waiting
// must survive the effect below being torn down and set up again (route changes, React's double run in development).
const handled = new WeakSet<Animation>();
const waiting = new Map<Element, Animation[]>();

// Plays everything whose part of the page has reached the screen, including parts jumped past, so nothing is
// left to play when the visitor scrolls back up. Positions are read, not intersections, because many parts start
// hidden inside a clipped box (a word below its own edge, a list inside a panel that is still opening).
function revealReached() {
  const line = window.innerHeight * LINE;
  for (const [target, animations] of waiting) {
    if (!target.isConnected) { waiting.delete(target); continue; }
    if (target.getBoundingClientRect().top > line) continue;
    animations.forEach(animation => animation.play());
    waiting.delete(target);
  }
}

export function ScrollReveal() {
  const path = usePathname();

  useEffect(() => {
    const ScrollTimeline = (window as unknown as { ScrollTimeline?: new () => AnimationTimeline }).ScrollTimeline;
    if (!ScrollTimeline || !effectsMedia().matches) return;

    const take = () => {
      for (const animation of document.getAnimations()) {
        if (handled.has(animation) || !(animation.timeline instanceof ScrollTimeline)) continue;
        handled.add(animation);
        const effect = animation.effect as KeyframeEffect | null;
        const target = effect?.target;
        if (!effect || !target) continue;
        const scroll = animation as Animation & { rangeStart?: unknown; rangeEnd?: unknown };
        const name = rangeName(scroll.rangeStart);
        if (name === "exit" || name === "exit-crossing") { animation.cancel(); continue; }
        const pace = PACE[name] ?? 12;
        const start = percent(scroll.rangeStart);
        const end = rangeName(scroll.rangeEnd) === name ? percent(scroll.rangeEnd) : start + 60;
        animation.timeline = document.timeline;
        effect.updateTiming({
          delay: Math.min(start * pace, 1400),
          duration: Math.min(Math.max((end - start) * pace, 420), 1100),
          fill: "both",
          easing: "cubic-bezier(.2, .8, .2, 1)",
        });
        animation.pause();
        animation.currentTime = 0;
        const list = waiting.get(target);
        if (list) list.push(animation);
        else waiting.set(target, [animation]);
      }
      revealReached();
    };

    // New parts of the page (a section that loads in, a class that switches an effect on) bring new animations.
    let queued = 0;
    const queue = () => { if (!queued) queued = requestAnimationFrame(() => { queued = 0; take(); }); };
    let checking = 0;
    const check = () => { if (!checking && waiting.size) checking = requestAnimationFrame(() => { checking = 0; revealReached(); }); };
    take();
    const changes = new MutationObserver(queue);
    changes.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"] });
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      changes.disconnect();
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
      cancelAnimationFrame(queued);
      cancelAnimationFrame(checking);
    };
  }, [path]);

  return null;
}
