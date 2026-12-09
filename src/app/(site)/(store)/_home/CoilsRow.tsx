import { getProducts } from "@/lib/product-data";
import { showcaseOrder } from "@/lib/products";
import { ProductRow } from "./ProductRow";

export async function CoilsRow() {
  const shelf = await getProducts("coil", 48);
  return <ProductRow id="featured-coils" title="Popular coils" href="/coils" linkText="View all coils" motion="heat" items={showcaseOrder(shelf.items)} />;
}
