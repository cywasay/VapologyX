import { createClient } from "@/utils/supabase/client";
import type { Reply, Section } from "../closingApi";

// One day's figures, or several days added up. Worked out in the database (range_figures).
export type Figures = {
  hardware: Section; bottles: Section; coils: Section; online: Section & { count: number };
  cashAdjustment: { sales: number; cost: number; refills: number; taxes: number; bottlesOpened: number };
  salesTotal: number; profit: number; directExpenses: number; writeOffs: number; paidRestock: number;
};
export type DayLine = { section: "hardware" | "adjustment" | "bottles" | "coils" | "online"; time: string; ref: string; name: string; cost: number; sell: number };
export type DayReport = {
  day: string; today: string;
  figures: Figures;
  monthSoFar: Figures;
  drawer: { opening: number; salesByPay: Record<string, number>; refills: number; cashOuts: number; expenses: number; expensesFromDrawer: number; expected: number };
  lines: DayLine[];
  expenses: { id: string; kind: string; amount: number; note: string; fromDrawer: boolean }[];
  cashOuts: { id: string; amount: number; note: string }[];
  stock: { name: string; change: number; reason: "restock" | "writeoff"; note: string; value: number }[];
  closing: { counted: number; expected: number; difference: number; at: string } | null;
  locked: boolean; monthLocked: boolean;
};
export type DaySummary = { day: string; sales: number; profit: number; expenses: number; closed: boolean; locked: boolean; difference: number | null };

async function call<T>(fn: string, args: Record<string, unknown>): Promise<Reply<T>> {
  const { data, error } = await createClient().rpc(fn, args);
  return error ? { ok: false, error: "The daily closing couldn't load. Please try again." } : { ok: true, data: data as T };
}

export const dayApi = {
  report: (day: string) => call<DayReport>("day_report", { p_day: day }),
  month: (day: string) => call<DaySummary[]>("days_report", { p_month: day }),
};
