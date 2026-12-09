import { getNewArrivals } from "@/lib/product-data";
import { ProductRow } from "./ProductRow";

export async function NewArrivals() {
  return <ProductRow id="new-arrivals" title="New arrivals" href="/deals#new" linkText="See what's new" motion="unbox" items={await getNewArrivals(4)} />;
}
