import type { Metadata } from "next";
import { Suspense } from "react";
import { FlowSkeleton } from "@/components/flow/FlowSkeleton";
import { TrackView } from "./_sections/TrackView";
import "./track.css";

export const metadata: Metadata = { title: "Track your order", robots: { index: false, follow: false } };

// The view reads the order number from the address, so it waits inside Suspense.
export default function TrackPage() {
  return <div className="track motion"><Suspense fallback={<FlowSkeleton />}><TrackView /></Suspense></div>;
}
