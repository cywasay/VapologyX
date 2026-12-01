// The shop's own words: store details, home headlines, About, FAQ, Shipping, Terms, Privacy and Contact.
// Admins change them in Admin → Site text (table site_content, one row per part). These defaults are the original text,
// used when nothing is saved, and for any field a saved row is missing, so a bad or half-saved row never blanks a page.
//
// In any text: {phone} becomes the store phone, {age} the minimum age, and [words](/page) a link to a page of this site.
// In the About story: {products} becomes the live number of products.
import { MINIMUM_AGE } from "./products";
import { waNumber } from "./whatsapp";

export type Section = { title: string; text: string };
export type StoryStep = { year: string; title: string; text: string };
export type Question = { q: string; a: string };

export type StoreText = { address: string; shortAddress: string; hours: string; hoursDays: string; hoursTime: string; hoursNote: string; phone: string; mapLink: string };
export type HomeText = { heroLines: string[]; heroText: string; visitTitle: string; visitText: string };
export type AboutText = { title: string; text: string; story: StoryStep[]; values: Section[]; devicesText: string; coilsText: string; bottlesText: string };
export type SiteContent = {
  store: StoreText;
  home: HomeText;
  about: AboutText;
  faq: { items: Question[] };
  shipping: { sections: Section[] };
  terms: { sections: Section[] };
  privacy: { sections: Section[] };
  contact: { text: string };
};
export type ContentKey = keyof SiteContent;
export const CONTENT_KEYS: ContentKey[] = ["store", "home", "about", "faq", "shipping", "terms", "privacy", "contact"];

