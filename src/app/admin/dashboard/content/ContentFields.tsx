"use client";

import { LIMITS } from "@/lib/site-content";

// One box of text. Long texts get a taller box that grows with the text.
export function TextBox({ label, hint, value, onChange, long = false, max }: { label: string; hint?: string; value: string; onChange: (value: string) => void; long?: boolean; max?: number }) {
  const limit = max ?? (long ? LIMITS.text : LIMITS.line);
  return <label className="field content-field">
    <span className="content-label">{label}{hint && <span className="field-hint"> {hint}</span>}</span>
    {long
      ? <textarea value={value} maxLength={limit} rows={Math.min(8, Math.max(3, Math.ceil(value.length / 90)))} onChange={event => onChange(event.target.value)} aria-invalid={!value.trim()} />
      : <input value={value} maxLength={limit} onChange={event => onChange(event.target.value)} aria-invalid={!value.trim()} />}
  </label>;
}

type Field<T> = { key: keyof T & string; label: string; long?: boolean };

// A list of rows (FAQ questions, policy sections, story steps…): change, move, remove, add.
export function ListEditor<T extends Record<string, string>>({ items, fields, onChange, itemName, blank }: { items: T[]; fields: Field<T>[]; onChange: (items: T[]) => void; itemName: string; blank: T }) {
  const set = (index: number, next: T) => onChange(items.map((item, at) => at === index ? next : item));
  const move = (index: number, by: number) => {
    const next = [...items];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    onChange(next);
  };
  return <div className="content-list">
    <ol>
      {items.map((item, index) => <li key={index} className="content-row">
        <div className="content-row-head">
          <b>{itemName} {index + 1}</b>
          <div className="content-row-actions">
            <button type="button" className="text-link" disabled={index === 0} onClick={() => move(index, -1)} aria-label={`Move ${itemName.toLowerCase()} ${index + 1} up`}>↑ Up</button>
            <button type="button" className="text-link" disabled={index === items.length - 1} onClick={() => move(index, 1)} aria-label={`Move ${itemName.toLowerCase()} ${index + 1} down`}>↓ Down</button>
            <button type="button" className="text-link content-remove" disabled={items.length === 1} onClick={() => onChange(items.filter((_, at) => at !== index))} aria-label={`Remove ${itemName.toLowerCase()} ${index + 1}`}>Remove</button>
          </div>
        </div>
        {fields.map(field => <TextBox key={field.key} label={field.label} long={field.long} value={item[field.key]} onChange={value => set(index, { ...item, [field.key]: value })} />)}
      </li>)}
    </ol>
    {items.length < LIMITS.list && <button type="button" className="button button-outline content-add" onClick={() => onChange([...items, { ...blank }])}>+ Add {itemName.toLowerCase()}</button>}
  </div>;
}

// Every box must be filled in, or the shop would quietly fall back to the original text for it.
export function firstProblem(value: unknown, path = ""): string | null {
  if (typeof value === "string") return value.trim() ? null : `Fill in every box${path ? ` (${path})` : ""}.`;
  if (Array.isArray(value)) {
    if (value.length === 0) return "Keep at least one row.";
    for (const [index, item] of value.entries()) { const problem = firstProblem(item, `row ${index + 1}`); if (problem) return problem; }
    return null;
  }
  if (value && typeof value === "object") {
    for (const item of Object.values(value)) { const problem = firstProblem(item, path); if (problem) return problem; }
  }
  return null;
}
