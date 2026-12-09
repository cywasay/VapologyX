// Official brand logos, downloaded from each brand's own website into public/brands (December 2026).
// The key is the brand name as it appears before " - " in product names, lowercased with spaces removed.
// A brand without an entry shows its name as a wordmark instead (SMOK and Pava have no usable logo file).
export type BrandLogo = { src: string; width: number; height: number };

const LOGOS: Record<string, BrandLogo> = {
  uwell: { src: "/brands/uwell.svg", width: 144, height: 30 },
  oxva: { src: "/brands/oxva.svg", width: 726, height: 107 },
  vaporesso: { src: "/brands/vaporesso.svg", width: 127, height: 23 },
  voopoo: { src: "/brands/voopoo.png", width: 150, height: 24 },
  geekvape: { src: "/brands/geekvape.webp", width: 2128, height: 249 },
};

export function brandLogo(name: string): BrandLogo | null {
  return LOGOS[name.toLowerCase().replace(/\s+/g, "")] ?? null;
}
