import Link from "next/link";
import { Glass } from "@/components/Glass";
import { LOYALTY } from "@/lib/loyalty";
import { money } from "@/lib/products";
import { Roll } from "./Roll";
import { Words } from "./Words";

// Promotes the Loyalty Club on lime glass. The numbers come from lib/loyalty.ts, the same rules the database uses.
export function LoyaltyBanner() {
  return <section className="shell section home-loyalty" aria-labelledby="loyalty-title">
    <Glass kind="loyalty" className="loyalty-panel">
      <div className="loyalty-copy">
        <span className="home-chip is-light">Loyalty Club</span>
        <h2 id="loyalty-title"><Words text="Earn points on every order." /></h2>
        <p>Get 1 point for every {money(LOYALTY.spendPerPoint)} you spend on full-price items, and use them to pay for part of your next bill.</p>
        <Link className="button button-dark" href="/loyalty">See how it works</Link>
      </div>
      <dl className="loyalty-facts">
        <div><dt>Earn</dt><dd><Roll text="1 point" /></dd><small>per {money(LOYALTY.spendPerPoint)}</small></div>
        <div><dt>Worth</dt><dd><Roll text={money(LOYALTY.pointValue)} /></dd><small>each point</small></div>
        <div><dt>Lasts</dt><dd><Roll text={String(LOYALTY.months)} /></dd><small>months from the day earned</small></div>
      </dl>
    </Glass>
  </section>;
}
