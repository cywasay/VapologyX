/*
 * Glass refraction, ported from https://github.com/nikdelvin/liquid-glass (src/utils/liquidGlass.ts).
 * The original builds an SVG displacement map and runs it as a live backdrop-filter. Here the same map is
 * worked out in plain code and painted once into a canvas, because a live filter on a card this big
 * redraws on every frame and makes scrolling stutter.
 *
 * MIT License
 *
 * Copyright (c) 2025 Nikita Stadnik
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */

/** Draws what sits behind the glass, in CSS pixels. */
export type GlassScene = (context: CanvasRenderingContext2D, width: number, height: number) => void;

export type GlassLook = {
  /** How wide the bent band around the edge is, in pixels. */
  depth: number;
  /** How far the edge bends what is behind it, in pixels. */
  strength: number;
  /** How much the red, green and blue split apart at the edge. */
  chromaticAberration: number;
  /** Blur of the scene seen through the middle of the glass, in pixels. The edge stays sharp. */
  frost: number;
  brightness: number;
  saturate: number;
  /** Color laid over everything, [red, green, blue, opacity 0-1]. */
  tint: [number, number, number, number];
  /** How much the thick edge of the glass catches the light, 0-1. */
  edgeLight: number;
};

const clamp = (value: number, low: number, high: number) => value < low ? low : value > high ? high : value;

function sceneLayer(scene: GlassScene, width: number, height: number, ratio: number, frost: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.scale(ratio, ratio);
  scene(context, width, height);
  if (!frost) return context.getImageData(0, 0, canvas.width, canvas.height).data;
  const soft = document.createElement("canvas");
  soft.width = canvas.width;
  soft.height = canvas.height;
  const softContext = soft.getContext("2d", { willReadFrequently: true })!;
  softContext.drawImage(canvas, 0, 0);
  softContext.filter = `blur(${frost * ratio}px)`;
  softContext.drawImage(canvas, 0, 0);
  return softContext.getImageData(0, 0, soft.width, soft.height).data;
}

const nextFrame = () => new Promise(resolve => setTimeout(resolve, 0));

// Paints the scene as seen through a rounded slab of glass the size of the canvas. The work is done a few rows at
// a time with breaks in between, so it never holds up an animation. Returns false if `stale` said to stop.
export async function paintGlass(canvas: HTMLCanvasElement, width: number, height: number, radius: number, scene: GlassScene, look: GlassLook, stale: () => boolean) {
  // One canvas pixel per screen pixel (up to 2x), so the edge is never stretched and blurred by the browser.
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const sharp = sceneLayer(scene, width, height, ratio, 0);
  await nextFrame();
  const soft = look.frost ? sceneLayer(scene, width, height, ratio, look.frost) : sharp;
  await nextFrame();
  if (stale()) return false;
  const W = Math.round(width * ratio);
  const H = Math.round(height * ratio);
  const image = new ImageData(W, H);
  const out = image.data;

  // The original map: red runs from full at the left to none at the right, green from full at the top to none at
  // the bottom, and a grey rounded box (blurred by depth) sits over the middle where nothing should move.
  const depth = look.depth * ratio;
  const r = Math.min(radius * ratio, W / 2 - depth, H / 2 - depth);
  const x1 = Math.ceil((radius / width) * 15) / 100, x2 = Math.floor(100 - (radius / width) * 15) / 100;
  const y1 = Math.ceil((radius / height) * 15) / 100, y2 = Math.floor(100 - (radius / height) * 15) / 100;
  const halfX = W / 2 - depth - r, halfY = H / 2 - depth - r;
  // The outer edge, for the light it catches: only a couple of pixels wide, so the edge reads crisp.
  const outerR = Math.min(radius * ratio, W / 2, H / 2);
  const outerX = W / 2 - outerR, outerY = H / 2 - outerR;
  const lightWidth = 1.4 * ratio;
  // A tighter fade than the original's blur, so the bend sits close to the edge instead of smearing inward.
  const spread = Math.max(depth * 0.4, 1);
  const scales = [look.strength + look.chromaticAberration * 2, look.strength + look.chromaticAberration, look.strength].map(value => value * ratio);
  const [tintR, tintG, tintB, tintA] = look.tint;
  const keep = 1 - tintA;
  const sample = [0, 0, 0];

  let slice = performance.now();
  for (let y = 0; y < H; y++) {
    if (performance.now() - slice > 6) {
      await nextFrame();
      if (stale()) return false;
      slice = performance.now();
    }
    const gy = 1 - clamp((y / H - y1) / (y2 - y1), 0, 1);
    const qy = Math.abs(y + 0.5 - H / 2) - halfY;
    for (let x = 0; x < W; x++) {
      const qx = Math.abs(x + 0.5 - W / 2) - halfX;
      const outside = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
      const still = 1 / (1 + Math.exp(outside / spread));
      const bend = 1 - still;
      const index = (y * W + x) * 4;
      if (bend < 0.002) {
        sample[0] = soft[index]; sample[1] = soft[index + 1]; sample[2] = soft[index + 2];
      } else {
        const gx = 1 - clamp((x / W - x1) / (x2 - x1), 0, 1);
        for (let channel = 0; channel < 3; channel++) {
          const sx = clamp(Math.round(x + scales[channel] * bend * (gx - 0.5)), 0, W - 1);
          const sy = clamp(Math.round(y + scales[channel] * bend * (gy - 0.5)), 0, H - 1);
          const from = (sy * W + sx) * 4 + channel;
          // The bent band shows the sharp scene; only the flat middle is frosted.
          const clear = bend * 3 > 1 ? 1 : bend * 3;
          sample[channel] = sharp[from] * clear + soft[from] * (1 - clear);
        }
      }
      let red = sample[0] * look.brightness, green = sample[1] * look.brightness, blue = sample[2] * look.brightness;
      const grey = 0.2126 * red + 0.7152 * green + 0.0722 * blue;
      red = grey + (red - grey) * look.saturate;
      green = grey + (green - grey) * look.saturate;
      blue = grey + (blue - grey) * look.saturate;
      const ox = Math.abs(x + 0.5 - W / 2) - outerX, oy = Math.abs(y + 0.5 - H / 2) - outerY;
      const inside = outerR - Math.hypot(Math.max(ox, 0), Math.max(oy, 0)) - Math.min(Math.max(ox, oy), 0);
      const light = look.edgeLight * Math.exp(-inside / lightWidth) * 255;
      out[index] = clamp(red * keep + tintR * tintA + light, 0, 255);
      out[index + 1] = clamp(green * keep + tintG * tintA + light, 0, 255);
      out[index + 2] = clamp(blue * keep + tintB * tintA + light, 0, 255);
      out[index + 3] = 255;
    }
  }
  canvas.width = W;
  canvas.height = H;
  const context = canvas.getContext("2d")!;
  context.putImageData(image, 0, 0);

  // A thin bright rim, strongest where the light hits: top left and, more faintly, bottom right.
  context.scale(ratio, ratio);
  const rim = context.createLinearGradient(0, 0, width, height);
  rim.addColorStop(0, "#ffffffcc");
  rim.addColorStop(0.3, "#ffffff2e");
  rim.addColorStop(0.7, "#ffffff14");
  rim.addColorStop(1, "#ffffff80");
  context.strokeStyle = rim;
  context.lineWidth = 1.5;
  context.beginPath();
  context.roundRect(0.75, 0.75, width - 1.5, height - 1.5, Math.max(radius - 0.75, 0));
  context.stroke();
  return true;
}
