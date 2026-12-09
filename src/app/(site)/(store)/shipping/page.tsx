import type { Metadata } from "next";
import { InfoHero } from "@/components/InfoHero";
import { getSiteContent } from "@/lib/site-content-server";
import { getDeliveryRules } from "@/lib/store-settings";
import { ShipDetails } from "./_sections/ShipDetails";
import { ShipRoute } from "./_sections/ShipRoute";
import { ShipSteps } from "./_sections/ShipSteps";
import "./shipping.css";

export const metadata: Metadata = { title: "Shipping & delivery" };

// The delivery fee comes from admin Settings; the rows in "The details" are edited in Admin → Site text → Shipping.
// The dark opening panel shows the route from the store to your door and the fee, then 01 the order steps
// (the same steps the Track order page uses) on the lime panel, then 02 the delivery details as rows.
export default async function ShippingPage() {
  const [rules, { store }] = await Promise.all([getDeliveryRules(), getSiteContent()]);
  // "motion" keeps the animations on even when the device asks for less motion, like the home page (the user asked for this).
  return <div className="ship motion">
    <InfoHero id="ship-title" eyebrow="Help" title="Shipping & delivery" text="What delivery costs, where it goes and how to follow your order."
      after={<a className="ship-next" href="#ship-steps">How it works <i aria-hidden="true">↓</i></a>}>
      <ShipRoute from={store.shortAddress} rules={rules} />
    </InfoHero>
    <ShipSteps />
    <ShipDetails />
  </div>;
}
