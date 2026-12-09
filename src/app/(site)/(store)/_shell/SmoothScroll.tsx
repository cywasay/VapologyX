"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Smooth, gliding mouse-wheel scrolling (the kind the Lenis library gives), written here so no outside package is needed.
// Each wheel step moves a target, and every frame the page covers part of the distance left, so it eases to a stop.
// The page still scrolls the normal way underneath (window.scrollTo), so sticky parts and every scroll-linked
// animation keep working. Only computers with a mouse or trackpad get it: phones keep their own touch scrolling.
// Like the rest of the site's motion, it stays on even when the device asks for less motion (the user asked for this).

const SPEED = 6;          // how quickly the page catches up: about a tenth of the distance left per frame at 60 fps
const LINE = 100 / 3;     // Firefox counts wheel steps in lines; this makes one step about 100px, like Chrome

let target = 0;
let current = 0;
let frame = 0;
let last = 0;
let running = false;
let mounted = false;

const page = () => document.documentElement;
const clamp = (top: number) => Math.min(Math.max(top, 0), Math.max(page().scrollHeight - window.innerHeight, 0));

function step(now: number) {
  const seconds = last ? Math.min(Math.max(now - last, 1), 64) / 1000 : 1 / 60;
  last = now;
  current += (target - current) * (1 - Math.exp(-SPEED * seconds));
  if (Math.abs(target - current) < .5) current = target;
  window.scrollTo({ top: current, behavior: "instant" });
  if (current === target) { running = false; return; }
  frame = requestAnimationFrame(step);
}

function glide(top: number) {
  if (!running) current = window.scrollY;
  target = clamp(top);
  if (running) return;
  running = true;
  last = 0;
  frame = requestAnimationFrame(step);
}

function stop() {
  cancelAnimationFrame(frame);
  running = false;
}

// Glides the page to a point. Falls back to the browser's own smooth scroll where the glide is off (phones).
export function scrollPageTo(top: number) {
  if (mounted) glide(top);
  else window.scrollTo({ top, behavior: "smooth" });
}

// The page can't scroll while the cart, search or age check is open.
const locked = () => getComputedStyle(document.body).overflowY === "hidden" || getComputedStyle(page()).overflowY === "hidden";

// A box that scrolls by itself (the cart list, a dropdown, a text box) keeps the wheel while it can still move that way.
function insideScroller(start: EventTarget | null, down: boolean) {
  for (let box = start instanceof Element ? start : null; box && box !== document.body && box !== page(); box = box.parentElement) {
    const { overflowY } = getComputedStyle(box);
    if (!/auto|scroll|overlay/.test(overflowY) || box.scrollHeight <= box.clientHeight + 1) continue;
    if (down ? box.scrollTop + box.clientHeight < box.scrollHeight - 1 : box.scrollTop > 0) return true;
  }
  return false;
}

function onWheel(event: WheelEvent) {
  // Pinch zoom, sideways scrolling (product rows) and boxes with their own scroll are left to the browser.
  if (event.defaultPrevented || event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
  if (locked() || insideScroller(event.target, event.deltaY > 0)) { stop(); return; }
  event.preventDefault();
  const unit = event.deltaMode === 1 ? LINE : event.deltaMode === 2 ? window.innerHeight : 1;
  glide((running ? target : window.scrollY) + event.deltaY * unit);
}

// Anything else that moves the page (dragging the scrollbar, the keyboard, opening another page) takes over at once.
function onScroll() {
  if (running && Math.abs(window.scrollY - current) > 2) stop();
}

// Links to a part of the same page ("Our story") glide there too, stopping below the floating header.
function onClick(event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target instanceof Element ? event.target.closest("a[href^='#']") : null;
  if (!link || link.classList.contains("skip-link")) return;
  const id = decodeURIComponent(link.getAttribute("href")?.slice(1) ?? "");
  const goal = id ? document.getElementById(id) : null;
  if (!goal) return;
  event.preventDefault();
  const gap = parseFloat(getComputedStyle(page()).scrollPaddingTop) || 0;
  glide(goal.getBoundingClientRect().top + window.scrollY - gap);
  history.pushState(history.state, "", `#${id}`);
}

export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    mounted = true;
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("click", onClick, true);
    return () => {
      stop();
      mounted = false;
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("click", onClick, true);
    };
  }, []);

  // A new page starts fresh, without finishing the old page's glide.
  useEffect(() => stop(), [pathname]);

  return null;
}
