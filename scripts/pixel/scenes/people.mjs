// Small characters for the scenes drawn in code: about 14 x 34 pixels, big head, few pixels, so
// they read at 3x. One light from the top left, hue-shifted ramps, one dark outline round the whole
// figure. `f` is the idle frame (0 or 1): on 1 the head and arms sink a pixel, a slow breath.

import { Canvas } from "./kit.mjs";

const INK = "#140E30";
export const SKIN = {
  fair: ["#C9785E", "#F2B48E", "#FFDCC0"],
  tan: ["#9A5A44", "#D08E62", "#F0B888"],
  deep: ["#5A2E34", "#8E5240", "#B87852"],
};

/** Each ramp is [shade, mid, light]. */
export const CAST = {
  // The player: hoodie in Dublin's accent green.
  you: { skin: SKIN.fair, hair: ["#3A2048", "#5E3450", "#8A5460"], style: "short", top: ["#1C7A64", "#2FC48A", "#8FF5C4"], legs: ["#22285A", "#36407E", "#5A68A8"] },
  // Aoife, gym owner: red ponytail, amber training top.
  aoife: { skin: SKIN.fair, hair: ["#8A2E2A", "#D0552E", "#FF9A4E"], style: "pony", top: ["#B8662A", "#F6C46A", "#FFE9AE"], legs: ["#241C48", "#3A2E66", "#5E4E90"] },
  ceo: { skin: SKIN.deep, hair: ["#140E30", "#2A1C44", "#4A3460"], style: "bun", top: ["#6A2450", "#B0407A", "#E880AA"], legs: ["#241C48", "#3A2E66", "#5E4E90"] },
  cto: { skin: SKIN.tan, hair: ["#241A3E", "#40305C", "#6A5680"], style: "beard", top: ["#2A4A8A", "#4C86D0", "#98CCF4"], legs: ["#2A2444", "#463E66", "#6A6090"], glasses: true },
  m1: { skin: SKIN.tan, hair: ["#241A3E", "#40305C", "#6A5680"], style: "short", top: ["#8A2838", "#E05048", "#FF9A80"], legs: ["#22285A", "#36407E", "#5A68A8"] },
  m2: { skin: SKIN.fair, hair: ["#A8742A", "#E8B84E", "#FFE592"], style: "long", top: ["#4A3A90", "#7E68D0", "#B8A8F4"], legs: ["#241C48", "#3A2E66", "#5E4E90"] },
  m3: { skin: SKIN.deep, hair: ["#140E30", "#2A1C44", "#4A3460"], style: "short", top: ["#1E6A8A", "#38A8C4", "#90E0EC"], legs: ["#2A2444", "#463E66", "#6A6090"] },
  m4: { skin: SKIN.fair, hair: ["#6A6A8A", "#A8A8C4", "#E0E0F0"], style: "bun", top: ["#2E7A4A", "#58B85A", "#A8E48A"], legs: ["#22285A", "#36407E", "#5A68A8"] },
};

const W = 44, H = 60, CX = 22, FOOT = 54;

/**
 * `who` is a name in CAST, or your own character in the same shape (a game's cast stays in its own file).
 * Draws a character with their feet (or, seated, their waist) at (x, y).
 * arms: down | up | phone | point | pointL | hips | hold | type. face: ok | happy | flat | sad | angry | shock | sweat.
 * look: -1 left, 0 ahead, 1 right. seated leaves off the legs, for someone behind a desk.
 */
