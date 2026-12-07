/** Shading for pixel art drawn in code (KartSprite, KartAvatar): one swatch in, a ramp out. */

function hexRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Mixes `a` toward `b` by `t` (0 to 1). */
export function mix(a: string, b: string, t: number): string {
  const [ar, ag, ab] = hexRgb(a);
  const [br, bg, bb] = hexRgb(b);
  const c = (x: number, y: number) => Math.round(x + (y - x) * t).toString(16).padStart(2, "0");
  return `#${c(ar, br)}${c(ag, bg)}${c(ab, bb)}`;
}

/**
 * Five tones from one colour: darker steps lean toward the scene's blue-violet shadow, lighter
 * ones toward warm light, so a flat swatch gets the same hue-shifted shading as the landscape.
 */
export function tones(hex: string) {
  return {
    deep: mix(hex, "#140F33", 0.55),
    dark: mix(hex, "#2B2350", 0.35),
    base: hex,
    lit: mix(hex, "#FFF4D6", 0.3),
    top: mix(hex, "#FFFFFF", 0.55),
  };
}
