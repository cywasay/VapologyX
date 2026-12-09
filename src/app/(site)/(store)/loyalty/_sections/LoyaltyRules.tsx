import Link from "next/link";
import { LOYALTY } from "@/lib/loyalty";
import { money } from "@/lib/products";

// 03 Good to know: the fine print as rows with fine lines between them. The wording matches the Terms page.
export function LoyaltyRules() {
  const rules = [
    { title: "What earns points", text: `You get 1 point for every ${money(LOYALTY.spendPerPoint)} you pay on full-price items. Discounted or sale items, refills and delivery don't earn points.` },
    { title: "Shop and online points", text: "Shop points and online points are kept apart. Use shop points in the shop and online points on online orders. Online points are added when your order is delivered." },
    { title: "How long they last", text: `Points expire ${LOYALTY.months} months after you earn them and have no cash value.` },
  ];
  return <section className="shell loy-part" aria-labelledby="loy-rules-title">
    <div className="loy-split">
      <div className="loy-head"><span className="loy-num">03</span><h2 id="loy-rules-title">Good to know</h2></div>
      <ul className="loy-rows">
        {rules.map(rule => <li key={rule.title}>
          <h3>{rule.title}</h3>
          <p>{rule.text}</p>
        </li>)}
        <li>
          <h3>The full rules</h3>
          <p>The Loyalty Club is part of our <Link href="/terms">terms &amp; conditions</Link>, which also say the rules may change with notice.</p>
        </li>
      </ul>
    </div>
  </section>;
}
