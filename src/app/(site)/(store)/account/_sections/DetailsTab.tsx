"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Loader } from "@/components/loader/Loader";
import { addAddress, getAddresses, getProfile, removeAddress, saveProfile, updateAddress, type Address } from "@/lib/account";
import { CITIES, normalizePhone } from "@/lib/orders";

type Status = { kind: "error" | "success"; text: string } | null;
type Draft = { id: string | null; label: string; address: string; city: string };
const NEW_ADDRESS: Draft = { id: null, label: "", address: "", city: "" };

// Name, mobile and saved addresses. Checkout fills itself from these.
export function DetailsTab({ userId, email, fallbackName }: { userId: string; email: string; fallbackName: string }) {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [profileStatus, setProfileStatus] = useState<Status>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [addressStatus, setAddressStatus] = useState<Status>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let live = true;
    Promise.all([getProfile(userId), getAddresses()]).then(([profile, saved]) => {
      if (!live) return;
      setName(profile?.name || fallbackName);
      setPhone(profile?.phone ?? "");
      setAddresses(saved);
      setReady(true);
    }).catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [userId, fallbackName]);

  const reloadAddresses = async () => setAddresses(await getAddresses());

  async function saveDetails(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const mobile = phone.trim() ? normalizePhone(phone) : null;
    if (name.trim().length < 2) return setProfileStatus({ kind: "error", text: "Enter your full name." });
    if (phone.trim() && !mobile) return setProfileStatus({ kind: "error", text: "Enter a mobile number like 0300 1234567." });
    setBusy(true);
    try {
      await saveProfile(userId, { name: name.trim(), phone: mobile });
      if (mobile) setPhone(mobile);
      setProfileStatus({ kind: "success", text: "Saved." });
    } catch {
      setProfileStatus({ kind: "error", text: "We couldn't save that. Please try again." });
    }
    setBusy(false);
  }

  async function saveAddress(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft) return;
    const entry = { label: draft.label.trim(), address: draft.address.trim(), city: draft.city.trim() };
    if (entry.address.length < 8) return setAddressStatus({ kind: "error", text: "Enter the full address, with the house or street." });
    if (entry.city.length < 2) return setAddressStatus({ kind: "error", text: "Enter the city." });
    setBusy(true);
    try {
      if (draft.id) await updateAddress(draft.id, entry);
      else await addAddress({ ...entry, is_default: addresses.length === 0 });
      await reloadAddresses();
      setDraft(null);
      setAddressStatus({ kind: "success", text: draft.id ? "Address updated." : "Address added." });
    } catch (error) {
      setAddressStatus({ kind: "error", text: String((error as Error).message).includes("limit") ? "You can save up to 10 addresses. Remove one first." : "We couldn't save that address. Please try again." });
    }
    setBusy(false);
  }

  async function change(action: () => Promise<void>, done: string) {
    setBusy(true);
    try {
      await action();
      await reloadAddresses();
      setAddressStatus({ kind: "success", text: done });
    } catch {
      setAddressStatus({ kind: "error", text: "That didn't work. Please try again." });
    }
    setBusy(false);
  }

  if (failed) return <p className="flow-error" role="alert">We couldn&apos;t load your details. Please refresh the page.</p>;
  if (!ready) return <Loader label="Loading your details" />;

  return <div className="account-details">
    <form className="panel-light checkout-card" onSubmit={saveDetails} noValidate>
      <h2>Your details</h2>
      <label className="field">Full name<input value={name} onChange={event => setName(event.target.value)} autoComplete="name" maxLength={120} /></label>
      <label className="field">Mobile number<input value={phone} onChange={event => setPhone(event.target.value)} type="tel" inputMode="tel" autoComplete="tel" placeholder="0300 1234567" />
        <span className="field-hint">Used to fill checkout and to find your Loyalty Club points.</span></label>
      <label className="field">Email<input value={email} readOnly disabled /><span className="field-hint">This is the email you log in with.</span></label>
      <div className="account-form-end">
        <button className="button button-primary" type="submit" disabled={busy}>Save details</button>
        <p className={`form-status ${profileStatus ? `is-${profileStatus.kind}` : ""}`} role="status">{profileStatus?.text}</p>
      </div>
    </form>

    <section className="panel-light checkout-card" aria-labelledby="account-addresses">
      <h2 id="account-addresses">Saved addresses</h2>
      {addresses.length === 0 && !draft && <p className="account-muted">No saved addresses yet. Your first delivery address is saved here when you order.</p>}
      <ul className="account-addresses">
        {addresses.map(entry => <li key={entry.id}>
          <div>
            <b>{entry.label || "Address"}{entry.is_default && <span className="account-default">Default</span>}</b>
            <span>{entry.address}, {entry.city}</span>
          </div>
          <div className="account-address-actions">
            {!entry.is_default && <button type="button" className="text-link" disabled={busy} onClick={() => change(() => updateAddress(entry.id, { is_default: true }), "Default address changed.")}>Make default</button>}
            <button type="button" className="text-link" disabled={busy} onClick={() => { setDraft({ id: entry.id, label: entry.label, address: entry.address, city: entry.city }); setAddressStatus(null); }}>Edit</button>
            <button type="button" className="text-link" disabled={busy} onClick={() => change(() => removeAddress(entry.id), "Address removed.")}>Remove</button>
          </div>
        </li>)}
      </ul>
      {draft ? <form className="account-address-form" onSubmit={saveAddress} noValidate>
        <label className="field">Name for this address <span className="field-hint">(optional, e.g. Home or Office)</span><input value={draft.label} maxLength={40} onChange={event => setDraft({ ...draft, label: event.target.value })} /></label>
        <label className="field">Address<input value={draft.address} maxLength={300} autoComplete="street-address" onChange={event => setDraft({ ...draft, address: event.target.value })} /></label>
        <label className="field">City<input value={draft.city} maxLength={100} list="account-cities" autoComplete="address-level2" onChange={event => setDraft({ ...draft, city: event.target.value })} /></label>
        <datalist id="account-cities">{CITIES.map(city => <option key={city} value={city} />)}</datalist>
        <div className="account-form-end">
          <button className="button button-primary" type="submit" disabled={busy}>{draft.id ? "Save address" : "Add address"}</button>
          <button className="button button-outline" type="button" onClick={() => { setDraft(null); setAddressStatus(null); }}>Cancel</button>
        </div>
      </form> : <button type="button" className="button button-outline account-add" onClick={() => { setDraft(NEW_ADDRESS); setAddressStatus(null); }} disabled={addresses.length >= 10}>Add an address</button>}
      <p className={`form-status ${addressStatus ? `is-${addressStatus.kind}` : ""}`} role="status">{addressStatus?.text}</p>
    </section>
  </div>;
}
