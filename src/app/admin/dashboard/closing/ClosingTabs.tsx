import Link from "next/link";

const tabs = [{ id: "daily", label: "Daily", href: "/admin/dashboard/closing/daily" }, { id: "monthly", label: "Monthly", href: "/admin/dashboard/closing" }] as const;

// Switches between the daily and the monthly closing.
export function ClosingTabs({ current }: { current: "daily" | "monthly" }) {
  return <nav className="cl-tabs" aria-label="Closing">
    {tabs.map(tab => <Link key={tab.id} href={tab.href} className={`button ${tab.id === current ? "button-black" : "button-outline"}`} aria-current={tab.id === current ? "page" : undefined}>{tab.label}</Link>)}
  </nav>;
}
