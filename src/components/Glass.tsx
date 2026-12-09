"use client";

import { useEffect, useRef, type ComponentPropsWithRef } from "react";
import { paintGlass } from "@/lib/liquid-glass";
import { GLASS, type GlassKind } from "./glass-kinds";

type GlassProps = ComponentPropsWithRef<"div"> & { kind: GlassKind };

// A box that looks like a slab of glass over a scene of shapes (see glass-kinds.ts). The glass is painted once into a
// canvas behind the content, and again only when the box changes size, so scrolling and animations cost nothing extra.
// Until it is painted (and without JavaScript) the box keeps its own CSS background. The box needs position and its
// own stacking context in CSS, so the canvas can sit behind the content.
export function Glass({ kind, children, ...props }: GlassProps) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const target = canvas.current;
    const element = target?.parentElement;
    if (!target || !element) return;
    const { scene, look } = GLASS[kind];
    let timer: ReturnType<typeof setTimeout> | undefined;
    let painted = "";
    let round = 0;
    const paint = async () => {
      // The computed size is exact to the fraction of a pixel and ignores scale, so the canvas matches the box
      // pixel for pixel, and the shrink while scrolling past the hero never triggers a repaint.
      const style = getComputedStyle(element);
      const width = parseFloat(style.width);
      const height = parseFloat(style.height);
      const radius = parseFloat(style.borderTopLeftRadius) || 0;
      // Zooming the page or moving the window to another screen changes the pixel ratio, which needs a sharper paint.
      const size = `${width} ${height} ${radius} ${window.devicePixelRatio}`;
      if (!width || !height || size === painted) return;
      painted = size;
      const mine = ++round;
      // A newer size or unmounting makes this paint stale, and it stops at its next break.
      if (await paintGlass(target, width, height, radius, scene, look, () => mine !== round)) target.dataset.ready = "";
    };
    // Painting waits until the card is close to the screen, so the cards far down the page do not slow the first load.
    let near = false;
    const schedule = () => {
      if (!near) return;
      clearTimeout(timer);
      timer = setTimeout(paint, painted ? 160 : 0);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(element);
    const watcher = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || near) return;
      near = true;
      watcher.disconnect();
      schedule();
    }, { rootMargin: "900px 0px" });
    watcher.observe(element);
    window.addEventListener("resize", schedule);
    return () => {
      observer.disconnect();
      watcher.disconnect();
      window.removeEventListener("resize", schedule);
      clearTimeout(timer);
      round++;
    };
  }, [kind]);

  return <div {...props}>
    <canvas ref={canvas} className="glass-canvas" aria-hidden="true" />
    {children}
  </div>;
}
