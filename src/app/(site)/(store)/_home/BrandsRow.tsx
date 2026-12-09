import Link from "next/link";
import { BrandTiles } from "@/components/BrandTiles";
import { getBrands } from "@/lib/product-data";
import { Words } from "./Words";

// The brands we stock, top seven by number of products, then a lime tile to see them all. On phones the row swipes.
// The tiles flip down one after another like a departure board as the row scrolls in (home-motion.css).
export async function BrandsRow() {
  const all = await getBrands();
  if (all.length === 0) return null;
  return <section className="shell section home-brands" aria-labelledby="home-brands">
    <div className="section-heading home-heading"><h2 id="home-brands"><Words text="Brands we stock" /></h2><Link className="view-all" href="/brands">All brands <i aria-hidden="true">→</i></Link></div>
    <BrandTiles brands={all.slice(0, 7)} className="is-row" more={{ href: "/brands", label: "All brands", note: `See all ${all.length}` }} />
  </section>;
}
