import { getProducts } from "@/lib/product-data";
import { showcaseOrder } from "@/lib/products";
import { ProductRow } from "./ProductRow";

export async function DisposablesRow() {
  const shelf = await getProducts("disposable", 48);
  return <ProductRow id="featured-disposables" title="Disposables" href="/disposables" linkText="View all disposables" motion="puff" items={showcaseOrder(shelf.items)} />;
}