export function person(canvas, who, x, y, { arms = "down", face = "ok", look = 0, seated = false, hat = null, step = false, f = 0 } = {}) {
  const p = typeof who === "string" ? CAST[who] : who;
  if (typeof who === "string") (canvas.people ??= {})[who] = x; // where they stand, so a speech bubble can point at them
  const c = new Canvas(W, H);
  const [s0, s1, s2] = p.skin, [h0, h1, h2] = p.hair, [t0, t1, t2] = p.top, [l0, l1, l2] = p.legs;
  const bodyTop = FOOT - 23; // shoulders
  const b = f; // breath: the upper body sinks a pixel

  // Legs and shoes
  if (!seated) {
    const spread = step ? 3 : 0;
    c.rect(CX - 4 - spread, FOOT - 10, 4, 8, l1);
    c.rect(CX - 4 - spread, FOOT - 10, 1, 8, l2);
    c.rect(CX + 1 + spread, FOOT - 10, 4, 8, l1);
    c.rect(CX + 4 + spread, FOOT - 10, 1, 8, l0);
    c.rect(CX - 4, FOOT - 11, 9, 2, l1);
    c.rect(CX - 5 - spread, FOOT - 2, 5, 2, "#D4D2EA");
    c.rect(CX + 1 + spread, FOOT - 2, 5, 2, "#9A96BC");
  }

  // Torso
  c.rect(CX - 5, bodyTop + b, 11, 13 - b, t1);
  c.rect(CX - 5, bodyTop + b, 2, 12 - b, t2);
  c.rect(CX + 4, bodyTop + b, 2, 13 - b, t0);
  c.rect(CX - 4, FOOT - 11, 9, 1, t0);
  c.rect(CX - 1, bodyTop + b, 3, 2, s0); // neck

  // Arms: a sleeve then a hand
  const arm = (side, pts, hand) => {
    const col = side < 0 ? t2 : t0;
    for (const [ax, ay] of pts) { c.rect(CX + ax, bodyTop + ay + b, 3, 2, t1); c.set(CX + ax + (side < 0 ? 0 : 2), bodyTop + ay + b, col); c.set(CX + ax + (side < 0 ? 0 : 2), bodyTop + ay + 1 + b, col); }
    c.rect(CX + hand[0], bodyTop + hand[1] + b, 3, 3, s1);
    c.set(CX + hand[0], bodyTop + hand[1] + b, s2);
  };
  const L = {
    down: () => arm(-1, [[-8, 1], [-8, 3], [-8, 5], [-8, 7]], [-8, 9]),
    up: () => arm(-1, [[-8, 1], [-9, -1], [-10, -3], [-10, -5]], [-11, -8]),
    out: () => arm(-1, [[-8, 1], [-10, 2], [-12, 2], [-14, 2]], [-17, 1]),
    hip: () => arm(-1, [[-8, 1], [-9, 3], [-10, 5], [-8, 7]], [-6, 8]),
    fwd: () => arm(-1, [[-8, 1], [-8, 3], [-7, 5]], [-5, 7]),
  };
  const R = {
    down: () => arm(1, [[6, 1], [6, 3], [6, 5], [6, 7]], [6, 9]),
    up: () => arm(1, [[6, 1], [7, -1], [8, -3], [8, -5]], [9, -8]),
    out: () => arm(1, [[6, 1], [8, 2], [10, 2], [12, 2]], [15, 1]),
    hip: () => arm(1, [[6, 1], [7, 3], [8, 5], [6, 7]], [4, 8]),
    fwd: () => arm(1, [[6, 1], [6, 3], [5, 5]], [3, 7]),
    ear: () => arm(1, [[6, 1], [8, 0], [9, -2]], [7, -5]),
  };
  const [la, ra] = { down: ["down", "down"], up: ["up", "up"], phone: ["down", "ear"], point: ["down", "out"], pointL: ["out", "down"], hips: ["hip", "hip"], hold: ["down", "up"], type: ["fwd", "fwd"] }[arms];
  L[la]();
  R[ra]();

  // Head: 13 wide, 12 tall, rounded
  const hx = CX - 6, hy = bodyTop - 12 + b;
  const rows = [3, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 3];
  if (p.style === "long") { c.rect(hx - 1, hy + 2, 3, 13, h1); c.rect(hx - 1, hy + 4, 1, 10, h2); c.rect(hx + 11, hy + 2, 3, 13, h0); }
  if (p.style === "pony") { c.rect(hx + 12, hy + 1, 4, 3, h1); c.rect(hx + 14, hy + 3, 3, 6, h1); c.rect(hx + 16, hy + 4, 1, 5, h0); c.rect(hx + 14, hy + 9, 2, 2, h0); c.rect(hx + 11, hy + 1, 2, 2, "#3DF5A0"); }
  if (p.style === "bun") { c.rect(hx + 4, hy - 4, 5, 4, h1); c.rect(hx + 4, hy - 4, 2, 2, h2); }
  rows.forEach((inset, j) => {
    c.rect(hx + inset, hy + j, 13 - inset * 2, 1, s1);
    if (j > 3) c.set(hx + inset, hy + j, s2);
    c.set(hx + 12 - inset, hy + j, s0);
  });
  // Hair cap with a lit top left, and sides
  rows.slice(0, 4).forEach((inset, j) => c.rect(hx + inset, hy + j, 13 - inset * 2, 1, h1));
  c.rect(hx + 2, hy, 9, 1, h1);
  c.rect(hx + 2, hy + 1, 5, 1, h2);
  c.rect(hx + 1, hy + 2, 2, 1, h2);
  c.rect(hx + 10, hy + 2, 3, 2, h0);
  c.rect(hx, hy + 3, 1, 4, h1);
  c.rect(hx + 12, hy + 3, 1, 4, h0);
  if (p.style === "pony" || p.style === "long") { c.rect(hx + 1, hy + 4, 4, 1, h1); c.rect(hx + 9, hy + 4, 3, 1, h0); }
  if (p.style === "short") { c.rect(hx + 4, hy - 1, 5, 1, h1); c.rect(hx + 3, hy + 4, 3, 1, h1); }
  if (p.style === "beard") { c.rect(hx + 1, hy + 9, 11, 2, h1); c.rect(hx + 3, hy + 11, 7, 1, h0); c.rect(hx + 4, hy + 9, 5, 1, h1); }

  // Face
  const ex = hx + 3 + look, ey = hy + 5;
  const eye = (dx, hgt = 2) => c.rect(ex + dx, ey + (2 - hgt), 1, hgt, INK);
  const eyes = () => { eye(0); eye(6); };
  const mx = hx + 5 + look, my = hy + 9;
  const mouth = (pts, col = "#7A2A3A") => pts.forEach(([a, d]) => c.set(mx + a, my + d, col));
  if (face === "happy") { for (const d of [0, 6]) { c.set(ex + d - 1, ey + 1, INK); c.set(ex + d, ey, INK); c.set(ex + d + 1, ey + 1, INK); } c.rect(mx - 1, my - 1, 5, 1, "#7A2A3A"); c.rect(mx, my, 3, 1, "#FFFDF7"); }
  else if (face === "angry") { eyes(); c.set(ex - 1, ey - 2, INK); c.set(ex, ey - 1, INK); c.set(ex + 1, ey - 1, INK); c.set(ex + 7, ey - 2, INK); c.set(ex + 6, ey - 1, INK); c.set(ex + 5, ey - 1, INK); c.rect(mx, my - 1, 3, 2, "#7A2A3A"); c.set(mx - 1, my, "#7A2A3A"); c.set(mx + 3, my, "#7A2A3A"); }
  else if (face === "sad") { eyes(); c.set(ex - 1, ey - 1, INK); c.set(ex, ey - 2, INK); c.set(ex + 6, ey - 2, INK); c.set(ex + 7, ey - 1, INK); mouth([[0, 0], [1, -1], [2, 0]]); }
  else if (face === "shock") { c.rect(ex, ey - 1, 1, 3, INK); c.rect(ex + 6, ey - 1, 1, 3, INK); c.rect(mx, my - 1, 3, 2, "#7A2A3A"); }
  else if (face === "flat") { c.rect(ex - 1, ey, 3, 1, INK); c.rect(ex + 5, ey, 3, 1, INK); c.set(ex, ey + 1, INK); c.set(ex + 6, ey + 1, INK); mouth([[0, 0], [1, 0], [2, 0], [3, 0]]); }
  else if (face === "sweat") { eyes(); mouth([[-1, 0], [0, -1], [1, 0], [2, -1], [3, 0]]); c.rect(hx + 14, hy + 1, 2, 3, "#7CC0F0"); c.set(hx + 14, hy, "#D6F0FF"); }
  else { eyes(); mouth([[0, 0], [1, 0], [2, 0]]); }
  if (p.glasses) { for (const d of [-1, 5]) { c.rect(ex + d, ey - 1, 3, 1, "#FFDC6E"); c.rect(ex + d, ey + 2, 3, 1, "#C47A22"); } c.rect(ex + 2, ey, 3, 1, "#FFDC6E"); }

  // Wizard hat, for the Wizard of Oz test
  if (hat === "wizard") {
    for (let j = 0; j < 12; j++) { const w = 2 + j; c.rect(CX - Math.floor(w / 2) + (j < 4 ? 1 : 0), hy - 10 + j, w, 1, "#3D79C4"); c.set(CX - Math.floor(w / 2) + (j < 4 ? 1 : 0), hy - 10 + j, "#7CC0F0"); }
    c.rect(CX - 6, hy + 1, 13, 1, "#FFDC6E");
    c.rect(CX - 10, hy + 2, 21, 2, "#3D79C4");
    c.rect(CX - 10, hy + 3, 21, 1, "#1E3A6E");
    for (const [a, d] of [[0, -4], [-2, -1], [3, -1]]) c.set(CX + a, hy + d, "#FFF6D0");
  }

  // Outline, then stamp. A seated figure is cut at the waist.
  const solid = (a, d) => c.px[d]?.[a];
  const out = [];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (!solid(i, j) && (solid(i - 1, j) || solid(i + 1, j) || solid(i, j - 1) || solid(i, j + 1))) out.push([i, j]);
  for (const [i, j] of out) c.px[j][i] = INK;
  const base = seated ? FOOT - 11 : FOOT;
  for (let j = 0; j < (seated ? base : H); j++) for (let i = 0; i < W; i++) canvas.set(x - CX + i, y - base + j, c.px[j][i]);

  return { head: [x, y - base + hy], handR: [x + (arms === "hold" || arms === "up" ? 10 : arms === "phone" ? 8 : arms === "point" ? 17 : 7), y - base + bodyTop + (arms === "hold" || arms === "up" ? -8 : arms === "phone" ? -5 : arms === "point" ? 1 : 9)] };
}

/** A tiny figure (5 x 7) for crowds. */
export function mini(c, x, y, [shade, mid, light], skin = "#F2B48E") {
  c.rect(x + 1, y, 3, 3, skin);
  c.rect(x + 1, y, 3, 1, shade);
  c.rect(x, y + 3, 5, 2, mid);
  c.set(x, y + 3, light);
  c.rect(x + 1, y + 5, 1, 2, shade);
  c.rect(x + 3, y + 5, 1, 2, shade);
}
