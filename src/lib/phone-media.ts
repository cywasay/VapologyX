// Keep this query in sync with the phone overrides at the end of globals.css.
export const PHONE_MEDIA = "(width < 600px) and (hover: none) and (pointer: coarse)";

// Special effects (scroll reveals, the home intro, the hero's moving stage) are for computers with a mouse only.
// Phones and tablets get the plain page. Keep in sync with the "PLAIN PAGE" block at the end of globals.css and the
// @media wrappers around every scroll effect.
export const EFFECTS_MEDIA = "(min-width: 901px) and (hover: hover) and (pointer: fine)";
