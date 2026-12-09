import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { BottleArt, CoilArt, DeviceArt } from "@/components/art";
import { GRAPHITE, LIME, SILVER } from "@/lib/products";
import { getSiteContent } from "@/lib/site-content-server";
import { getShelfCounts } from "../../_home/getShelfCounts";

// The range, in the owner's words: one row per shelf with a live count. On hover the row turns dark and its drawing rises in.
export async function AboutPoints() {
  const [counts, { about }] = await Promise.all([getShelfCounts(), getSiteContent()]);
  const shelves: { title: string; text: string; href: string; count: string; art: ReactNode }[] = [
    { title: "Every device", text: about.devicesText, href: "/devices", count: `${counts.device + counts.disposable} devices`, art: <DeviceArt kind="pod" color={LIME} /> },
    { title: "Every coil", text: about.coilsText, href: "/coils", count: `${counts.coil} coils`, art: <CoilArt color={SILVER} /> },
    { title: "Every flavour", text: about.bottlesText, href: "/bottles", count: `${counts.bottle} bottles`, art: <BottleArt color={GRAPHITE} /> },
  ];
  return <section className="shell about-part about-split" aria-labelledby="about-range-title">
    <div className="about-head"><span className="about-num">03</span><h2 id="about-range-title">What we stock</h2></div>
    <ul className="about-rows about-shelves">
      {shelves.map((shelf, index) => <li key={shelf.title} style={{ "--k": index } as CSSProperties}>
        <Link href={shelf.href} className="about-shelf">
          <span className="about-shelf-art" aria-hidden="true">{shelf.art}</span>
          <span className="about-shelf-copy">
            <h3>{shelf.title}</h3>
            <span>{shelf.text}</span>
          </span>
          <span className="about-shelf-count">{shelf.count}</span>
          <span className="about-shelf-go" aria-hidden="true">→</span>
        </Link>
      </li>)}
    </ul>
  </section>;
}
