// The Bedside Tablet (not-for-profit / Ethics): a hospital bed at night in Geneva, with a tablet on an
// arm beside it. The game shows the ward as a strip (160 x 56) above its tablet, which is HTML and CSS:
// the stand's arm comes down out of the bottom of the strip at x = 119-120 to hold it.
//
//   ward            the empty bedside (intro and role choice)
//   ward-<role>     the same, with the doctor, nurse, catering staff or visitor standing at the bed
//   portrait-<role> 24 x 24 head and shoulders, for the role cards
//   frame           24 x 24 nine-slice tablet casing, 8 px border, see-through middle (CSS border-image)
//
// FIGURES: bedside-night (320 x 96), the page's opening picture: the ward at night, the patient asleep
// and the tablet the only light. Light comes from the top left; the tablet adds a cool glow. No text.

import { Canvas, band, bt, hash, mixHex } from "../kit.mjs";
import { STEEL } from "../slotbook.mjs";
import { person } from "../people.mjs";

const WALL = ["#0B0820", "#120C2E", "#1A1440", "#241C56"];
const FLOOR = ["#0B0820", "#140E30", "#1E1844"];
const SKY = ["#0E1638", "#14204E", "#1C2C66", "#26407E"];
const SHEET = ["#3A3466", "#6A6496", "#9A96BC", "#C4C0DE"];
const BLANKET = ["#14204E", "#1E3A7A", "#3466B0", "#5F8ED0"];
const GLOW = "#9FD8FF";
const INK = "#140E30";

// ---------- the room ----------

function room(c, floor) {
  const { w: W, h: H } = c;
  for (let y = 0; y < floor; y++) for (let x = 0; x < W; x++) c.set(x, y, band(WALL, 0.3 + (y / floor) * 0.5, x, y, 0.3));
  c.rect(0, floor - 2, W, 1, "#2A2266"); // skirting
  c.rect(0, floor - 1, W, 1, "#0B0820");
  for (let y = floor; y < H; y++) for (let x = 0; x < W; x++) c.set(x, y, band(FLOOR, 0.9 - ((y - floor) / (H - floor)) * 0.5, x, y, 0.3));
  for (let x = 6; x < W; x += 24) c.rect(x + ((x / 24) % 2) * 6, floor + 2, 1, H - floor - 2, "#0B0820"); // floor seams
}

/** A night window: sky, stars, a crescent moon, a dark far shore with a few lit windows. */
function nightWindow(c, wx, wy, ww, wh) {
  c.rect(wx - 2, wy - 2, ww + 4, wh + 4, "#2A2266");
  c.rect(wx - 2, wy - 2, ww + 4, 1, "#3A2E80");
  for (let y = 0; y < wh; y++) for (let x = 0; x < ww; x++) c.set(wx + x, wy + y, band(SKY, 0.15 + (y / wh) * 0.8, x, y, 0.3));
  for (let y = 0; y < wh - 6; y++) for (let x = 0; x < ww; x++) if (hash(x, y, 31) > 0.975) c.set(wx + x, wy + y, hash(x, y, 7) > 0.5 ? "#FFF6D0" : "#D6F0FF");
  const mx = wx + ww - 9, my = wy + 6, r = Math.max(3, Math.round(wh / 7));
  c.ellipse(mx, my, r, r, "#FFF6D0");
  c.ellipse(mx + Math.ceil(r / 2), my - 1, r, r, (x, y) => band(SKY, 0.15 + ((y - wy) / wh) * 0.8, x - wx, y - wy, 0.3));
  const shore = wy + Math.round(wh * 0.72);
  for (let x = 0; x < ww; x++) {
    const top = shore + Math.round(Math.sin(x / 9) * 1.5);
    for (let y = top; y < wy + wh; y++) c.set(wx + x, y, "#151A48");
    if (hash(x, 5) > 0.84) c.set(wx + x, top + 2, "#F2B42E");
  }
  c.rect(wx + Math.floor(ww / 2) - 1, wy, 2, wh, "#2A2266");
  c.rect(wx, wy + wh, ww, 1, "#3A2E80"); // sill
}

/**
 * A hospital bed seen from the side, head to the right. x0..x1 is the frame, `floor` where the
 * wheels stand, `s` scales the heights.
 */
