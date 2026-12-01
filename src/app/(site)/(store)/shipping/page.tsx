import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { PolicyList } from "@/components/PolicyList";
import { money } from "@/lib/products";
import { fill } from "@/lib/site-content";
import { getSiteContent } from "@/lib/site-content-server";
import { getDeliveryRules } from "@/lib/store-settings";

export const metadata: Metadata = { title: "Shipping & delivery" };

// The delivery fee comes from admin Settings; the rest is edited in Admin → Site text → Shipping.
export default async function ShippingPage() {
  const [{ fee, freeFrom }, { shipping, store }] = await Promise.all([getDeliveryRules(), getSiteContent()]);
  const sections = [
    { title: "Delivery fee", text: `Delivery is ${money(fee)}. Orders of ${money(freeFrom)} or more are delivered free.` },
    ...shipping.sections.map(section => ({ title: fill(section.title, store), text: fill(section.text, store) })),
  ];
  return <>
    <PageHead eyebrow="Help" title="Shipping & delivery" text="What delivery costs, where it goes and how to follow your order." />
    <PolicyList label="Shipping and delivery" sections={sections} />
  </>;
}
