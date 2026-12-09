import type { GlassLook, GlassScene } from "@/lib/liquid-glass";

// The glass cards on the home page. Each has its own scene of shapes behind it and its own look. Sizes are shares of
// the card, so each picture keeps its layout at every width; only the shapes' edges show clearly, bent by the glass.

const backdrop = (context: CanvasRenderingContext2D, width: number, height: number, stops: [string, string, string], lines: string) => {
  const angle = (140 * Math.PI) / 180;
  const dx = Math.sin(angle), dy = -Math.cos(angle);
  const half = (Math.abs(width * dx) + Math.abs(height * dy)) / 2;
  const fill = context.createLinearGradient(width / 2 - dx * half, height / 2 - dy * half, width / 2 + dx * half, height / 2 + dy * half);
  fill.addColorStop(0, stops[0]);
  fill.addColorStop(0.55, stops[1]);
  fill.addColorStop(1, stops[2]);
  context.fillStyle = fill;
  context.fillRect(0, 0, width, height);
  context.fillStyle = lines;
  for (let x = 0; x < width; x += 72) context.fillRect(x, 0, 1, height);
};

const circle = (context: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string) => {
  context.fillStyle = color;
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();
};

const band = (context: CanvasRenderingContext2D, x: number, y: number, length: number, thickness: number, turn: number, color: string) => {
  context.save();
  context.translate(x, y);
  context.rotate((turn * Math.PI) / 180);
  context.fillStyle = color;
  context.beginPath();
  context.roundRect(-length / 2, -thickness / 2, length, thickness, thickness / 2);
  context.fill();
  context.restore();
};

const DARK: [string, string, string] = ["#3a3c42", "#1d1e22", "#0e0f11"];
const LIGHT: [string, string, string] = ["#fbfcf9", "#e2e5e0", "#c9cdc4"];

const hero: GlassScene = (context, width, height) => {
  backdrop(context, width, height, DARK, "#ffffff1f");
  circle(context, width * 0.74, height * -0.3 + width * 0.2, width * 0.2, "#e8f78b");
  circle(context, width * 0.09, height * 1.34 - width * 0.18, width * 0.18, "#c9cdc4");
  band(context, width * 0.81, height * 0.44 + width * 0.07, width * 0.7, width * 0.14, -12, "#fbfcf9");
};

const finder: GlassScene = (context, width, height) => {
  backdrop(context, width, height, DARK, "#ffffff1f");
  circle(context, width * 0.93, height * 1.02, width * 0.16, "#e8f78b");
  circle(context, width * 0.6, height * -0.06, width * 0.09, "#c9cdc4");
  band(context, width * 0.1, height * 0.9, width * 0.42, width * 0.07, 9, "#fbfcf9");
};

// Behind the lime glass the shapes are dark, but kept to the corners and the map, away from the dark text.
const visit: GlassScene = (context, width, height) => {
  backdrop(context, width, height, LIGHT, "#1415181a");
  // On a tall phone card this corner sits beside the heading, so the circle is a soft grey there instead of ink.
  circle(context, width * 0.98, height * 0.06, width * 0.12, width > height ? "#141518" : "#b4b8b0");
  circle(context, width * 0.01, height * 1.02, width * 0.13, "#9a9e96");
  band(context, width * 0.45, height * -0.02, width * 0.5, width * 0.06, -6, "#fbfcf9");
};

// Black glass for the payment card: the mirror of the coil finder, with the lime sun at the top left.
const payment: GlassScene = (context, width, height) => {
  backdrop(context, width, height, DARK, "#ffffff1f");
  circle(context, width * 0.08, height * -0.04, width * 0.14, "#e8f78b");
  circle(context, width * 0.97, height * 1.05, width * 0.12, "#c9cdc4");
  band(context, width * 0.88, height * 0.12, width * 0.36, width * 0.06, -8, "#fbfcf9");
};

// Lime glass for the Loyalty Club banner. Dark shapes stay in the corners, away from the text.
const loyalty: GlassScene = (context, width, height) => {
  backdrop(context, width, height, LIGHT, "#1415181a");
  circle(context, width * 0.04, height * 1.04, width * 0.11, "#141518");
  circle(context, width * 0.96, height * -0.05, width * 0.1, "#9a9e96");
  band(context, width * 0.62, height * 1.04, width * 0.42, width * 0.05, 7, "#fbfcf9");
};

const black: GlassLook = { depth: 20, strength: 120, chromaticAberration: 4, frost: 6, brightness: 0.72, saturate: 1.5, tint: [9, 9, 11, 0.45], edgeLight: 0.32 };
const lime: GlassLook = { depth: 20, strength: 120, chromaticAberration: 4, frost: 6, brightness: 1, saturate: 1.4, tint: [232, 247, 139, 0.66], edgeLight: 0.5 };

export const GLASS = {
  hero: { scene: hero, look: black },
  finder: { scene: finder, look: black },
  visit: { scene: visit, look: lime },
  payment: { scene: payment, look: black },
  loyalty: { scene: loyalty, look: lime },
} satisfies Record<string, { scene: GlassScene; look: GlassLook }>;

export type GlassKind = keyof typeof GLASS;