function bed(c, x0, x1, floor, s = 1) {
  const S = (n) => Math.round(n * s);
  const top = floor - S(16); // mattress top
  const [, sh, mid, li] = STEEL;
  // Legs and wheels
  for (const lx of [x0 + 4, x1 - 6]) {
    c.rect(lx, top + S(4), 2, floor - top - S(4) - 2, sh);
    c.rect(lx, top + S(4), 1, floor - top - S(4) - 2, mid);
    c.rect(lx - 1, floor - 3, 4, 3, INK);
    c.rect(lx, floor - 3, 2, 2, sh);
  }
  // Frame rail under the mattress
  c.rect(x0, top + S(4), x1 - x0, 2, sh);
  c.rect(x0, top + S(4), x1 - x0, 1, mid);
  // Mattress and sheet
  for (let y = top; y < top + S(4); y++) for (let x = x0 + 3; x < x1 - 3; x++) c.set(x, y, band(SHEET, 0.85 - (y - top) / S(5), x, y, 0.3));
  // Pillow at the head (right)
  const px1 = x1 - 4, px0 = px1 - S(12);
  c.ellipse((px0 + px1) / 2, top - S(1), S(6.5), S(2.5), (x, y, u, v) => band(SHEET, 0.95 - (u + v) * 0.25, x, y, 0.3));
  // The patient, asleep: head on the pillow, facing up, hair towards the headboard
  const hx = (px0 + px1) / 2 - S(1), hy = top - S(4.5), hr = S(3.6);
  c.ellipse(hx, hy, hr, hr, (x, y, u, v) => (u > 0.25 && v < 0.6 ? "#5E3450" : u + v < -0.6 ? "#F2B48E" : "#C9785E"));
  c.set(Math.round(hx - hr * 0.35), Math.round(hy - 0), INK); // closed eye
  c.set(Math.round(hx - hr * 0.35) - 1, Math.round(hy - 0), INK);
  // Blanket over the body, from the shoulders to the foot, with a soft lump for the legs
  const bx1 = px0 + S(2);
  for (let x = x0 + 3; x < bx1; x++) {
    const u = (x - x0) / (bx1 - x0);
    const lump = Math.round(S(3) * Math.sin(Math.PI * Math.min(1, u * 1.25)) + (u > 0.55 ? S(1.5) : 0));
    for (let y = top - lump - S(1); y < top + S(3); y++) c.set(x, y, band(BLANKET, 0.9 - (y - (top - lump - S(1))) / S(7) - (x < x0 + 6 ? 0.2 : 0), x, y, 0.3));
    c.set(x, top - lump - S(1), BLANKET[3]);
  }
  c.rect(bx1 - 1, top - S(4), 2, S(7), BLANKET[2]); // folded edge at the shoulders
  // Headboard (right, taller) and footboard (left)
  const board = (bx, h) => {
    c.rect(bx, floor - 3 - h, 4, h, mid);
    c.rect(bx, floor - 3 - h, 1, h, li);
    c.rect(bx + 3, floor - 3 - h, 1, h, sh);
    c.rect(bx - 1, floor - 4 - h, 6, 2, li);
    c.rect(bx - 1, floor - 3 - h, 6, 1, mid);
  };
  board(x1 - 4, S(27));
  board(x0, S(20));
}

/** The stand: a pole with a weighted base and an arm. Returns nothing; the arm ends at (ax, ay). */
function stand(c, px, floor, top, armY, ax, ay) {
  const [, sh, mid, li] = STEEL;
  c.rect(px - 5, floor - 2, 12, 2, sh);
  c.rect(px - 5, floor - 2, 12, 1, mid);
  c.rect(px, top, 2, floor - top - 2, mid);
  c.rect(px, top, 1, floor - top - 2, li);
  c.rect(px - 1, top - 1, 4, 2, li);
  // Arm out, then down to the tablet
  c.rect(px + 2, armY, ax - px - 2, 2, mid);
  c.rect(px + 2, armY, ax - px - 2, 1, li);
  c.rect(px + 1, armY - 1, 3, 4, sh); // clamp on the pole
  c.rect(ax, armY, 2, ay - armY, mid);
  c.rect(ax, armY, 1, ay - armY, li);
  c.rect(ax - 1, armY - 1, 4, 3, sh); // elbow
}

