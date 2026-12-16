"use client";

import { useSyncExternalStore } from "react";

import { EFFECTS_MEDIA, PHONE_MEDIA } from "./phone-media";

let media: MediaQueryList | undefined;
export const phoneMedia = () => media ??= window.matchMedia(PHONE_MEDIA);
let effects: MediaQueryList | undefined;
export const effectsMedia = () => effects ??= window.matchMedia(EFFECTS_MEDIA);

const watch = (query: () => MediaQueryList) => (onChange: () => void) => {
  query().addEventListener("change", onChange);
  return () => query().removeEventListener("change", onChange);
};
const watchPhone = watch(phoneMedia);
const watchEffects = watch(effectsMedia);

export function usePhoneLayout() {
  return useSyncExternalStore(watchPhone, () => phoneMedia().matches, () => false);
}

// True on phones and tablets: no special effects, the page just shows.
export function usePlainPage() {
  return useSyncExternalStore(watchEffects, () => !effectsMedia().matches, () => false);
}
