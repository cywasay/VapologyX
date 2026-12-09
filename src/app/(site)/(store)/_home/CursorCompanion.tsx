"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

// Only with a mouse or trackpad, and not for visitors who ask for less motion.
const FINE_POINTER = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(FINE_POINTER);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
const useFinePointer = () => useSyncExternalStore(subscribe, () => window.matchMedia(FINE_POINTER).matches, () => false);

// What the companion says over each kind of thing on the landing page. The first match wins.
const LABELS: [string, string][] = [
  [".product-image", "View"],
  [".rail-panel", "Shop"],
  [".brand-grid a", "Search"],
  [".home-map", "Map"],
  [".finder-device", "Coils"],
];
const TEXT_ENTRY = "input, textarea, select, [contenteditable]";
const PRESSABLE = "a, button, summary, label, [role=button]";

// A small lime dot that trails the pointer on the landing page. Over a link or button it swells into a ring, over a
// product, shelf, brand or the map it becomes a dark disc that says what a click will do, and over a text box it
// steps aside. The real pointer is never hidden. It moves with transforms only, and stops working the moment it
// catches up, so it costs nothing while the pointer is still.
export function CursorCompanion() {
  const fine = useFinePointer();
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = box.current;
    const label = element?.querySelector("b");
    if (!fine || !element || !label) return;
    let x = 0;
    let y = 0;
    let shownX = 0;
    let shownY = 0;
    let frame = 0;
    let shown = false;
    const tick = () => {
      shownX += (x - shownX) * .2;
      shownY += (y - shownY) * .2;
      element.style.transform = `translate3d(${shownX.toFixed(1)}px, ${shownY.toFixed(1)}px, 0)`;
      frame = Math.abs(x - shownX) + Math.abs(y - shownY) > .3 ? requestAnimationFrame(tick) : 0;
    };
    const move = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      if (!shown) {
        shown = true;
        shownX = x;
        shownY = y;
        element.dataset.shown = "";
      }
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const over = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      const pressable = target?.closest(PRESSABLE);
      const found = target && LABELS.map(([selector, text]) => [target.closest(selector), text] as const).find(([match]) => match);
      // A button inside a labelled area (the heart on a product picture) is its own thing, so it gets the ring.
      if (found?.[0] && !(pressable && pressable !== found[0] && found[0].contains(pressable))) {
        label.textContent = found[1];
        element.dataset.mode = "label";
      } else if (target?.closest(TEXT_ENTRY)) element.dataset.mode = "away";
      else if (pressable) element.dataset.mode = "ring";
      else delete element.dataset.mode;
    };
    const out = (event: PointerEvent) => {
      if (event.relatedTarget) return;
      shown = false;
      delete element.dataset.shown;
    };
    const press = () => element.dataset.pressed = "";
    const release = () => delete element.dataset.pressed;
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", over, { passive: true });
    document.addEventListener("pointerout", out, { passive: true });
    window.addEventListener("pointerdown", press, { passive: true });
    window.addEventListener("pointerup", release, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", over);
      document.removeEventListener("pointerout", out);
      window.removeEventListener("pointerdown", press);
      window.removeEventListener("pointerup", release);
      cancelAnimationFrame(frame);
    };
  }, [fine]);

  if (!fine) return null;
  return createPortal(<div ref={box} className="cursor-companion" aria-hidden="true"><span><b /></span></div>, document.body);
}
