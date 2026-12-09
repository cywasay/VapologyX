import Link from "next/link";
import { ProductGrid } from "@/components/product/ProductGrid";
import { getProducts } from "@/lib/product-data";
import { showcaseOrder } from "@/lib/products";
import { Words } from "./Words";

export async function FeaturedDevices() {
  const devices = await getProducts("device", 48);
  return <section className="shell section home-featured is-power" aria-labelledby="featured-devices">
    <div className="section-heading home-heading"><h2 id="featured-devices"><Words text="Featured devices" /></h2><Link className="view-all" href="/devices">View all devices <i aria-hidden="true">→</i></Link></div>
    <ProductGrid items={showcaseOrder(devices.items).slice(0, 4)} />
  </section>;
}
