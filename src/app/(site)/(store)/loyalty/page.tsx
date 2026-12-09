import type { Metadata } from "next";
import Link from "next/link";
import { InfoHero } from "@/components/InfoHero";
import { LOYALTY } from "@/lib/loyalty";
import { LoyaltyCalculator } from "./_sections/LoyaltyCalculator";
import { LoyaltyCard } from "./_sections/LoyaltyCard";
import { LoyaltyClose } from "./_sections/LoyaltyClose";
import { LoyaltyRules } from "./_sections/LoyaltyRules";
import { LoyaltySteps } from "./_sections/LoyaltySteps";
import "./loyalty.css";

export const metadata: Metadata = { title: "Loyalty Club" };

// Every number comes from lib/loyalty.ts, the rules the database also checks. The wording matches the Terms page.
export default function LoyaltyPage() {
  // "motion" keeps the animations on even when the device asks for less motion, like the home page (the user asked for this).
  return <div className="loy motion">
    <InfoHero id="loy-title" eyebrow="Loyalty Club" title={LOYALTY.name} text="Earn points when you shop with us and use them on your next bill."
      after={<div className="loy-actions">
        <Link className="button button-lime" href="/account">Open my account</Link>
        <Link className="button button-outline" href="/terms">Read the terms</Link>
      </div>}>
      <LoyaltyCard />
    </InfoHero>
    <LoyaltySteps />
    <LoyaltyCalculator />
    <LoyaltyRules />
    <LoyaltyClose />
  </div>;
}
