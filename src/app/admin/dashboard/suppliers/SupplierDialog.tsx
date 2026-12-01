"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { PHONE, suppliersApi, type Supplier } from "./suppliersApi";

// Add a supplier, or change or remove one. Removing keeps their name on past stock history.
export function SupplierDialog({ supplier, onClose, onSaved }: { supplier: Supplier | null; onClose: () => void; onSaved: (text: string) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const nameInput = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(supplier?.name ?? "");
  const [phone, setPhone] = useState(supplier?.phone ?? "");
  const [notes, setNotes] = useState(supplier?.notes ?? "");
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => { dialog.current?.showModal(); nameInput.current?.focus(); }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const draft = { name: name.trim(), phone: phone.trim(), notes: notes.trim() };
    if (!draft.name) return setError("Enter the supplier's name.");
    if (!PHONE.test(draft.phone)) return setError("Use only numbers, spaces, + ( ) and - in the phone.");
    setBusy(true);
    const reply = await suppliersApi.save(supplier?.id ?? null, draft);
    setBusy(false);
    if (!reply.ok) return setError(reply.error);
    onSaved(supplier ? `${draft.name} saved.` : `${draft.name} added.`);
    dialog.current?.close();
  }

  async function remove() {
    if (!supplier) return;
    setBusy(true);
    const reply = await suppliersApi.remove(supplier.id);
    setBusy(false);
    if (!reply.ok) return setError(reply.error);
    onSaved(`${supplier.name} removed.`);
    dialog.current?.close();
  }

  return <dialog ref={dialog} className="product-form" aria-labelledby="supplier-title" onClose={event => { if (event.target === event.currentTarget) onClose(); }}>
    <form onSubmit={save} noValidate>
      <div className="product-form-top">
        <h2 id="supplier-title">{supplier ? "Edit supplier" : "Add supplier"}</h2>
        <button type="button" className="cart-close" aria-label="Close" onClick={() => dialog.current?.close()}>×</button>
      </div>
      <div className="product-form-body">
        <section className="product-form-group">
          <label className="field">Name<input ref={nameInput} value={name} maxLength={80} placeholder="e.g. Ali Traders, Lahore" onChange={event => setName(event.target.value)} disabled={busy} /></label>
          <label className="field">Phone <span className="field-hint">(optional)</span><input value={phone} maxLength={30} type="tel" inputMode="tel" placeholder="0300 1234567" onChange={event => setPhone(event.target.value)} disabled={busy} /></label>
          <label className="field">Notes <span className="field-hint">(optional: what they sell, payment terms, address)</span>
            <textarea value={notes} maxLength={500} rows={4} onChange={event => setNotes(event.target.value)} disabled={busy} /></label>
        </section>
        {supplier && <section className="product-form-group">
          {confirming ? <div className="supplier-remove">
            <p>Remove {supplier.name} from the list? Past stock history keeps their name.</p>
            <div className="admin-head-actions">
              <button type="button" className="button button-outline" disabled={busy} onClick={() => setConfirming(false)}>Keep</button>
              <button type="button" className="button button-danger" disabled={busy} onClick={remove}>{busy ? "Removing…" : "Remove"}</button>
            </div>
          </div> : <button type="button" className="text-link supplier-remove-link" onClick={() => setConfirming(true)}>Remove this supplier</button>}
        </section>}
      </div>
      <div className="product-form-foot">
        <p className="form-status is-error" role="alert">{error}</p>
        <div>
          <button type="button" className="button button-outline" onClick={() => dialog.current?.close()}>Cancel</button>
          <button type="submit" className="button button-black" disabled={busy}>{busy && !confirming ? "Saving…" : supplier ? "Save" : "Add supplier"}</button>
        </div>
      </div>
    </form>
  </dialog>;
}
