import type { ReactNode } from "react";
import { AccountProvider } from "@/components/store/account-context";
import { ButtonOrigin } from "@/components/store/ButtonOrigin";
import { DeliveryProvider } from "@/components/store/delivery-context";
import { StoreProvider } from "@/components/store/store-context";
import { StoreTextProvider } from "@/components/store/store-text-context";
import { getSiteContent } from "@/lib/site-content-server";
import { getDeliveryRules } from "@/lib/store-settings";
import { CartDrawer } from "./_shell/CartDrawer";
import { CartToast } from "./_shell/CartToast";
import { Footer } from "./_shell/Footer";
import { Header } from "./_shell/Header";
import { NoticeBar } from "./_shell/NoticeBar";
import { SearchDialog } from "./_shell/SearchDialog";
import { ScrollReveal } from "./_shell/ScrollReveal";
import { SmoothScroll } from "./_shell/SmoothScroll";

// The frame shared by every shop page: header, footer, and the cart and search windows.
export default async function StoreLayout({ children }: { children: ReactNode }) {
  const [rules, { store }] = await Promise.all([getDeliveryRules(), getSiteContent()]);
  return <DeliveryProvider rules={rules}><StoreTextProvider store={store}><StoreProvider><AccountProvider>
    <div className="store-frame">
      <a className="skip-link" href="#main">Skip to content</a>
      <NoticeBar />
      <Header />
      <main id="main" tabIndex={-1} className="store-main">{children}</main>
      <Footer />
    </div>
    <ButtonOrigin />
    <CartToast />
    <CartDrawer />
    <SearchDialog />
    <SmoothScroll />
    <ScrollReveal />
  </AccountProvider></StoreProvider></StoreTextProvider></DeliveryProvider>;
}
