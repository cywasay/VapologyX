import Link from "next/link";
import { CoilArt } from "@/components/art";
import { LIME } from "@/lib/products";
import { type Guide } from "./guides";

// The first guide, large: a dark tile with the coil drawing on the left, the guide on a white panel.
export function GuideFeature({ guide }: { guide: Guide }) {
  return <section className="shell guides-part" aria-labelledby={`${guide.id}-title`}>
    <article id={guide.id} className="guides-feature">
      <div className="guides-feature-art" aria-hidden="true"><CoilArt color={LIME} /></div>
      <div className="guides-feature-copy">
        <div className="guides-meta"><span className="guides-num">01</span><span className="guides-topic">Featured · {guide.topic}</span></div>
        <h2 id={`${guide.id}-title`}>{guide.title}</h2>
        <p>{guide.text}</p>
        <Link className="button button-primary guides-feature-link" href={guide.link.href} prefetch={false}>{guide.link.label} <i aria-hidden="true">→</i></Link>
      </div>
    </article>
  </section>;
}
