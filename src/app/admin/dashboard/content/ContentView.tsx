"use client";

import { useEffect, useState, type ReactNode } from "react";
import { refreshContent } from "@/lib/content-actions";
import { CONTENT_KEYS, DEFAULT_CONTENT, mergeContent, type ContentKey, type SiteContent } from "@/lib/site-content";
import { createClient } from "@/utils/supabase/client";
import { firstProblem } from "./ContentFields";
import { AboutForm, ContactTextForm, FaqForm, HomeForm, SectionsForm, StoreForm } from "./ContentForms";

const PARTS: { key: ContentKey; label: string; page: string; note: string }[] = [
  { key: "store", label: "Store details", page: "/contact", note: "Address, phone and hours, used in the footer, Contact, the home page and WhatsApp messages from admin." },
  { key: "home", label: "Home", page: "/", note: "The big headline and the Visit the store block. Product counts and delivery prices update by themselves." },
  { key: "about", label: "About", page: "/about", note: "The About page. Product counts on the cards update by themselves." },
  { key: "faq", label: "FAQ", page: "/faq", note: "Questions & answers. Add, change, reorder or remove questions." },
  { key: "shipping", label: "Shipping", page: "/shipping", note: "The Delivery fee section at the top comes from Settings, so it isn't here." },
  { key: "terms", label: "Terms", page: "/terms", note: "Terms & conditions." },
  { key: "privacy", label: "Privacy", page: "/privacy", note: "Privacy page." },
  { key: "contact", label: "Contact", page: "/contact", note: "The line of text at the top of the Contact page." },
];

type Status = { kind: "error" | "success"; text: string } | null;
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

