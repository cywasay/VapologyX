import type { Metadata } from "next";
import { DisposableArt } from "@/components/art";
import { PageHead } from "@/components/PageHead";
import { ProductGrid } from "@/components/product/ProductGrid";
import { getDeals, getNewArrivals } from "@/lib/product-data";
import { LIME } from "@/lib/products";

export const metadata: Metadata = { title: "Deals & new arrivals" };

// Deals are products with a "was" price above their price (set in admin → Products). New arrivals are the latest added.
export default async function DealsPage() {
  const [deals, arrivals] = await Promise.all([getDeals(), getNewArrivals(12)]);
  return <>
    <PageHead eyebrow="Shop" title="Deals & new arrivals" text="What is on sale, and what just arrived on the shelves." art={<DisposableArt color={LIME} />}>
      <nav className="tabs page-head-tabs" aria-label="On this page"><a href="#deals">Deals</a><a href="#new">New arrivals</a></nav>
    </PageHead>
    <section id="deals" className="shell page-body" aria-labelledby="deals-title">
      <div className="section-heading"><h2 id="deals-title">Deals</h2></div>
      {deals.length === 0 ? <div className="panel-light deal-empty">
        <h3>No deals right now.</h3>
        <p>Sale prices show up here as soon as we add them. In the meantime, see what just came in.</p>
        <a className="button button-dark" href="#new">See new arrivals</a>
      </div> : <ProductGrid items={deals} />}
    </section>
    <section id="new" className="shell section" aria-labelledby="arrivals-title">
      <div className="section-heading"><h2 id="arrivals-title">New arrivals</h2></div>
      {arrivals.length === 0 ? <p className="brand-empty">Nothing new yet.</p> : <ProductGrid items={arrivals} />}
    </section>
  </>;
}
