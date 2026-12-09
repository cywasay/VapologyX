import type { Metadata } from "next";
import { InfoHero } from "@/components/InfoHero";
import { ReturnsDetails } from "./_sections/ReturnsDetails";
import { ReturnsHelp } from "./_sections/ReturnsHelp";
import { ReturnsShort } from "./_sections/ReturnsShort";
import { ReturnsSteps } from "./_sections/ReturnsSteps";
import "./returns.css";

export const metadata: Metadata = { title: "Returns & refunds" };

// The dark opening panel gives the short version, then three numbered parts: what to do, the details, and how to reach us.
// The wording lives in _sections/returns-text.ts; the phone number and links come from Admin → Site text → Store.
export default async function ReturnsPage() {
  // "motion" keeps the animations on even when the device asks for less motion, like the home page (the owner asked for this).
  return <div className="returns motion">
    <InfoHero id="returns-title" eyebrow="Returns & refunds" title="Returns, kept simple." text="What happens if something is wrong with your order."
      after={<a className="ret-next" href="#ret-steps">What to do <i aria-hidden="true">↓</i></a>}>
      <ReturnsShort />
    </InfoHero>
    <ReturnsSteps />
    <ReturnsDetails />
    <ReturnsHelp />
  </div>;
}
