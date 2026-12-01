"use client";

import { storeLinks } from "@/lib/site-content";
import { useShopDetails } from "./store/store-text-context";

// Address, hours and phone, as saved in Admin → Site text. Used on the home page, Contact and the checkout pickup box.
export function StoreDetails() {
  const store = useShopDetails();
  const links = storeLinks(store);
  return <dl className="store-details">
    <div><dt>Address</dt><dd>{store.address}<br /><a href={store.mapLink} target="_blank" rel="noopener noreferrer">Open in Google Maps</a></dd></div>
    <div><dt>Hours</dt><dd>{store.hours}<br /><small>{store.hoursNote}</small></dd></div>
    <div><dt>Contact</dt><dd><a href={links.phoneLink}>{store.phone}</a>{links.whatsappLink && <> · <a href={links.whatsappLink} target="_blank" rel="noopener noreferrer">WhatsApp</a></>}</dd></div>
  </dl>;
}
