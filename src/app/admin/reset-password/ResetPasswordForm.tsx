"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { createClient } from "@/utils/supabase/client";
import { PasswordInput } from "../_shared/PasswordInput";
import { StatusLine, type Status } from "../_shared/StatusLine";

const PASSWORD_MIN_LENGTH = 8;

// Choose a new password after opening the reset link. The link has already logged the person in;
// without that (link used, expired or opened in another browser) the form asks for a new link instead.
export function ResetPasswordForm() {
  const [state, setState] = useState<"checking" | "ready" | "expired">("checking");
  const [status, setStatus] = useState<Status | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let stale = false;
    createClient().auth.getUser().then(({ data }) => { if (!stale) setState(data.user ? "ready" : "expired"); });
    return () => { stale = true; };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const next = String(fields.get("next"));
    if (next !== String(fields.get("confirm"))) {
      setStatus({ kind: "error", text: "The passwords don't match." });
      return;
    }
    setBusy(true);
    setStatus(null);
    const supabase = createClient();
    const { data, error } = await supabase.auth.updateUser({ password: next });
    if (error) {
      const text = error.code === "weak_password" ? "That password is too weak. Please choose a stronger one."
        : error.code === "same_password" ? "Please choose a password different from your old one."
        : error.code === "session_not_found" || error.status === 401 ? "This reset link has expired. Please ask for a new one."
        : "Your password couldn't be changed. Please try again.";
      setStatus({ kind: "error", text });
      setBusy(false);
      return;
    }
    // Anyone else still logged in with the old password gets logged out.
    await supabase.auth.signOut({ scope: "others" });
    setStatus({ kind: "success", text: "Password changed. Taking you in…" });
    // A full page load so the server sees the login straight away.
    window.location.replace(data.user?.app_metadata.role === "admin" ? "/admin/dashboard" : "/");
  }

  if (state === "checking") return <div className="panel-light form-panel auth-form"><h2>Choose a new password</h2><p>Checking your reset link…</p></div>;

  if (state === "expired") return <div className="panel-light form-panel auth-form">
    <h2>This link has expired</h2>
    <p>Reset links work once and only for an hour. Open the link in the same browser you asked from, or ask for a new one.</p>
    <Link className="button button-primary" href="/admin/forgot-password">Send a new link</Link>
    <Link className="text-link" href="/admin/login">Back to log in</Link>
  </div>;

  return <form className="panel-light form-panel auth-form" onSubmit={submit}>
    <h2>Choose a new password</h2>
    <p>Use at least {PASSWORD_MIN_LENGTH} characters. Other devices will be logged out.</p>
    <PasswordInput id="reset-new-password" name="next" label="New password" autoComplete="new-password" minLength={PASSWORD_MIN_LENGTH} />
    <PasswordInput id="reset-confirm-password" name="confirm" label="Confirm new password" autoComplete="new-password" minLength={PASSWORD_MIN_LENGTH} />
    <button className="button button-primary" type="submit" disabled={busy}>{busy ? "Saving…" : "Save new password"}</button>
    <StatusLine status={status} />
  </form>;
}
