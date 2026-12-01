import { RichText } from "./RichText";

// A numbered list of short sections, used by the privacy, shipping and terms pages. [words](/page) in a text becomes a link.
export function PolicyList({ label, sections }: { label: string; sections: { title: string; text: string }[] }) {
  return <section className="shell page-body" aria-label={label}>
    <ol className="panel-light terms">
      {sections.map((section, index) => <li key={index}><h2>{section.title}</h2><p><RichText text={section.text} /></p></li>)}
    </ol>
  </section>;
}
