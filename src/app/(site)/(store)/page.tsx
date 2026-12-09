import { BrandsRow } from "./_home/BrandsRow";
import { CoilFinderSection } from "./_home/CoilFinderSection";
import { CoilsRow } from "./_home/CoilsRow";
import { Deals } from "./_home/Deals";
import { DisposablesRow } from "./_home/DisposablesRow";
import { FaqTeaser } from "./_home/FaqTeaser";
import { FeaturedDevices } from "./_home/FeaturedDevices";
import { Hero } from "./_home/Hero";
import { HomeMotion } from "./_home/HomeMotion";
import { HomePayment } from "./_home/HomePayment";
import { HomePerks } from "./_home/HomePerks";
import { HowItWorks } from "./_home/HowItWorks";
import { LoyaltyBanner } from "./_home/LoyaltyBanner";
import { NewArrivals } from "./_home/NewArrivals";
import { PopularBottles } from "./_home/PopularBottles";
import { Reviews } from "./_home/Reviews";
import { Shelves } from "./_home/Shelves";
import { StoreVisit } from "./_home/StoreVisit";
import { WhyUs } from "./_home/WhyUs";

// The landing page: each part is its own section, shown in this order.
export default function Home() {
  return <HomeMotion>
    <Hero />
    <HomePerks />
    <Shelves />
    <FeaturedDevices />
    <NewArrivals />
    <Deals />
    <CoilFinderSection />
    <DisposablesRow />
    <PopularBottles />
    <CoilsRow />
    <BrandsRow />
    <HowItWorks />
    <HomePayment />
    <WhyUs />
    <LoyaltyBanner />
    <Reviews />
    <FaqTeaser />
    <StoreVisit />
  </HomeMotion>;
}
