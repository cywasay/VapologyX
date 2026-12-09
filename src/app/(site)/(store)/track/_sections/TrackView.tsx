"use client";

import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { InfoHero } from "@/components/InfoHero";
import { findOrder, normalizePhone, statusLabel, statusNote, type Order } from "@/lib/orders";
import { TrackForm, type TrackErrors } from "./TrackForm";
import { TrackGuide, TrackLooking } from "./TrackStates";
import { TrackResult } from "./TrackResult";

type Result = { state: "idle" } | { state: "looking" } | { state: "missing" } | { state: "failed" } | { state: "found"; order: Order };

const PROBLEMS: Partial<Record<Result["state"], string>> = {
  missing: "We couldn't find an order with that number and mobile number. Check them and try again.",
  failed: "We couldn't look up your order just now. Please try again.",
};

// "Track my order": the order number and the mobile number it was placed with.
// The form sits in the dark opening panel; under it, the steps explained, the lookup in progress, or the order itself.
export function TrackView() {
  const params = useSearchParams();
  const fromLink = (params.get("number") ?? "").toUpperCase();
  const [number, setNumber] = useState(fromLink);
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<TrackErrors>({});
  const [result, setResult] = useState<Result>({ state: "idle" });
  // Next.js keeps this page alive when the customer leaves it, so a new "Track this order" link has to replace
  // the order number and the old result. The reset happens during the render, which is how React asks for it.
  const [linkedNumber, setLinkedNumber] = useState(fromLink);
  if (fromLink !== linkedNumber) {
    setLinkedNumber(fromLink);
    setNumber(fromLink);
    setErrors({});
    setResult({ state: "idle" });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (result.state === "looking") return;
    const found: TrackErrors = {};
    if (number.trim().length < 4) found.number = "Enter your order number, like VX-AB12CD.";
    if (!normalizePhone(phone)) found.phone = "Enter the mobile number you ordered with.";
    setErrors(found);
    if (found.number || found.phone) {
      document.getElementById(found.number ? "track-number" : "track-phone")?.focus();
      return;
    }
    setResult({ state: "looking" });
    try {
      const order = await findOrder(number, phone);
      setResult(order ? { state: "found", order } : { state: "missing" });
    } catch {
      setResult({ state: "failed" });
    }
  }

  // Read out by screen readers as the lookup starts and finishes. A failed lookup is announced by its own alert.
  const spoken = result.state === "looking" ? "Looking up your order…"
    : result.state === "found" ? `Order ${result.order.number}: ${statusLabel(result.order.status, result.order.delivery.method)}. ${statusNote(result.order.status, result.order.delivery.method)}`
      : "";

  return <>
    <InfoHero id="track-title" eyebrow="Order tracking" title="Track your order." text="Enter your order number and the mobile number you ordered with.">
      <TrackForm number={number} phone={phone} errors={errors} looking={result.state === "looking"} problem={PROBLEMS[result.state]}
        onNumber={value => { setNumber(value); setErrors(current => ({ ...current, number: undefined })); }}
        onPhone={value => { setPhone(value); setErrors(current => ({ ...current, phone: undefined })); }}
        onSubmit={submit} />
    </InfoHero>
    <p className="track-sr" aria-live="polite">{spoken}</p>
    {result.state === "found" ? <TrackResult order={result.order} />
      : result.state === "looking" ? <TrackLooking />
        : <TrackGuide />}
  </>;
}
