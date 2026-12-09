import { LOYALTY } from "@/lib/loyalty";
import { BRAND, money } from "@/lib/products";
import { Roll } from "../../_home/Roll";

// A sample balance for the picture only (the card is decorative and hidden from screen readers).
const SAMPLE = 1250;

// A membership card in the dark opening panel. There is no real card to carry: your mobile number is the card.
export function LoyaltyCard() {
  return <div className="loy-card-wrap" aria-hidden="true">
    <div className="loy-card-ghost" />
    <div className="loy-card">
      <div className="loy-card-top">
        <b className="loy-card-brand">{BRAND.slice(0, -1)}<i>{BRAND.slice(-1)}</i></b>
        <span>Loyalty Club</span>
      </div>
      <span className="loy-card-chip"><i /><i /><i /></span>
      <div className="loy-card-balance">
        <small>Points</small>
        <b><Roll text={SAMPLE.toLocaleString("en-US")} /></b>
        <span>Worth {money(SAMPLE * LOYALTY.pointValue)}{SAMPLE >= LOYALTY.minToUse && <em>Ready to use</em>}</span>
      </div>
      <div className="loy-card-foot">
        <span>Sample member</span>
        <span>03•• ••• ••67</span>
      </div>
    </div>
  </div>;
}
