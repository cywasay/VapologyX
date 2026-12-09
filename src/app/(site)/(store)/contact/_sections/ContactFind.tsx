import { getSiteContent } from "@/lib/site-content-server";
import { StoreMap } from "../../_home/StoreMap";

// The right-hand side of the white panel: the shop on the map, then the full address and opening hours.
export async function ContactFind() {
  const { store } = await getSiteContent();
  return <div className="contact-find">
    <StoreMap />
    <dl className="contact-facts">
      <div><dt>Address</dt><dd>{store.address}</dd></div>
      <div><dt>Hours</dt><dd>{store.hours}<small>{store.hoursNote}</small></dd></div>
    </dl>
  </div>;
}
