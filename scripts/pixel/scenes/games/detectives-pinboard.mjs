// The Detective's Pinboard (MNC / Corruption & Governance): the desk, the corkboard, its pins and the
// folder you pass on at the end, plus the page's opening picture. One light, from the top left.

import { Canvas, band, bt, hash, noise } from "../kit.mjs";
import { box, BLUE, DARK, GOLD, PAPER, RED, STEEL, WOOD } from "../slotbook.mjs";

const CORK = ["#3E2430", "#5E3A34", "#7A5038", "#93663F", "#AE8049"];
const MANILA = ["#5A3428", "#A06A3C", "#D2A15E", "#F0C982"];
const NIGHT = ["#0B0820", "#121238", "#1A1E50", "#24306A"];

/** Value noise that repeats every `p` cells, so the cork tiles without a seam. */
function tileNoise(x, y, p, s) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const h = (a, b) => hash(((a % p) + p) % p, ((b % p) + p) % p, s);
  const a = h(ix, iy), b = h(ix + 1, iy), c = h(ix, iy + 1), d = h(ix + 1, iy + 1);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

/** 32 x 32 cork that repeats in both directions: soft patches, darker granules a pixel or two wide. */
function cork() {
  const N = 32, c = new Canvas(N, N);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const broad = (tileNoise(x / 8, y / 8, 4, 1) * 2 + tileNoise(x / 4, y / 4, 8, 2)) / 3;
      const grain = tileNoise(x / 2, y / 2, 16, 3);
      let v = 0.25 + broad * 0.5;
      if (grain > 0.72) v -= 0.3;
      else if (grain < 0.16) v += 0.22;
      c.set(x, y, band(CORK, v, x, y, 0.25));
    }
  return c.px;
}

/** A red push pin seen from the front and a little above: round head, collar, short steel point. 10 x 13. */
function pin() {
  const c = new Canvas(10, 13);
  c.rect(4, 9, 2, 3, STEEL[1]);
  c.rect(4, 9, 1, 3, STEEL[3]);
  c.set(4, 12, STEEL[2]);
  c.rect(2, 7, 6, 2, RED[1]);
  c.rect(2, 7, 6, 1, RED[2]);
  c.ellipse(4.5, 4.2, 3.6, 3.2, (x, y, u, v) => (u + v < -0.7 ? RED[3] : u + v < 0.5 ? RED[2] : RED[1]));
  c.set(3, 2, "#FFFFFF");
  // Dark outline round the head and collar only (the steel point stays thin)
  const edge = [];
  for (let y = 0; y < 13; y++)
    for (let x = 0; x < 10; x++)
      if (!c.get(x, y) && y < 10 && [[1, 0], [0, 1], [-1, 0], [0, -1]].some(([dx, dy]) => RED.includes(c.get(x + dx, y + dy)))) edge.push([x, y]);
  for (const [x, y] of edge) c.set(x, y, RED[0]);
  return c.px;
}

/** A closed manila folder with papers inside and an empty stamp box (the words are HTML). 72 x 48. */
function folder() {
  const c = new Canvas(72, 48);
  // Back cover and tab
  c.rect(4, 2, 22, 6, MANILA[1]);
  c.rect(4, 2, 22, 1, MANILA[2]);
  c.rect(3, 6, 66, 38, MANILA[1]);
  // Papers peeking out of the top
  box(c, 8, 5, 52, 6, PAPER);
  box(c, 12, 3, 48, 6, PAPER);
  for (let x = 16; x < 54; x += 5) c.rect(x, 5, 3, 1, PAPER[1]);
  // Front cover: lit top and left, shade bottom and right
  c.rect(2, 9, 68, 37, MANILA[2]);
  for (let x = 2; x < 70; x++) for (let y = 40; y < 46; y++) if (y > 41 || bt(x, y) < (y - 39) / 3) c.set(x, y, MANILA[1]);
  c.rect(2, 9, 68, 1, MANILA[3]);
  c.rect(2, 9, 1, 37, MANILA[3]);
  c.rect(69, 10, 1, 36, MANILA[1]);
  c.rect(3, 45, 67, 1, MANILA[1]);
  c.rect(1, 8, 70, 1, MANILA[0]);
  c.rect(1, 46, 70, 1, MANILA[0]);
  c.rect(1, 8, 1, 39, MANILA[0]);
  c.rect(70, 8, 1, 39, MANILA[0]);
  // The stamp: a red double border, slightly worn
  const sx = 14, sy = 18, sw = 44, sh = 16;
  for (let i = 0; i < sw; i++)
    for (const yy of [sy, sy + 1, sy + sh - 2, sy + sh - 1]) if (hash(i, yy, 7) > 0.12) c.set(sx + i, yy, RED[1]);
  for (let j = 0; j < sh; j++) for (const xx of [sx, sx + 1, sx + sw - 2, sx + sw - 1]) if (hash(xx, j, 8) > 0.12) c.set(xx, sy + j, RED[1]);
  return c.px;
}