export const DEFAULT_CONTENT: SiteContent = {
  store: {
    address: "Shop No. UG-06, Atrium Plaza, Talha Road, Zaraj Housing Society, Islamabad",
    shortAddress: "Atrium Plaza, Zaraj",
    hours: "Open 7 days a week, about 11:00 AM to 11:00 PM",
    hoursDays: "7 days a week",
    hoursTime: "About 11:00 AM to 11:00 PM",
    hoursNote: "Times may change slightly in summer and winter.",
    phone: "0310 1550635",
    mapLink: "https://share.google/oDdeoPXlmd19LPZyu",
  },
  home: {
    heroLines: ["Every device.", "Every coil.", "Every flavor."],
    heroText: "Your trusted destination for quality vaping devices, pods, coils and a wide variety of flavours. Find everything you need under one roof.",
    visitTitle: "Come see every shelf in person.",
    visitText: "Get personal advice and product recommendations based on what you like, so you can explore our range with confidence.",
  },
  about: {
    title: "Genuine products, honest advice.",
    text: "VapologyX opened in 2024, built on our owner's experience in vaping since 2015. Seeing more and more fake and unreliable products in the market, we set out to make a store you can trust: genuine products, real product knowledge, and personal advice based on what you need.",
    story: [
      { year: "2015", title: "It started as a customer", text: "Our owner began vaping and spent years learning the products first-hand: what works, what lasts, and what doesn't." },
      { year: "2024", title: "VapologyX opens", text: "Fake and unreliable products were everywhere, so we opened a store in Islamabad that sells only genuine ones." },
      { year: "Today", title: "{products} products, 4 shelves", text: "Devices, disposables, bottles and coils, with help choosing what fits you." },
    ],
    values: [
      { title: "Genuine products only", text: "No copies, no guesswork. Everything on our shelves is the real thing." },
      { title: "Real product knowledge", text: "We have used these products for years, so we can tell you how they actually perform." },
      { title: "Advice that fits you", text: "Tell us what you like and we'll recommend devices, coils and flavours to match." },
    ],
    devicesText: "Refillable pod systems, rechargeable devices and disposables.",
    coilsText: "Different coil options, and help choosing the right coil for your device.",
    bottlesText: "Fruit, ice, menthol, dessert and tobacco flavours, in different brands and nicotine strengths.",
  },
  faq: {
    items: [
      { q: "Who can buy here?", a: "This shop is for adults aged {age} and over. We check ID in the store." },
      { q: "Where do you deliver, and how fast?", a: "Islamabad and Rawalpindi in about 1 day (Bykea or inDrive). Other cities in about 2–3 working days (TCS or Leopards Courier)." },
      { q: "How do I order?", a: "Add what you want to your cart, go to checkout, and fill in your details. We message you to confirm." },
      { q: "How do I follow my order?", a: "Open [Track order](/track) and enter your order number and the mobile number you ordered with." },
      { q: "How can I pay?", a: "In cash when your order arrives or when you collect it, or by bank transfer. We send the bank account details after you order." },
      { q: "Which coils fit my device?", a: "Use the coil finder on the [home page](/#coil-finder), or open a device and look for its compatible coils." },
      { q: "How do Loyalty Club points work?", a: "Give your mobile number at the counter, or order online, and you earn 1 point for every Rs 100 spent on full-price items. Once you have 1,000 points you can use them for up to 20% of a bill (1 point = Rs 1). Shop and online points are kept separate. Points last 12 months. Your online balance shows on the Track order page, and your shop balance on your receipt." },
      { q: "Can I pick my order up?", a: "Yes. Choose pickup at checkout. It is always free, and we message you when it is ready." },
      { q: "What if something is wrong with my order?", a: "Please [contact the store](/contact) with your order number. We don't accept returns or exchanges, but we look at every damaged or faulty item case by case. Any approved refund is given as store credit." },
    ],
  },
  shipping: {
    sections: [
      { title: "Pick up from the store", text: "Picking up from the store is always free. Choose pickup at checkout and we message you when your order is ready to collect." },
      { title: "Where we deliver", text: "Islamabad and Rawalpindi by Bykea or inDrive. Every other city in Pakistan by TCS or Leopards Courier." },
      { title: "How long it takes", text: "About 1 day in Islamabad and Rawalpindi, and about 2–3 working days to other cities. We confirm every order by WhatsApp or phone call before we send it." },
      { title: "Paying", text: "Pay in cash when your order arrives or when you collect it, or by bank transfer. For a transfer we send you the bank account details after you order." },
      { title: "Returns", text: "We don't accept returns or exchanges. If something arrives damaged or faulty, contact us and we'll look at each case. Any approved refund is given as store credit." },
      { title: "Tracking", text: "Use your order number and mobile number on the Track order page to see where your order is." },
    ],
  },
  terms: {
    sections: [
      { title: "Age requirement", text: "This site is for adults aged {age} and over. ID is checked in the store." },
      { title: "Orders and payment", text: "Every order is confirmed by WhatsApp or phone call before it is sent. You can pay in cash on delivery or pickup, or by bank transfer; bank details are sent after you order." },
      { title: "Delivery", text: "Islamabad and Rawalpindi by Bykea or inDrive (about 1 day). Other cities by TCS or Leopards Courier (about 2–3 working days). Normal parcel delivery terms apply." },
      { title: "Returns and refunds", text: "We don't accept returns or exchanges. Damaged or faulty items are reviewed case by case. Any approved refund is given as store credit." },
      { title: "Loyalty Club", text: "Give your mobile number in the shop or order online to collect VapologyX Loyalty Club points: 1 point for every Rs 100 paid on full-price items (not discounted or sale items, refills or delivery). 1 point = Rs 1. Points can be used once you have 1,000, for up to 20% of a bill. Shop points and online points are separate and can't be combined. Online points are added when your order is delivered. Points expire 12 months after they are earned, have no cash value, and the rules may change with notice." },
      { title: "Privacy", text: "We keep your name, number, address and order details to confirm and deliver your order, and share them only with the delivery service. Order records are kept for 1 year. See the Privacy page for more." },
      { title: "Contact", text: "Questions about these terms? Call or WhatsApp us on {phone}." },
    ],
  },
  privacy: {
    sections: [
      { title: "What we collect", text: "When you place an order we keep your name, mobile number, delivery address and any note you add. Your email is kept only if you give it." },
      { title: "Why we keep it", text: "To confirm and deliver your order, to contact you about it, and to let you track it with your order number and mobile number." },
      { title: "Your account", text: "If you create an account we keep your email, and the name, mobile number, saved addresses and wishlist you add, so you can see your orders and check out faster. You can change these in My account." },
      { title: "Loyalty Club", text: "If you join the Loyalty Club we keep your mobile number, your name if you give it, and your points history, so we can add and use your points. It is used only for the Loyalty Club and your orders." },
      { title: "Your cart", text: "Your cart is saved in your own browser, on your own device. It is not sent to us until you place an order." },
      { title: "Who can see it", text: "Only the store team can see orders. We do not sell your details. To deliver your order we share your name, number and address with the delivery service used for your area: Bykea, inDrive, TCS or Leopards Courier." },
      { title: "Your choices", text: "You can ask us to correct or remove your details by contacting the store. Order records are kept for 1 year." },
      { title: "Contact", text: "For any question about your personal details, call or WhatsApp us on {phone}." },
    ],
  },
  contact: {
    text: "WhatsApp or call us for quick help, or visit us at Atrium Plaza, Zaraj Housing Society, Islamabad.",
  },
};

