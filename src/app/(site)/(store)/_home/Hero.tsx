import Link from "next/link";
import { SearchGlyph } from "@/components/art";
import { BRAND, MINIMUM_AGE, shelves } from "@/lib/products";
import { getSiteContent } from "@/lib/site-content-server";
import { CountUp } from "./CountUp";
import { getShelfCounts } from "./getShelfCounts";
import { HeroStage } from "./HeroStage";

export async function Hero() {
  const [counts, { home }] = await Promise.all([getShelfCounts(), getSiteContent()]);
  const [first, second, third] = home.heroLines;
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
  return <section className="shell home-hero" aria-labelledby="hero-title">
    <div className="home-hero-panel">
      <div className="home-hero-copy">
        <span className="home-chip"><i aria-hidden="true" />The {BRAND} flagship store</span>
        <h1 id="hero-title" className="home-title"><span><span>{first}</span></span><span><span>{second}</span></span><span><span><em>{third}</em></span></span></h1>
        <p>{home.heroText}</p>
        <div className="hero-actions">
          <Link className="button button-lime" href="/devices">Shop devices</Link>
          <Link className="button button-outline" href="/contact">Visit the store</Link>
        </div>
        <dl className="home-stats">
          <div><dt>Products</dt><dd><CountUp value={total} /></dd></div>
          <div><dt>Shelves</dt><dd>{shelves.length}</dd></div>
          <div><dt>Adults only</dt><dd>{MINIMUM_AGE}+</dd></div>
        </dl>
      </div>
      <HeroStage counts={counts} />
      <div className="phone-only home-quick-shop">
        <form action="/search" method="get" role="search" className="home-quick-search">
          <input type="search" name="q" placeholder="Search products" aria-label="Search products" enterKeyHint="search" maxLength={80} required />
          <button type="submit" aria-label="Submit product search"><SearchGlyph /></button>
        </form>
        <nav aria-label="Shop by category">
          {shelves.map(shelf => <Link key={shelf.href} href={shelf.href} prefetch={false}>{shelf.name}</Link>)}
        </nav>
        {counts.device > 0 && <a className="home-quick-coil" href="#coil-finder">Find my coil <span aria-hidden="true">↗</span></a>}
      </div>
    </div>
  </section>;
}
