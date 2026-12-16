import { money } from "@/lib/products";

// Whole rupees, with a minus sign when below zero.
export const rs = (value: number) => `${value < 0 ? "−" : ""}${money(Math.abs(Math.round(value)))}`;

// Today in the shop's own time zone, as YYYY-MM-DD.
export const shopToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi" }).format(new Date());

export const shiftDay = (day: string, by: number) => {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + by);
  return date.toISOString().slice(0, 10);
};

export const dayName = (day: string) => new Date(`${day}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
