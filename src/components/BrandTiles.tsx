import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { brandLogo } from "@/lib/brand-logos";
import type { Brand } from "@/lib/product-data";

// Brand tiles: the brand's own logo in its original colors (or its name as a wordmark when we have no logo file),
// then how many products we have. Each opens a search for that brand. Used by the home row and the Brands page.
// `more` adds a last lime tile that links on. --k is each tile's place in the row, which the entrance uses to stagger.
export function BrandTiles({ brands, className = "", more }: { brands: Brand[]; className?: string; more?: { href: string; label: string; note: string } }) {
  return <ul className={`brand-grid ${className}`}>
    {brands.map((brand, index) => {
      const logo = brandLogo(brand.name);
      return <li key={brand.name} style={{ "--k": index } as CSSProperties}>
        <Link href={`/search?q=${encodeURIComponent(brand.name)}`} prefetch={false}>
          <span className="brand-mark">
            {logo ? <Image src={logo.src} width={logo.width} height={logo.height} alt={brand.name} unoptimized />
              : <b className="brand-wordmark">{brand.name}</b>}
          </span>
          <span className="brand-count"><small>{brand.count} {brand.count === 1 ? "product" : "products"}</small><i aria-hidden="true">→</i></span>
        </Link>
      </li>;
    })}
    {more && <li className="is-more" style={{ "--k": brands.length } as CSSProperties}>
      <Link href={more.href}>
        <span className="brand-mark"><b className="brand-wordmark">{more.label}</b></span>
        <span className="brand-count"><small>{more.note}</small><i aria-hidden="true">→</i></span>
      </Link>
    </li>}
  </ul>;
}
