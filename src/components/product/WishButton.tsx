"use client";

import { useAccount } from "@/components/store/account-context";

// The wishlist heart. Logged-out visitors are taken to log in first.
export function WishButton({ productId, name, wide = false }: { productId: string; name: string; wide?: boolean }) {
  const { wished, toggleWish } = useAccount();
  const saved = wished.has(productId);
  return <button type="button" className={`wish-button ${wide ? "is-wide" : ""} ${saved ? "is-saved" : ""}`} aria-pressed={saved}
    aria-label={wide ? undefined : saved ? `Remove ${name} from your wishlist` : `Save ${name} to your wishlist`}
    onClick={() => toggleWish(productId)}>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.4-9.2-9.3C1.7 8 3.7 4.5 7.2 4.5c2 0 3.6 1.1 4.8 2.8 1.2-1.7 2.8-2.8 4.8-2.8 3.5 0 5.5 3.5 4.4 6.7-1.7 4.9-9.2 9.3-9.2 9.3Z" /></svg>
    {wide && <span>{saved ? "Saved to wishlist" : "Save to wishlist"}</span>}
  </button>;
}
