import type { Metadata } from "next";
import { AccountView } from "./_sections/AccountView";

export const metadata: Metadata = { title: "My account", robots: { index: false, follow: false } };

// The account is read in the browser with the customer's own login, so the page itself is the same for everyone.
// The proxy sends anyone who isn't logged in to Log in first.
export default function AccountPage() {
  return <AccountView />;
}