/** Cool light from the tablet: lifts what's there towards GLOW in two flat steps, dithered at the seam. */
function glow(c, cx, cy, r, strength = 0.35) {
  for (let y = 0; y < c.h; y++)
    for (let x = 0; x < c.w; x++) {
      const p = c.get(x, y);
      if (!p) continue;
      const u = Math.hypot((x - cx) / 1.4, y - cy) / r + (bt(x, y) - 0.5) * 0.12;
      if (u < 0.5) c.set(x, y, mixHex(p, GLOW, strength));
      else if (u < 1) c.set(x, y, mixHex(p, GLOW, strength * 0.45));
    }
}

// ---------- the four roles ----------

const SKIN = { fair: ["#C9785E", "#F2B48E", "#FFDCC0"], tan: ["#9A5A44", "#D08E62", "#F0B888"], deep: ["#5A2E34", "#8E5240", "#B87852"] };
const ROLES = {
  // White coat over navy, stethoscope at the neck
  doctor: { skin: SKIN.tan, hair: ["#241A3E", "#40305C", "#6A5680"], style: "short", top: ["#9A96BC", "#D4D2EA", "#FFFDF7"], legs: ["#22285A", "#36407E", "#5A68A8"] },
  // Ward scrubs, top and trousers
  nurse: { skin: SKIN.deep, hair: ["#140E30", "#2A1C44", "#4A3460"], style: "bun", top: ["#1E6A8A", "#38A8C4", "#90E0EC"], legs: ["#1E6A8A", "#2E8AA8", "#5FB8D0"] },
  // Green tabard and a white cap, carrying a tray
  catering: { skin: SKIN.fair, hair: ["#A8742A", "#E8B84E", "#FFE592"], style: "pony", top: ["#1E7A4A", "#3DB04E", "#9BDC5A"], legs: ["#241C48", "#3A2E66", "#5E4E90"] },
  // Own clothes: an amber coat, holding flowers
  visitor: { skin: SKIN.fair, hair: ["#6A2E2A", "#A8503A", "#D87A4E"], style: "long", top: ["#8A4A1C", "#C47A22", "#F2B42E"], legs: ["#2A2444", "#463E66", "#6A6090"] },
};

/** Draws a role at feet (x, y), facing left towards the bed, with what they carry. */
function role(c, name, x, y, carry = true) {
  const { head, handR } = person(c, ROLES[name], x, y, { arms: "down", face: "ok", look: -1 });
  const [hx, hy] = head;
  if (name === "doctor") {
    // Stethoscope: a grey loop round the neck with a disc on the chest
    c.rect(hx - 4, hy + 13, 1, 4, "#5E5A86");
    c.rect(hx + 4, hy + 13, 1, 4, "#5E5A86");
    c.rect(hx - 3, hy + 17, 2, 2, "#9A96BC");
  }
  if (name === "catering") {
    // White cap; in the ward, a tray with a covered plate too
    c.rect(hx - 5, hy - 1, 11, 3, "#FFFDF7");
    c.rect(hx - 5, hy + 1, 11, 1, "#B8B2D8");
  }
  if (name === "catering" && carry) {
    const [tx, ty] = handR;
    c.rect(tx - 3, ty, 12, 2, "#5E5A86");
    c.rect(tx - 3, ty, 12, 1, "#9A96BC");
    c.ellipse(tx + 3, ty - 2, 3, 2, (px, py, u, v) => (u + v < -0.3 ? "#FFFDF7" : "#B8B2D8"));
  }
  if (name === "visitor" && carry) {
    // A small bunch of flowers
    const [fx, fy] = handR;
    c.rect(fx, fy - 2, 1, 5, "#1E7A4A");
    for (const [dx, dy, col] of [[-2, -5, "#FF5A4A"], [1, -6, "#FFDC6E"], [0, -4, "#C08BFF"], [2, -4, "#FF9A80"]]) c.rect(fx + dx, fy + dy, 2, 2, col);
  }
  return head;
}

// ---------- sprites ----------

const WARD_W = 160, WARD_H = 56, WARD_FLOOR = 50;
const ARM_X = 119;

