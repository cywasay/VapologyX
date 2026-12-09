import Link from "next/link";

// The closing white panel: where to see your balance.
export function LoyaltyClose() {
  return <section className="shell loy-part" aria-labelledby="loy-close-title">
    <div className="loy-close">
      <div>
        <h2 id="loy-close-title">See your points</h2>
        <p>Your online balance is in <Link href="/account">My account</Link>, under Points, and on the <Link href="/track">Track order</Link> page. Your shop balance is on your receipt.</p>
      </div>
      <div className="loy-close-actions">
        <Link className="button button-dark" href="/account">Open my account</Link>
        <Link className="button button-outline" href="/track">Track order</Link>
      </div>
    </div>
  </section>;
}
