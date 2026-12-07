// Pictures for the figures on topic pages (the `art` kind in a ```figure block, see lib/figures).

import { Canvas, band, bt, hash } from "./kit.mjs";
import { mini, person } from "./people.mjs";

// [shade, mid, light]
const AMBER = ["#B8662A", "#F6C46A", "#FFE9AE"];
const GREEN = ["#1C7A64", "#3DF5A0", "#B0FFD8"];
const BLUE = ["#2A4A8A", "#5C92D8", "#A8D4F8"];
const VIOLET = ["#4A3A90", "#8A78D8", "#C4B8F8"];
const GREY = ["#3A3466", "#6A6496", "#9A96BC"];

/** Out of the repo, into the room: a dark desk, a lit doorway, and customers talking. 320 x 96. */
function hero() {
  const W = 320, H = 96, G = 76, DOOR = 148;
  const c = new Canvas(W, H, "#0B0820");
  const night = ["#0E0A28", "#161038", "#1E1648"], warm = ["#4A2444", "#7A3C52", "#B06458", "#E09A62"];
  for (let y = 0; y < G; y++) for (let x = 0; x < W; x++) c.set(x, y, x < DOOR ? band(night, y / G, x, y) : band(warm, y / G, x, y));
  c.rect(0, G, DOOR, H - G, "#120C2E");
  c.rect(0, G, DOOR, 1, "#2A2058");
  c.rect(DOOR, G, W - DOOR, H - G, "#5A3048");
  c.rect(DOOR, G, W - DOOR, 2, "#D08E62");
  // Light from the doorway on the dark floor
  for (let y = G + 1; y < H; y++)
    for (let x = 100; x < DOOR; x++) if ((x - 100) / 48 > 0.25 + bt(x, y) * 0.5 - (y - G) * 0.01) c.set(x, y, "#4A3048");

  const screen = (x, y, w, h, s) => {
    c.rect(x - 2, y - 2, w + 4, h + 4, "#342C66");
    c.rect(x, y, w, h, "#0B1030");
    for (let j = 2; j < h - 2; j += 3)
      c.rect(x + 2 + Math.floor(hash(j, s) * 3) * 3, y + j, 4 + Math.floor(hash(j, s + 1) * (w - 16)), 1, ["#3DF5A0", "#7CC0F0", "#F6C46A"][Math.floor(hash(j, s + 2) * 3)]);
  };
  screen(18, 30, 34, 24, 1);
  screen(60, 26, 28, 28, 5);
  c.rect(33, 56, 4, 4, "#342C66");
  c.rect(72, 56, 4, 4, "#342C66");
  c.rect(10, 60, 88, 4, "#5A3444");
  c.rect(10, 60, 88, 1, "#8A5450");
  c.rect(14, 64, 4, 18, "#3A2036");
  c.rect(90, 64, 4, 18, "#3A2036");
  // The chair you just left
  c.rect(44, 54, 16, 18, "#2E2460");
  c.rect(44, 54, 16, 1, "#5A4E98");
  c.rect(44, 54, 1, 18, "#5A4E98");
  c.rect(42, 73, 20, 3, "#2E2460");
  c.rect(51, 76, 3, 9, "#4A3E80");
  c.rect(44, 85, 17, 2, "#4A3E80");

  c.rect(140, 10, 4, 74, "#E09A62");
  c.rect(140, 10, 1, 74, "#FFE0AE");
  c.rect(144, 10, 4, 74, "#8E4C44");

  for (let x = 156; x < 316; x += 12) {
    c.rect(x, 7, 12, 1, "#5A2E48");
    c.rect(x + 4, 8, 3, 4, ["#FFE9AE", "#3DF5A0", "#FF9A80"][Math.floor(x / 12) % 3]);
  }
  const bubble = (x, y, w, lines) => {
    c.rect(x + 1, y, w - 2, 12, "#FFFDF7");
    c.rect(x, y + 1, w, 10, "#FFFDF7");
    c.rect(x + 8, y + 12, 4, 1, "#FFFDF7");
    c.rect(x + 8, y + 13, 2, 2, "#FFFDF7");
    lines.forEach((l, i) => c.rect(x + 4, y + 3 + i * 4, l, 2, "#6A6496"));
  };
  person(c, "aoife", 220, 89, { arms: "hips", look: -1 });
  person(c, "m3", 258, 87, { look: -1, face: "happy" });
  person(c, "m2", 294, 89, { arms: "phone", look: -1 });
  bubble(208, 26, 30, [20, 14]);
  bubble(254, 22, 36, [27, 18]);
  person(c, "you", 172, 91, { arms: "up", look: 1, face: "happy", step: true });
  return c.px;
}

