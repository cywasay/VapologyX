import { createClient } from "@/utils/supabase/client";

export type Supplier = { id: string; name: string; phone: string; notes: string };
export type SupplierRow = Supplier & { deliveries: number; units: number; last: string | null };
export type SupplierDraft = Omit<Supplier, "id">;
export type Reply<T> = { ok: true; data: T } | { ok: false; error: string };

// Short, plain errors for the few ways a save can be refused.
function friendly(error: { code?: string; message: string }) {
  if (error.code === "23505") return "A supplier with that name is already on the list.";
  if (error.code === "23514") return "Check the details: name up to 80 letters, phone only numbers, spaces, + ( ) and -.";
  return "Something went wrong. Please try again.";
}

export const PHONE = /^[0-9+ ()-]{0,30}$/;

export const suppliersApi = {
  // Every supplier with how many deliveries, units and the last delivery date.
  async list(): Promise<Reply<SupplierRow[]>> {
    const { data, error } = await createClient().rpc("admin_suppliers");
    return error ? { ok: false, error: friendly(error) } : { ok: true, data: (data ?? []) as SupplierRow[] };
  },
  // Just id and name, for the picker in Add stock.
  async names(): Promise<Reply<Pick<Supplier, "id" | "name">[]>> {
    const { data, error } = await createClient().from("suppliers").select("id,name").order("name");
    return error ? { ok: false, error: friendly(error) } : { ok: true, data: data ?? [] };
  },
  async save(id: string | null, draft: SupplierDraft): Promise<Reply<null>> {
    const table = createClient().from("suppliers");
    const { error } = id ? await table.update(draft).eq("id", id) : await table.insert(draft);
    return error ? { ok: false, error: friendly(error) } : { ok: true, data: null };
  },
  async remove(id: string): Promise<Reply<null>> {
    const { error } = await createClient().from("suppliers").delete().eq("id", id);
    return error ? { ok: false, error: friendly(error) } : { ok: true, data: null };
  },
};
