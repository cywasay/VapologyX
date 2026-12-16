"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type FocusEvent } from "react";
import { useAgeVerified } from "@/components/age-gate";
import { BottleArt, CoilArt, DeviceArt, DisposableArt } from "@/components/art";
import { usePhoneLayout, usePlainPage } from "@/lib/phone-layout";
import { LIME, type Category } from "@/lib/products";

export type ShelfCounts = Record<Category, number>;
type Move = { active: number; previous: number | null; forward: boolean };
const moveTo = (move: Move, next: number): Move => next === move.active ? move : { active: next, previous: move.active, forward: next > move.active };

const STAGES = [
  { category: "device", name: "Devices", href: "/devices", art: <DeviceArt kind="box" color={LIME} /> },
  { category: "disposable", name: "Disposables", href: "/disposables", art: <DisposableArt color={LIME} /> },
  { category: "bottle", name: "Bottles", href: "/bottles", art: <BottleArt color={LIME} /> },
  { category: "coil", name: "Coils", href: "/coils", art: <CoilArt color={LIME} /> },
] as const;
const STAGE_TIME = 3800;

// One shape that morphs into a new form for each shelf, with the product swapping inside it.
export function HeroStage({ counts }: { counts: ShelfCounts }) {
  const verified = useAgeVerified();
  const phone = usePhoneLayout();
  const [move, setMove] = useState<Move>({ active: 0, previous: null, forward: true });
  const [held, setHeld] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  // The shape changes on its own only on a computer. Phones and tablets keep it still.
  const running = !usePlainPage() && verified && !held;

  // The stage leans toward the pointer anywhere over the hero, as if it were a real object on the glass. Only for a
  // mouse or trackpad; the lean itself is CSS (home-motion.css), this just passes where the pointer is, once a frame.
  useEffect(() => {
    const target = frame.current;
    const panel = target?.closest<HTMLElement>(".home-hero-panel");
    if (!target || !panel || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let x = 0;
    let y = 0;
    let queued = 0;
    const apply = () => {
      queued = 0;
      target.style.setProperty("--tx", x.toFixed(3));
      target.style.setProperty("--ty", y.toFixed(3));
    };
    const queue = () => { if (!queued) queued = requestAnimationFrame(apply); };
    const move = (event: PointerEvent) => {
      const box = panel.getBoundingClientRect();
      x = Math.max(-1, Math.min(1, ((event.clientX - box.left) / box.width - .5) * 2));
      y = Math.max(-1, Math.min(1, ((event.clientY - box.top) / box.height - .5) * 2));
      queue();
    };
    const leave = () => { x = 0; y = 0; queue(); };
    panel.addEventListener("pointermove", move, { passive: true });
    panel.addEventListener("pointerleave", leave);
    return () => {
      panel.removeEventListener("pointermove", move);
      panel.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(queued);
    };
  }, []);
  const active = phone ? 0 : move.active;
  const stage = STAGES[active];

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setMove(current => moveTo(current, (current.active + 1) % STAGES.length)), STAGE_TIME);
    return () => clearTimeout(timer);
  }, [running, move.active]);

  // The shape runs on its own and the pointer never stops it. Only a keyboard user moving through the buttons holds it still.
  const hold = (event: FocusEvent<HTMLDivElement>) => { if (event.target.matches(":focus-visible")) setHeld(true); };
  const release = (event: FocusEvent<HTMLDivElement>) => { if (!event.currentTarget.contains(event.relatedTarget)) setHeld(false); };

  return <div className={`stage ${move.forward ? "is-moving-forward" : "is-moving-back"}`} data-shape={active} style={{ "--active": active } as CSSProperties} onFocus={hold} onBlur={release}>
    <div ref={frame} className="stage-frame" aria-hidden="true">
      <span className="stage-ring" />
      <span className="stage-shape" />
      {STAGES.map((item, index) => <div key={item.category} className={`stage-art ${index === active ? "is-active" : index === move.previous ? "is-leaving" : ""}`}>{item.art}</div>)}
      <span className="stage-vapor">{[0, 1, 2, 3].map(puff => <i key={puff} style={{ "--v": puff } as CSSProperties} />)}</span>
    </div>
    <div className="stage-switch" role="group" aria-label="Choose a shelf to preview">
      <span className="stage-highlight" />
      {STAGES.map((item, index) => <button key={item.category} className={index === move.active ? "is-current" : ""} aria-pressed={index === move.active} onClick={() => setMove(current => moveTo(current, index))}>{item.name}</button>)}
    </div>
    <Link href={stage.href} className="stage-link"><b key={stage.category}>{counts[stage.category]} {stage.name.toLowerCase()}</b><span>Shop now <i aria-hidden="true">→</i></span></Link>
  </div>;
}
