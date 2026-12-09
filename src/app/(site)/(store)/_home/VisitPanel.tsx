"use client";

import type { ReactNode } from "react";
import { Glass } from "@/components/Glass";
import { useSeen } from "./useSeen";

// The store visit block is lime glass, and plays its own entrance once, when it scrolls into view.
export function VisitPanel({ children }: { children: ReactNode }) {
  const [ref, seen] = useSeen<HTMLDivElement>();
  return <Glass ref={ref} kind="visit" className={`home-visit-panel ${seen ? "is-seen" : ""}`}>{children}</Glass>;
}
