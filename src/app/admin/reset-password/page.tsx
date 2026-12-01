import type { Metadata } from "next";
import { AdminAuthPage } from "../_shared/AdminAuthPage";
import { ResetPasswordForm } from "./ResetPasswordForm";

export const metadata: Metadata = { title: "Choose a new password" };

// Where the reset link from the email lands (after /auth/callback has logged the person in).
export default function ResetPasswordPage() {
  return <AdminAuthPage title="New password."><ResetPasswordForm /></AdminAuthPage>;
}
