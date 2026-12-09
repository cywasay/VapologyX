import { CategoryRail } from "./CategoryRail";
import { getShelfCounts } from "./getShelfCounts";
import { Words } from "./Words";

export async function Shelves() {
  const counts = await getShelfCounts();
  return <section className="shell section home-shelves" aria-labelledby="shelves-title">
    <div className="section-heading home-heading"><h2 id="shelves-title"><Words text="Pick a shelf." /></h2><p>Everything in the store sits on one of these four.</p></div>
    <CategoryRail counts={counts} />
  </section>;
}
