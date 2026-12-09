import { cacheLife, cacheTag } from "next/cache";
import { PAGE_SIZE, PRODUCT_COLUMNS, type Category, type Product, type ProductPage } from "./products";
import { publicClient } from "@/utils/supabase/public";

// Shop reads are cached and cleared by refreshShop in product-actions.ts whenever an admin saves.
// Changes made straight in the database do not clear this cache. Save a product in the admin, or restart the server.
const products = () => publicClient().from("products").select(PRODUCT_COLUMNS, { count: "exact" }).order("position");

function checked<T>(result: { data: T | null; error: { message: string } | null }) {
  if (result.error) throw new Error(`Couldn't load products: ${result.error.message}`);
  return result.data;
}

export async function getProducts(category: Category, limit = PAGE_SIZE): Promise<ProductPage> {
  "use cache";
  cacheTag("products");
  cacheLife("hours");
  const result = await products().eq("category", category).range(0, limit - 1);
  return { items: (checked(result) ?? []) as unknown as Product[], total: result.count ?? 0 };
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  "use cache";
  cacheTag("products");
  cacheLife("hours");
  return checked(await products().eq("slug", slug).maybeSingle()) as unknown as Product | null;
}

export async function getProductsByIds(ids: string[]): Promise<Product[]> {
  "use cache";
  cacheTag("products");
  cacheLife("hours");
  if (ids.length === 0) return [];
  return (checked(await products().in("id", ids)) ?? []) as unknown as Product[];
}

export async function getCoilsFor(deviceId: string): Promise<Product[]> {
  "use cache";
  cacheTag("products");
  cacheLife("hours");
  return (checked(await products().eq("category", "coil").contains("fits", [deviceId]).limit(PAGE_SIZE)) ?? []) as unknown as Product[];
}

// Every coil that is linked to at least one device. The home page's coil finder works out each device's coils from this one list.
export async function getLinkedCoils(): Promise<Product[]> {
  "use cache";
  cacheTag("products");
  cacheLife("hours");
  return (checked(await products().eq("category", "coil").neq("fits", "{}").limit(200)) ?? []) as unknown as Product[];
}

// Every published product's address and last change, for the sitemap.
export async function getSitemapProducts(): Promise<{ slug: string; updated_at: string }[]> {
  "use cache";
  cacheTag("products");
  cacheLife("hours");
  return (checked(await publicClient().from("products").select("slug,updated_at").eq("is_published", true).order("position").limit(1000)) ?? []) as { slug: string; updated_at: string }[];
}

export async function getTypes(category: Category): Promise<string[]> {
  "use cache";
  cacheTag("products");
  cacheLife("hours");
  const rows = checked(await publicClient().from("products").select("type").eq("category", category).order("type")) ?? [];
  return [...new Set((rows as { type: string }[]).map(row => row.type).filter(Boolean))];
}

export async function getDeviceOptions(): Promise<{ id: string; name: string }[]> {
  "use cache";
  cacheTag("products");
  cacheLife("hours");
  return (checked(await publicClient().from("products").select("id,name").eq("category", "device").order("position")) ?? []) as { id: string; name: string }[];
}

export async function getStaticSlugs(limit: number): Promise<string[]> {
  "use cache";
  cacheTag("products");
  cacheLife("hours");
  const rows = checked(await publicClient().from("products").select("slug").order("position").limit(limit)) ?? [];
  return (rows as { slug: string }[]).map(row => row.slug);
}

// The newest products first, whatever shelf they are on. Shown as "New arrivals".
export async function getNewArrivals(limit = 8): Promise<Product[]> {
  "use cache";
  cacheTag("products");
  cacheLife("hours");
  const result = await publicClient().from("products").select(PRODUCT_COLUMNS).eq("is_published", true).order("created_at", { ascending: false }).limit(limit);
  return (checked(result) ?? []) as unknown as Product[];
}

// Products with a "was" price above the price. Shown as "Deals". Empty until an admin sets a compare price.
export async function getDeals(limit = 48): Promise<Product[]> {
  "use cache";
  cacheTag("products");
  cacheLife("hours");
  const result = await publicClient().from("products").select(PRODUCT_COLUMNS).eq("is_published", true).not("compare_price", "is", null).limit(200);
  const items = (checked(result) ?? []) as unknown as Product[];
  return items.filter(item => item.compare_price != null && item.compare_price > item.price).slice(0, limit);
}

export type Brand = { name: string; count: number };

// The brands behind the devices and coils: the name before " - " in each product name. Names on other shelves are not
// always laid out that way, so only these two shelves are read. Most products first.
export async function getBrands(): Promise<Brand[]> {
  "use cache";
  cacheTag("products");
  cacheLife("hours");
  const rows = checked(await publicClient().from("products").select("name").eq("is_published", true).in("category", ["device", "coil"]).limit(1000)) ?? [];
  const counts = new Map<string, number>();
  for (const row of rows as { name: string }[]) {
    const [brand, rest] = row.name.split(" - ");
    if (!rest || !brand.trim()) continue;
    counts.set(brand.trim(), (counts.get(brand.trim()) ?? 0) + 1);
  }
  return [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}
