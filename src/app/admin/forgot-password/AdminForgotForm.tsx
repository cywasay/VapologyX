"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { createClient } from "@/utils/supabase/client";
import { StatusLine, type Status } from "../_shared/StatusLine";

// Sends a reset link by email. The link logs the admin in through /auth/callback and opens /admin/reset-password,
// where they choose a new password. The reply never says whether the email has an account, so the form can't be used
// to find out who works at the shop.
export function AdminForgotForm() {
  const [status, setStatus] = useState<Status | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email")).trim();
    setBusy(true);
    setStatus(null);
    const { error } = await createClient().auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/auth/callback?next=/admin/reset-password` });
    setBusy(false);
    if (error?.code === "over_email_send_rate_limit" || error?.status === 429) {
      setStatus({ kind: "error", text: "Too many reset emails were sent. Please wait a few minutes and try again." });
      return;
    }
    if (error && error.code !== "user_not_found") {
      setStatus({ kind: "error", text: "We couldn't send the email right now. Please try again in a moment." });
      return;
    }
    setStatus({ kind: "success", text: "If that email has an admin account, a reset link is on its way. Check your inbox and spam folder. The link works once and expires after an hour." });
  }

  return <form className="panel-light form-panel auth-form" onSubmit={submit}>
    <h2>Reset your password</h2>
    <p>Enter your admin email and we&apos;ll send you a link to choose a new password.</p>
    <label className="field">Email<input name="email" type="email" autoComplete="email" required /></label>
    <button className="button button-primary" type="submit" disabled={busy}>{busy ? "Sending…" : "Send reset link"}</button>
    <StatusLine status={status} />
    <Link className="text-link" href="/admin/login">Back to log in</Link>
  </form>;
}
