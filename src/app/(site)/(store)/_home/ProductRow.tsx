import Link from "next/link";
import { ProductGrid } from "@/components/product/ProductGrid";
import type { Product } from "@/lib/products";
import { Words } from "./Words";

// How a row's cards come in, each acting out its shelf (home-motion.css): devices power on, new arrivals unbox,
// deals drop in, disposables puff out of vapor, bottles fill with liquid, coils heat up.
export type RowMotion = "power" | "unbox" | "drop" | "puff" | "pour" | "heat";

// A titled row of up to four products, in the same style as Featured devices. Left out when there is nothing to show.
export function ProductRow({ id, title, href, linkText, items, motion }: { id: string; title: string; href: string; linkText: string; items: Product[]; motion: RowMotion }) {
  if (items.length === 0) return null;
  return <section className={`shell section home-featured is-${motion}`} aria-labelledby={id}>
    <div className="section-heading home-heading"><h2 id={id}><Words text={title} /></h2><Link className="view-all" href={href}>{linkText} <i aria-hidden="true">→</i></Link></div>
    <ProductGrid items={items.slice(0, 4)} />
  </section>;
}
