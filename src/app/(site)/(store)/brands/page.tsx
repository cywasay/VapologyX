import type { Metadata } from "next";
import { DeviceArt } from "@/components/art";
import { BrandTiles } from "@/components/BrandTiles";
import { PageHead } from "@/components/PageHead";
import { getBrands } from "@/lib/product-data";
import { LIME } from "@/lib/products";

export const metadata: Metadata = { title: "Brands" };

// The brands behind our devices and coils. Each opens a search for that brand.
export default async function BrandsPage() {
  const brands = await getBrands();
  const art = <div className="art-trio"><DeviceArt kind="pod" color={LIME} /><DeviceArt kind="box" color={LIME} /><DeviceArt kind="pen" color={LIME} /></div>;
  return <>
    <PageHead eyebrow="Shop" title="Brands we stock" text="Pick a brand to see everything we have from it." art={art} />
    <section className="shell page-body" aria-label="Brands">
      {brands.length === 0 ? <p className="brand-empty">Lorem ipsum dolor sit amet. Our brands will be listed here soon.</p> : <BrandTiles brands={brands} />}
    </section>
  </>;
}