// Longest text an admin can type in each kind of field, and the most rows in a list. The editor and merge both use them.
export const LIMITS = { line: 160, text: 1200, list: 30 };

const isText = (value: unknown, max: number): value is string => typeof value === "string" && value.trim().length > 0 && value.length <= max;
const text = (saved: unknown, fallback: string, max = LIMITS.text) => isText(saved, max) ? saved.trim() : fallback;

// A saved list replaces the default only when it is a list of complete rows (every field filled in).
function list<T extends Record<string, string>>(saved: unknown, fallback: T[], fields: (keyof T)[]): T[] {
  if (!Array.isArray(saved) || saved.length === 0 || saved.length > LIMITS.list) return fallback;
  const rows = saved.filter((row): row is T => typeof row === "object" && row !== null && fields.every(field => isText((row as T)[field], LIMITS.text)));
  return rows.length === saved.length ? rows.map(row => Object.fromEntries(fields.map(field => [field, row[field].trim()])) as T) : fallback;
}

type Raw = Partial<Record<ContentKey, Record<string, unknown>>>;

// Saved rows on top of the defaults, field by field.
export function mergeContent(saved: Raw): SiteContent {
  const d = DEFAULT_CONTENT;
  const s = (key: ContentKey) => saved[key] ?? {};
  const store = s("store"), home = s("home"), about = s("about");
  const lines = Array.isArray(home.heroLines) && home.heroLines.length === 3 && home.heroLines.every(line => isText(line, LIMITS.line)) ? (home.heroLines as string[]).map(line => line.trim()) : d.home.heroLines;
  return {
    store: {
      address: text(store.address, d.store.address, LIMITS.line),
      shortAddress: text(store.shortAddress, d.store.shortAddress, LIMITS.line),
      hours: text(store.hours, d.store.hours, LIMITS.line),
      hoursDays: text(store.hoursDays, d.store.hoursDays, LIMITS.line),
      hoursTime: text(store.hoursTime, d.store.hoursTime, LIMITS.line),
      hoursNote: text(store.hoursNote, d.store.hoursNote, LIMITS.line),
      phone: text(store.phone, d.store.phone, LIMITS.line),
      mapLink: isText(store.mapLink, 500) && /^https:\/\//.test(store.mapLink) ? store.mapLink.trim() : d.store.mapLink,
    },
    home: {
      heroLines: lines,
      heroText: text(home.heroText, d.home.heroText),
      visitTitle: text(home.visitTitle, d.home.visitTitle, LIMITS.line),
      visitText: text(home.visitText, d.home.visitText),
    },
    about: {
      title: text(about.title, d.about.title, LIMITS.line),
      text: text(about.text, d.about.text),
      story: list(about.story, d.about.story, ["year", "title", "text"]),
      values: list(about.values, d.about.values, ["title", "text"]),
      devicesText: text(about.devicesText, d.about.devicesText),
      coilsText: text(about.coilsText, d.about.coilsText),
      bottlesText: text(about.bottlesText, d.about.bottlesText),
    },
    faq: { items: list(s("faq").items, d.faq.items, ["q", "a"]) },
    shipping: { sections: list(s("shipping").sections, d.shipping.sections, ["title", "text"]) },
    terms: { sections: list(s("terms").sections, d.terms.sections, ["title", "text"]) },
    privacy: { sections: list(s("privacy").sections, d.privacy.sections, ["title", "text"]) },
    contact: { text: text(s("contact").text, d.contact.text) },
  };
}

// Call and WhatsApp links made from the phone number, so changing the number changes every link.
export function storeLinks(store: StoreText) {
  const mobile = waNumber(store.phone);
  const digits = store.phone.replace(/[^\d+]/g, "");
  return {
    phoneLink: `tel:${mobile ? `+${mobile}` : digits}`,
    whatsappLink: mobile ? `https://wa.me/${mobile}` : null,
  };
}

// Fills {phone}, {age} and {products} in a text.
export function fill(value: string, store: StoreText, extra: Record<string, string | number> = {}) {
  const vars: Record<string, string | number> = { phone: store.phone, age: MINIMUM_AGE, ...extra };
  return value.replace(/\{(\w+)\}/g, (match, name: string) => name in vars ? String(vars[name]) : match);
}