/** 101 closed shops, the first 42 (42%) in amber: "no market need". */
function shops() {
  const COLS = 17, CELL = 14;
  const c = new Canvas(COLS * CELL, 6 * CELL);
  for (let i = 0; i < 101; i++) {
    const x = (i % COLS) * CELL + 1, y = Math.floor(i / COLS) * CELL + 1, on = i < 42;
    const [shade, mid, light] = on ? AMBER : GREY;
    c.rect(x, y + 3, 11, 9, on ? "#7A3A2E" : "#2A2450");
    for (let k = 0; k < 11; k++) c.rect(x + k, y, 1, 4, k % 4 < 2 ? mid : on ? "#FFFDF7" : shade);
    c.rect(x, y, 11, 1, light);
    for (let k = 5; k < 11; k += 2) c.rect(x + 1, y + k, 9, 1, shade);
    c.rect(x, y + 11, 11, 1, "#140E30");
  }
  return c.px;
}

/** TAM, SAM and SOM as nested discs of city windows: the whole market dim, the part to win lit. */
function market() {
  const S = 112, M = 55.5;
  const c = new Canvas(S, S);
  const disc = (cy, r, edge, ramp) => {
    c.ellipse(M, cy, r, r, edge);
    c.ellipse(M, cy, r - 2, r - 2, (x, y, u, v) => band(ramp, (1 - (u + v) / 1.5) / 2, x, y, 0.4));
  };
  const windows = (cy, r, step, col, s) => {
    for (let y = 5; y < S; y += step) for (let x = 5; x < S; x += step) if ((x - M) ** 2 + (y - cy) ** 2 < r * r && hash(x, y, s) > 0.35) c.rect(x, y, 2, 3, col);
  };
  disc(M, 55, "#8A7EDC", ["#1C1650", "#241E62", "#2E2876"]);
  windows(M, 48, 7, "#5A50A8", 0);
  disc(M + 15, 38, "#A8D4F8", ["#1E4A86", "#2A62A8", "#3D79C4"]);
  windows(M + 15, 32, 6, "#8CC0EC", 2);
  disc(M + 30, 20, "#FFF6D0", ["#C47A22", "#F2B42E", "#FFDC6E"]);
  c.rect(52, 72, 2, 24, "#4E1230");
  c.rect(54, 72, 13, 8, "#FF5A4A");
  c.rect(54, 72, 13, 2, "#FFB09A");
  c.rect(46, 96, 15, 2, "#6A2E2A");
  return c.px;
}

/** Rogers' adoption curve as a crowd. The chasm is a river, with the bridge over it half built. */
function adoption() {
  const W = 320, H = 116, BASE = 100, SD = 48, GAP = 34;
  const c = new Canvas(W, H);
  const mean = 136; // x of the mean, before the gap pushes the right-hand side along
  let bank = 0;
  for (let raw = 4; raw + GAP + 6 < W; raw += 6) {
    const z = (raw + 2.5 - mean) / SD;
    const group = z < -2 ? GREEN : z < -1 ? AMBER : z < 0 ? BLUE : z < 1 ? VIOLET : GREY;
    const x = raw + (z < -1 ? 0 : GAP);
    if (z < -1) bank = raw + 7;
    const n = Math.max(1, Math.round(11 * Math.exp((-z * z) / 2)));
    for (let k = n - 1; k >= 0; k--) mini(c, x, BASE - 7 - k * 8, group, ["#F2B48E", "#D08E62", "#8E5240"][Math.floor(hash(raw, k) * 3)]);
  }
  const right = bank + GAP - 2;
  for (const [x, w] of [[0, bank], [right, W - right]]) {
    c.rect(x, BASE, w, 4, "#6A6496");
    c.rect(x, BASE, w, 1, "#B8B2D8");
    c.rect(x, BASE + 4, w, 12, "#2A2450");
  }
  for (let y = BASE + 6; y < H; y++)
    for (let x = bank; x < right; x++) c.set(x, y, hash(x >> 2, y) > 0.72 ? "#7CC0F0" : y < BASE + 9 ? "#3D79C4" : "#1E3A6E");
  // Half a harp bridge from the early adopters' bank, then the part still to build
  for (let k = 0; k < 4; k++) c.line(bank + 10 - k, BASE - 30 + k * 6, bank + 16 - k * 3, BASE - 1, "#9A96BC");
  for (let k = 0; k < 32; k++) c.rect(bank + 1 + Math.round((k / 32) ** 2 * 10), BASE - k, 2, 1, "#FFFDF7");
  c.rect(bank, BASE, 18, 2, "#FFFDF7");
  c.rect(bank, BASE + 2, 18, 1, "#9A96BC");
  for (let x = bank + 20; x < right - 1; x += 4) c.rect(x, BASE, 2, 2, "#FF5A4A");
  return c.px;
}

/** The player on their own, for the middle of the "signals" figure. */
function you() {
  const c = new Canvas(30, 40);
  person(c, "you", 15, 39, { arms: "hips", face: "happy" });
  return c.px;
}

export const FIGURES = { hero, shops, market, adoption, you };
