import type { FormEvent } from "react";

export type TrackErrors = { number?: string; phone?: string };

// The two boxes of the track page: order number and the mobile number it was placed with.
// It sits in the right column of the dark opening panel. A failed lookup shows its message under the button.
export function TrackForm({ number, phone, errors, looking, problem, onNumber, onPhone, onSubmit }: {
  number: string;
  phone: string;
  errors: TrackErrors;
  looking: boolean;
  problem?: string;
  onNumber: (value: string) => void;
  onPhone: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return <form className="track-finder" onSubmit={onSubmit} noValidate aria-label="Find your order">
    <div className="track-field">
      <label htmlFor="track-number">Order number</label>
      <input id="track-number" name="number" className="is-code" value={number} placeholder="VX-AB12CD" autoCapitalize="characters" autoComplete="off" spellCheck={false} aria-invalid={errors.number ? true : undefined} aria-describedby={errors.number ? "track-number-error" : undefined} onChange={event => onNumber(event.target.value.toUpperCase())} />
      {errors.number && <span className="track-field-error" id="track-number-error">{errors.number}</span>}
    </div>
    <div className="track-field">
      <label htmlFor="track-phone">Mobile number</label>
      <input id="track-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" value={phone} placeholder="0300 1234567" aria-invalid={errors.phone ? true : undefined} aria-describedby={errors.phone ? "track-phone-error" : undefined} onChange={event => onPhone(event.target.value)} />
      {errors.phone && <span className="track-field-error" id="track-phone-error">{errors.phone}</span>}
    </div>
    <button className="track-submit" type="submit" disabled={looking}>
      {looking ? "Looking…" : "Track order"}
      <i aria-hidden="true">{looking ? <b className="track-spin" /> : "→"}</i>
    </button>
    {problem && <p className="track-problem" role="alert"><b aria-hidden="true">!</b>{problem}</p>}
  </form>;
}
