import type { Metadata } from "next";
import { Bricolage_Grotesque, Geist } from "next/font/google";
import { siteUrl } from "@/lib/site-url";
import { BRAND, MINIMUM_AGE } from "@/lib/products";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

// Only the VapologyX logo text uses Bricolage, to match the official logo.
const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  axes: ["opsz"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: `${BRAND} | Devices, Disposables, Bottles & Coils`, template: `%s | ${BRAND}` },
  description: `Demo storefront for adults ${MINIMUM_AGE}+. Sample products only.`,
  openGraph: { siteName: BRAND, type: "website" },
  // Still a demo, so search engines are told to stay away. Remove this line when the shop goes live.
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // data-scroll-behavior: links inside a page still scroll smoothly, but moving to another page jumps straight to its top.
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geist.variable} ${bricolage.variable} h-full antialiased`}
    >
      <body className="min-h-full">{children}</body>
    </html>
  );
}