/** The desk at night: a window on Zurich in the rain, papers, a coffee cup and a desk lamp. 160 x 56. */
function desk() {
  const W = 160, H = 56, TOP = 41;
  const c = new Canvas(W, H, DARK[0]);
  const wall = ["#120C2E", "#1A1440", "#221A4E", "#2C2260"];
  for (let y = 0; y < TOP; y++) for (let x = 0; x < W; x++) c.set(x, y, band(wall, 0.2 + y / 70 + Math.max(0, 1 - Math.hypot(x - 138, y - 30) / 48) * 0.55, x, y, 0.3));

  // Window on Zurich: night sky, the old town's roofs and twin towers, rain on the glass
  const wx = 8, wy = 4, ww = 62, wh = 32;
  for (let y = wy; y < wy + wh; y++) for (let x = wx; x < wx + ww; x++) c.set(x, y, band(NIGHT, 0.15 + (y - wy) / wh * 0.9, x, y, 0.4));
  const skyline = [];
  for (let x = wx; x < wx + ww; x++) skyline[x] = wy + wh - 6 - Math.floor(noise(x / 6, 0, 4) * 6);
  // Twin towers with pointed caps
  for (const tx of [wx + 30, wx + 38]) {
    for (let x = tx; x < tx + 5; x++) skyline[x] = Math.min(skyline[x], wy + 10);
    c.line(tx, wy + 10, tx + 2, wy + 5, "#0A0A24");
    c.line(tx + 4, wy + 10, tx + 2, wy + 5, "#0A0A24");
    c.rect(tx + 1, wy + 7, 3, 3, "#0A0A24");
  }
  for (let x = wx; x < wx + ww; x++) for (let y = skyline[x]; y < wy + wh; y++) c.set(x, y, "#0A0A24");
  for (let i = 0; i < 26; i++) {
    const x = wx + 2 + Math.floor(hash(i, 1, 9) * (ww - 4)), y = skyline[x] + 2 + Math.floor(hash(i, 2, 9) * 6);
    if (y < wy + wh - 1) c.set(x, y, hash(i, 3, 9) > 0.4 ? GOLD[3] : GOLD[2]);
  }
  for (const tx of [wx + 31, wx + 39]) c.rect(tx + 1, wy + 13, 1, 2, GOLD[2]);
  // Rain: thin slanted streaks, and a few drops running down the glass
  for (let i = 0; i < 60; i++) {
    const x = wx + Math.floor(hash(i, 4, 9) * ww), y = wy + Math.floor(hash(i, 5, 9) * (wh - 3));
    c.set(x, y, "#5A6EA8");
    c.set(x - 1, y + 1, "#3E4E88");
  }
  for (let i = 0; i < 7; i++) {
    const x = wx + 3 + Math.floor(hash(i, 6, 9) * (ww - 6)), y = wy + 3 + Math.floor(hash(i, 7, 9) * (wh - 10));
    c.rect(x, y, 1, 3, "#7C92C8");
    c.set(x, y + 3, BLUE[3]);
  }
  // Frame and mullions
  const frame = WOOD;
  c.rect(wx - 3, wy - 3, ww + 6, 3, frame[2]);
  c.rect(wx - 3, wy - 3, ww + 6, 1, frame[3]);
  c.rect(wx - 3, wy, 3, wh, frame[2]);
  c.rect(wx - 3, wy, 1, wh, frame[3]);
  c.rect(wx + ww, wy, 3, wh, frame[1]);
  c.rect(wx - 3, wy + wh, ww + 6, 3, frame[1]);
  c.rect(wx - 4, wy + wh + 1, ww + 8, 2, frame[2]);
  c.rect(wx + ww / 2 - 1, wy, 2, wh, frame[1]);
  c.rect(wx + ww / 2 - 1, wy, 1, wh, frame[2]);
  c.rect(wx, wy + 14, ww, 2, frame[1]);
  c.rect(wx, wy + 14, ww, 1, frame[2]);

  // Desk top and front
  for (let y = TOP; y < H; y++)
    for (let x = 0; x < W; x++) {
      const pool = Math.max(0, 1 - Math.hypot((x - 122) / 34, (y - TOP - 3) / 8));
      c.set(x, y, y < TOP + 6 ? band(WOOD, 0.55 + pool * 0.45, x, y, 0.35) : WOOD[1]);
    }
  c.rect(0, TOP, W, 1, WOOD[3]);
  c.rect(0, TOP + 6, W, 1, WOOD[0]);

  // A stack of papers
  for (let i = 0; i < 3; i++) box(c, 78 + i, TOP - 2 - i * 2, 26, 2, PAPER);
  c.rect(82, TOP - 6, 14, 1, PAPER[1]);

  // Coffee cup: white mug, dark coffee, handle on the right, a wisp of steam
  const mx = 108, my = TOP - 11;
  c.rect(mx, my, 10, 11, PAPER[2]);
  c.rect(mx, my, 1, 11, PAPER[3]);
  c.rect(mx + 8, my + 1, 2, 10, PAPER[1]);
  c.rect(mx, my, 10, 2, "#3A1E1E");
  c.rect(mx + 1, my, 8, 1, "#5A2E24");
  c.rect(mx + 10, my + 3, 3, 1, PAPER[1]);
  c.rect(mx + 12, my + 3, 1, 5, PAPER[1]);
  c.rect(mx + 10, my + 7, 3, 1, PAPER[1]);
  c.rect(mx - 1, my - 1, 12, 1, PAPER[0]);
  c.rect(mx - 1, my, 1, 11, PAPER[0]);
  c.rect(mx + 3, my - 4, 1, 2, "#4A4678");
  c.rect(mx + 4, my - 6, 1, 2, "#4A4678");

  // Desk lamp: weighted base, two arms, a shade tipped toward the papers, warm light under it
  const lx = 142;
  c.rect(lx - 7, TOP - 3, 14, 3, STEEL[2]);
  c.rect(lx - 7, TOP - 3, 14, 1, STEEL[3]);
  c.rect(lx - 7, TOP - 1, 14, 1, STEEL[1]);
  c.line(lx, TOP - 3, lx + 6, TOP - 20, STEEL[1]);
  c.line(lx + 1, TOP - 3, lx + 7, TOP - 20, STEEL[2]);
  c.line(lx + 6, TOP - 20, lx - 6, TOP - 30, STEEL[1]);
  c.line(lx + 7, TOP - 21, lx - 5, TOP - 31, STEEL[2]);
  c.rect(lx + 5, TOP - 21, 3, 3, STEEL[3]);
  for (let j = 0; j < 9; j++) c.rect(lx - 16 + j, TOP - 31 + j, 12 - j, 1, j < 2 ? GOLD[3] : j < 6 ? GOLD[2] : GOLD[1]);
  c.rect(lx - 16, TOP - 31, 6, 1, GOLD[3]);
  c.rect(lx - 15, TOP - 22, 6, 1, "#FFF6D0");
  c.rect(lx - 14, TOP - 21, 4, 1, "#FFFDF7");
  return c.px;
}

