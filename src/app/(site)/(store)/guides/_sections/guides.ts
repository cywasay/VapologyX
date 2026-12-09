// MOCK: the guide texts are placeholders. Write the real guides before the shop goes live.
// Each guide keeps its id, so links such as /guides#coils still land on it.
export type Guide = { id: string; topic: string; title: string; text: string; link: { href: string; label: string } };

export const GUIDES: Guide[] = [
  { id: "coils", topic: "Choosing", title: "Which coil fits my device?", text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.", link: { href: "/#coil-finder", label: "Use the coil finder" } },
  { id: "order", topic: "Ordering", title: "How to order and follow your order", text: "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.", link: { href: "/track", label: "Track an order" } },
  { id: "choose", topic: "Choosing", title: "Devices or disposables?", text: "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.", link: { href: "/devices", label: "Browse devices" } },
  { id: "care", topic: "Care", title: "Looking after your device", text: "Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.", link: { href: "/faq", label: "Read the questions" } },
];

export const guideNumber = (index: number) => String(index + 1).padStart(2, "0");
