import { getDeals } from "@/lib/product-data";
import { ProductRow } from "./ProductRow";

// Only shows when at least one product has a "was" price above its price.
export async function Deals() {
  return <ProductRow id="home-deals" title="Deals" href="/deals" linkText="All deals" motion="drop" items={await getDeals(4)} />;
}