/** Opening picture: an audit log on a screen, one line half rubbed out by an eraser. 320 x 96. */
function auditLogErased() {
  const W = 320, H = 96, G = 80;
  const c = new Canvas(W, H, "#0B0820");
  for (let y = 0; y < G; y++)
    for (let x = 0; x < W; x++) c.set(x, y, band(["#0B0820", "#120C2E", "#1A1440", "#221A4E"], 0.15 + Math.max(0, 1 - Math.hypot((x - 160) / 150, (y - 40) / 60)) * 0.85, x, y, 0.3));
  for (let y = G; y < H; y++) for (let x = 0; x < W; x++) c.set(x, y, band(WOOD, y < G + 5 ? 0.6 : 0.2, x, y, 0.3));
  c.rect(0, G, W, 1, WOOD[3]);
  c.rect(0, G + 5, W, 1, WOOD[0]);

  // Monitor
  const sx = 72, sy = 8, sw = 176, sh = 60;
  c.rect(sx - 5, sy - 5, sw + 10, sh + 10, DARK[3]);
  c.rect(sx - 5, sy - 5, sw + 10, 1, "#7A70B0");
  c.rect(sx - 5, sy - 5, 1, sh + 10, "#7A70B0");
  c.rect(sx + sw + 4, sy - 4, 1, sh + 9, DARK[1]);
  c.rect(sx - 4, sy + sh + 4, sw + 9, 1, DARK[1]);
  c.rect(sx, sy, sw, sh, "#070B24");
  c.rect(152, sy + sh + 5, 16, 6, DARK[2]);
  c.rect(152, sy + sh + 5, 1, 6, DARK[3]);
  c.rect(140, G - 3, 40, 3, DARK[2]);
  c.rect(140, G - 3, 40, 1, DARK[3]);

  // Log lines: a timestamp, who, then what they did
  const rows = 8, ERASED = 5;
  const lineY = (i) => sy + 5 + i * 7;
  const lines = [];
  for (let i = 0; i < rows; i++) {
    const y = lineY(i);
    const segs = [[sx + 6, 18, "#5E5A86"], [sx + 28, 12, i % 3 === 0 ? "#F6C46A" : "#7CC0F0"]];
    let x = sx + 44;
    for (let k = 0; k < 4; k++) {
      const w = 8 + Math.floor(hash(i, k, 3) * 22);
      if (x + w > sx + sw - 6) break;
      segs.push([x, w, "#3DF5A0"]);
      x += w + 3;
    }
    lines.push(segs);
    for (const [x0, w, col] of segs) c.rect(x0, y, w, 2, col);
  }
  // The rubbed-out line: smudged to the screen colour from the middle on, a few ghosts left
  const ey = lineY(ERASED);
  for (let x = sx + 40; x < sx + sw - 4; x++)
    for (let y = ey - 1; y < ey + 3; y++) {
      const t = (x - (sx + 40)) / 40;
      if (bt(x, y) < Math.min(1, t)) c.set(x, y, t > 1.6 ? "#070B24" : "#14183A");
    }
  c.rect(sx + 2, ey - 1, 2, 4, RED[2]);

  // The eraser, tipped over the line: a pink rubber end and a blue paper sleeve
  const ex = 196, eyy = ey - 12;
  const along = [0.86, 0.5];
  const across = [-0.5, 0.86];
  for (let a = 0; a < 40; a++)
    for (let b = 0; b < 12; b++) {
      const x = ex + a * along[0] + b * across[0], y = eyy + a * along[1] + b * across[1];
      const sleeve = a > 14;
      const ramp = sleeve ? BLUE : ["#7A2A4A", "#D06A8A", "#F29AB4", "#FFD0DC"];
      const v = b < 2 ? 0.95 : b > 9 ? 0.2 : 0.6;
      c.set(x, y, band(ramp, v, Math.round(x), Math.round(y), 0.2));
      c.set(x + 0.5, y, band(ramp, v, Math.round(x), Math.round(y), 0.2));
    }
  // Crumbs below it
  for (let i = 0; i < 9; i++) c.rect(sx + 120 + Math.floor(hash(i, 1, 5) * 40), ey + 4 + Math.floor(hash(i, 2, 5) * 6), 2, 1, "#C0607E");

  // Keyboard
  c.rect(110, G + 1, 100, 4, DARK[2]);
  c.rect(110, G + 1, 100, 1, DARK[3]);
  for (let x = 113; x < 207; x += 5) c.rect(x, G + 2, 3, 2, DARK[3]);
  return c.px;
}

export const SPRITES = { desk, cork, pin, folder };
export const FIGURES = { "audit-log-erased": auditLogErased };
