import { Suspense } from "react";
import { DayView } from "./DayView";

export default function DailyClosingPage() {
  return <Suspense><DayView /></Suspense>;
}
