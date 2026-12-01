"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Loader } from "@/components/loader/Loader";
import { ProductGrid } from "@/components/product/ProductGrid";
import { useAccount } from "@/components/store/account-context";
import { PRODUCT_COLUMNS, type Product } from "@/lib/products";
import { publicClient } from "@/utils/supabase/public";

// Saved products, newest first. Taking the heart off a card removes it straight away.
export function WishlistTab() {
  const { wished } = useAccount();
  const ids = [...wished];
  const key = ids.join(",");
  const [products, setProducts] = useState<Map<string, Product> | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const wanted = key ? key.split(",") : [];
    if (wanted.length === 0) return;
    let live = true;
    publicClient().from("products").select(PRODUCT_COLUMNS).in("id", wanted).eq("is_published", true).then(({ data, error }) => {
      if (!live) return;
      if (error) setFailed(true);
      else setProducts(current => {
        const all = new Map(current);
        for (const product of (data ?? []) as unknown as Product[]) all.set(product.id, product);
        return all;
      });
    });
    return () => { live = false; };
  }, [key]);

  if (failed) return <p className="flow-error" role="alert">We couldn&apos;t load your wishlist. Please refresh the page.</p>;
  if (!products && ids.length > 0) return <Loader label="Loading your wishlist" />;
  const items = ids.map(id => products?.get(id)).filter((item): item is Product => Boolean(item));
  if (items.length === 0) return <div className="flow-empty panel-light">
    <h2>Your wishlist is empty.</h2>
    <p>Tap the heart on any product to save it here for later.</p>
    <Link className="button button-primary" href="/devices">Browse devices</Link>
  </div>;
  return <ProductGrid items={items} />;
}