function ward(who) {
  const c = new Canvas(WARD_W, WARD_H);
  room(c, WARD_FLOOR);
  nightWindow(c, 8, 6, 34, 22);
  bed(c, 26, 102, WARD_FLOOR + 2);
  stand(c, 108, WARD_FLOOR + 2, 8, 14, ARM_X, WARD_H);
  glow(c, ARM_X, WARD_H + 4, 34, 0.3);
  if (who) role(c, who, 140, 54);
  return c.px;
}

function portrait(who) {
  const big = new Canvas(44, 60);
  const [hx, hy] = role(big, who, 22, 54, false);
  const c = new Canvas(24, 24);
  const ox = Math.round(hx) - 12, oy = Math.round(hy) - 6;
  for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) c.set(x, y, big.get(x + ox, y + oy));
  return c.px;
}

/** Nine-slice casing: rounded, lit rim on the top and left, shaded on the bottom and right. */
function frame() {
  const N = 24, R = 6, c = new Canvas(N, N);
  const [edge, shade, mid, lit] = ["#0B0820", "#1E1844", "#2E2758", "#5A5090"];
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const qx = Math.abs(x + 0.5 - N / 2) - (N / 2 - R), qy = Math.abs(y + 0.5 - N / 2) - (N / 2 - R);
      const sd = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - R;
      const inset = -sd;
      if (inset < 0 || inset >= 8) continue;
      const lightSide = x + y < N - 1;
      if (inset < 1) c.set(x, y, edge);
      else if (inset < 2) c.set(x, y, lightSide ? lit : shade);
      else if (inset < 7) c.set(x, y, mid);
      else c.set(x, y, edge);
    }
  return c.px;
}

export const SPRITES = {
  ward: () => ward(null),
  ...Object.fromEntries(Object.keys(ROLES).map((r) => [`ward-${r}`, () => ward(r)])),
  ...Object.fromEntries(Object.keys(ROLES).map((r) => [`portrait-${r}`, () => portrait(r)])),
  frame,
};

// ---------- the page's opening picture ----------

function bedsideNight() {
  const W = 320, H = 96, G = 84;
  const c = new Canvas(W, H, "#0B0820");
  room(c, G);
  nightWindow(c, 28, 10, 70, 44);
  // A curtain rail and a drawn curtain at the left of the bed space
  c.rect(110, 6, 160, 2, "#342C66");
  for (let x = 112; x < 126; x++) for (let y = 8; y < G - 4; y++) c.set(x, y, band(["#1E1844", "#2A2266", "#3A2E80"], 0.5 + Math.sin(x * 1.3) * 0.35, x, y, 0.3));
  bed(c, 132, 262, G + 4, 1.5);
  // The tablet on its arm by the head of the bed: dark casing, lit screen with a few rows of interface
  stand(c, 278, G + 4, 18, 30, 290, 40);
  const tx = 279, ty = 40, tw = 26, th = 18;
  c.rect(tx - 1, ty - 1, tw + 2, th + 2, "#0B0820");
  c.rect(tx, ty, tw, th, "#2E2758");
  c.rect(tx, ty, tw, 1, "#5A5090");
  c.rect(tx + 2, ty + 2, tw - 4, th - 4, "#E8F2FF");
  c.rect(tx + 2, ty + 2, tw - 4, 3, "#7E68D0");
  for (const [rx, ry, rw] of [[4, 7, 8], [14, 7, 8], [4, 11, 8], [14, 11, 8]]) c.rect(tx + rx, ty + ry, rw, 3, "#B8D8F4");
  glow(c, tx + tw / 2, ty + th / 2, 48, 0.28);
  // Repaint the screen after the glow so it stays the brightest thing in the room
  c.rect(tx + 2, ty + 2, tw - 4, th - 4, "#F4FAFF");
  c.rect(tx + 2, ty + 2, tw - 4, 3, "#9A86E8");
  for (const [rx, ry, rw] of [[4, 7, 8], [14, 7, 8], [4, 11, 8], [14, 11, 8]]) c.rect(tx + rx, ty + ry, rw, 3, "#C8E4FA");
  return c.px;
}

export const FIGURES = { "bedside-night": bedsideNight };
