// Three quick facts under a page head, on lime, dark and white tiles: a small label, the fact, and a line of detail.
export function FactTiles({ label, facts }: { label: string; facts: { label: string; value: string; note: string }[] }) {
  return <section className="shell page-body" aria-label={label}>
    <ul className="fact-tiles">
      {facts.map(fact => <li key={fact.label}><span>{fact.label}</span><b>{fact.value}</b><small>{fact.note}</small></li>)}
    </ul>
  </section>;
}
