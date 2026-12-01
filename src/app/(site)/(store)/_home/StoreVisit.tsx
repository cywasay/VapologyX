import Link from "next/link";
import { StoreDetails } from "@/components/StoreDetails";
import { getSiteContent } from "@/lib/site-content-server";
import { StoreMap } from "./StoreMap";
import { VisitPanel } from "./VisitPanel";

export async function StoreVisit() {
  const { home } = await getSiteContent();
  return <section className="shell home-visit" aria-labelledby="visit-title">
    <VisitPanel>
      <div className="home-visit-copy">
        <span className="home-chip is-light">Flagship store</span>
        <h2 id="visit-title">{home.visitTitle}</h2>
        <p>{home.visitText}</p>
        <Link className="button button-dark" href="/contact">Contact the store</Link>
      </div>
      <StoreMap />
      <StoreDetails />
    </VisitPanel>
  </section>;
}