// Admin → Site text: every written part of the shop, except products. Each part saves on its own.
// "Use the original text" removes the saved version, so the page goes back to the text it launched with.
export function ContentView() {
  const [part, setPart] = useState<ContentKey>("store");
  const [saved, setSaved] = useState<SiteContent | null>(null);
  const [custom, setCustom] = useState<Set<ContentKey>>(new Set());
  const [drafts, setDrafts] = useState<SiteContent | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<Status>(null);

  useEffect(() => {
    let live = true;
    Promise.resolve(createClient().from("site_content").select("key, value")).then(({ data, error }) => {
      if (!live) return;
      if (error) return setFailed(true);
      const rows = (data ?? []) as { key: ContentKey; value: Record<string, unknown> }[];
      const merged = mergeContent(Object.fromEntries(rows.map(row => [row.key, row.value])));
      setSaved(merged);
      setDrafts(merged);
      setCustom(new Set(rows.map(row => row.key).filter(key => CONTENT_KEYS.includes(key))));
    });
    return () => { live = false; };
  }, []);

  // Warn before leaving the page with changes that aren't saved.
  const unsaved = Boolean(saved && drafts && CONTENT_KEYS.some(key => !same(drafts[key], saved[key])));
  useEffect(() => {
    if (!unsaved) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [unsaved]);

  if (failed) return <p className="form-status is-error" role="alert">We couldn&apos;t load the site text. Please refresh the page.</p>;
  if (!saved || !drafts) return <p className="admin-note">Loading…</p>;

  const info = PARTS.find(item => item.key === part)!;
  const changed = (key: ContentKey) => !same(drafts[key], saved[key]);
  const setDraft = <K extends ContentKey>(key: K) => (value: SiteContent[K]) => { setDrafts({ ...drafts, [key]: value }); setStatus(null); };

  // Clears the shop's cache so the change shows straight away. If that fails, the cache runs out on its own within the hour.
  async function finish(done: string, later: string) {
    const refreshed = await refreshContent().catch(() => ({ ok: false }));
    setStatus({ kind: "success", text: refreshed.ok ? done : later });
  }

  async function save() {
    if (!drafts || !saved) return;
    const problem = firstProblem(drafts[part]);
    if (problem) return setStatus({ kind: "error", text: problem });
    if (part === "store" && !/^https:\/\//.test(drafts.store.mapLink.trim())) return setStatus({ kind: "error", text: "The Google Maps link must start with https://" });
    setBusy(true);
    const { error } = await createClient().from("site_content").upsert({ key: part, value: drafts[part] });
    if (error) { setBusy(false); return setStatus({ kind: "error", text: "We couldn't save that. Please try again." }); }
    // What the shop will actually show, after the same checks the shop makes.
    const shown = mergeContent({ [part]: drafts[part] as unknown as Record<string, unknown> })[part];
    setSaved({ ...saved, [part]: shown });
    setDrafts({ ...drafts, [part]: shown });
    setCustom(new Set([...custom, part]));
    await finish("Saved. The shop now shows the new text.", "Saved. The shop may take up to an hour to show it.");
    setBusy(false);
  }

  async function reset() {
    if (!drafts || !saved) return;
    if (!window.confirm(`Put the original ${info.label} text back? Your saved changes to this part will be lost.`)) return;
    setBusy(true);
    const { error } = await createClient().from("site_content").delete().eq("key", part);
    if (error) { setBusy(false); return setStatus({ kind: "error", text: "We couldn't do that. Please try again." }); }
    setSaved({ ...saved, [part]: DEFAULT_CONTENT[part] });
    setDrafts({ ...drafts, [part]: DEFAULT_CONTENT[part] });
    const next = new Set(custom); next.delete(part); setCustom(next);
    await finish("The original text is back.", "The original text is back. The shop may take up to an hour to show it.");
    setBusy(false);
  }

  const forms: Record<ContentKey, ReactNode> = {
    store: <StoreForm value={drafts.store} onChange={setDraft("store")} />,
    home: <HomeForm value={drafts.home} onChange={setDraft("home")} />,
    about: <AboutForm value={drafts.about} onChange={setDraft("about")} />,
    faq: <FaqForm value={drafts.faq} onChange={setDraft("faq")} />,
    shipping: <SectionsForm value={drafts.shipping} onChange={setDraft("shipping")} />,
    terms: <SectionsForm value={drafts.terms} onChange={setDraft("terms")} />,
    privacy: <SectionsForm value={drafts.privacy} onChange={setDraft("privacy")} />,
    contact: <ContactTextForm value={drafts.contact} onChange={setDraft("contact")} />,
  };

  return <>
    <div className="admin-page-head">
      <h1 className="admin-title is-small">Site text</h1>
      <p className="admin-note">Change the words on the shop&apos;s pages. Products are changed in Products. In any text, {"{phone}"} shows the store number, {"{age}"} the minimum age, and [words](/track) makes a link to a page of this site.</p>
    </div>
    <div className="admin-pills content-tabs" role="tablist" aria-label="Part of the site">
      {PARTS.map(item => <button key={item.key} type="button" role="tab" aria-selected={part === item.key} className={part === item.key ? "is-active" : ""} onClick={() => { setPart(item.key); setStatus(null); }}>
        {item.label}{changed(item.key) && <span className="content-dot" aria-label="(not saved)" />}
      </button>)}
    </div>
    <section className="admin-card content-card" role="tabpanel" aria-label={info.label}>
      <div className="content-card-head">
        <p className="admin-note">{info.note} {custom.has(part) ? "You have changed this part." : "This part shows the original text."}</p>
        <a className="text-link" href={info.page} target="_blank" rel="noopener noreferrer">View the page ↗</a>
      </div>
      <div className="content-form">{forms[part]}</div>
      <div className="content-foot">
        <p className={`form-status ${status ? `is-${status.kind}` : ""}`} role="status">{status?.text ?? (changed(part) ? "You have changes that aren't saved yet." : "")}</p>
        <div className="admin-head-actions">
          {changed(part) && <button type="button" className="button button-outline" disabled={busy} onClick={() => { setDrafts({ ...drafts, [part]: saved[part] }); setStatus(null); }}>Undo changes</button>}
          {custom.has(part) && !changed(part) && <button type="button" className="button button-outline" disabled={busy} onClick={reset}>Use the original text</button>}
          <button type="button" className="button button-black" disabled={busy || !changed(part)} onClick={save}>{busy ? "Saving…" : "Save"}</button>
        </div>
      </div>
    </section>
  </>;
}
