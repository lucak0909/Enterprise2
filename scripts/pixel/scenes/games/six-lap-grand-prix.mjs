// Six-Lap Grand Prix: FarmLink's six-week cycle as a six-lap kart race through Irish farmland.
// The player's own kart is drawn by components/KartSprite.tsx on top of these pictures, so none of
// them has a kart in it (except the page figures, which can't know the reader's colours).
//
// The stage is 160 x 90. Light from the top left. Night blues in the garage; soft, low-saturation
// greens for the farmland (an overcast Irish afternoon); the crates are plain wood with a paper label.

import { Canvas, band, clamp, fbm, hash } from "../kit.mjs";
import { person, mini } from "../people.mjs";
import { box, WOOD, STEEL, GOLD, GREEN, RED, BLUE, PAPER } from "../slotbook.mjs";

export const STAGE_W = 160;
export const STAGE_H = 90;
const INK = "#0B0820";

// ---------- shared bits ----------
const ramp4 = (c, x, y, w, h, [d, s, m, l]) => {
  c.rect(x, y, w, h, m);
  c.rect(x, y, w, 1, l);
  c.rect(x, y, 1, h, l);
  c.rect(x, y + h - 1, w, 1, s);
  c.rect(x + w - 1, y, 1, h, s);
  return d;
};

/** A chequered strip (flags, the start line). */
function chequer(c, x, y, w, h, n = 2, [a, b] = ["#FFFDF7", "#140E30"]) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) c.set(x + i, y + j, (Math.floor(i / n) + Math.floor(j / n)) % 2 ? b : a);
}

// ---------- icons for the four cool-down choices (16 x 16) ----------
function iconPhone() {
  const c = new Canvas(16, 16);
  box(c, 4, 1, 8, 14, STEEL);
  c.rect(5, 3, 6, 9, "#1E2A5E");
  c.rect(5, 3, 6, 4, "#3D79C4");
  c.rect(6, 4, 3, 1, "#D6F0FF"); // a call coming through
  c.rect(6, 8, 4, 1, "#7CC0F0");
  c.rect(6, 10, 2, 1, "#7CC0F0");
  c.rect(7, 13, 2, 1, STEEL[1]);
  return c;
}

function iconWellies() {
  const c = new Canvas(16, 16);
  const W = ["#0E3A32", "#1F7050", "#2FA068", "#7AD8A0"];
  for (const x of [1, 8]) {
    c.rect(x + 1, 2, 5, 10, W[2]);
    c.rect(x + 1, 2, 1, 10, W[3]);
    c.rect(x + 5, 2, 1, 10, W[1]);
    c.rect(x + 1, 11, 7, 3, W[2]);
    c.rect(x + 1, 11, 7, 1, W[3]);
    c.rect(x + 1, 13, 7, 1, W[0]);
    c.rect(x + 1, 1, 5, 1, W[1]);
    c.rect(x + 2, 6, 3, 1, "#5E4430"); // mud
    c.rect(x + 1, 12, 6, 1, "#7A5634");
  }
  return outline(c);
}

function iconLaptop() {
  const c = new Canvas(16, 16);
  box(c, 2, 2, 12, 9, STEEL);
  c.rect(3, 3, 10, 7, "#14204A");
  // Rust-orange code lines
  [[4, 4, 5], [5, 6, 6], [5, 8, 3]].forEach(([x, y, w]) => c.rect(x, y, w, 1, "#E8743A"));
  c.rect(10, 8, 2, 1, "#FF5A4A");
  c.rect(0, 11, 16, 2, STEEL[2]);
  c.rect(0, 11, 16, 1, STEEL[3]);
  c.rect(0, 12, 16, 1, STEEL[1]);
  c.rect(6, 11, 4, 1, STEEL[1]);
  return c;
}

function iconDoor() {
  const c = new Canvas(16, 16);
  box(c, 1, 1, 14, 14, ["#140E30", "#3A3470", "#5E5A86", "#9A96BC"]);
  for (let y = 3; y < 13; y += 2) c.rect(2, y, 12, 1, "#3A3470");
  c.rect(6, 13, 4, 1, "#D4D2EA"); // handle
  // a gap at the bottom with light from outside, the way to the betting table
  c.rect(2, 14, 12, 1, "#F2B42E");
  return c;
}

/** One dark pixel round anything solid. */
function outline(c, col = INK) {
  const out = [];
  for (let y = 0; y < c.h; y++)
    for (let x = 0; x < c.w; x++)
      if (!c.get(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => c.get(x + dx, y + dy) && c.get(x + dx, y + dy) !== col)) out.push([x, y]);
  for (const [x, y] of out) c.set(x, y, col);
  return c;
}

// ---------- the garage at night ----------
function garage() {
  const c = new Canvas(STAGE_W, STAGE_H, INK);
  // Back wall: corrugated panels, darker away from the lamp.
  const WALL = ["#100C2C", "#181440", "#221C52", "#2E2864"];
  for (let y = 0; y < 62; y++)
    for (let x = 0; x < 160; x++) {
      const d = Math.hypot((x - 70) / 90, (y - 6) / 70);
      // the lamp's cone: one band lighter, flat, widening as it falls
      const cone = y > 11 && Math.abs(x - 71.5) < 3 + (y - 12) * 0.55 ? 0.22 : 0;
      let col = band(WALL, 1 - d + cone, x, y, 0.4);
      if (x % 8 === 0) col = WALL[0];
      c.set(x, y, col);
    }
  // Floor: concrete, a pool of lamp light in the middle.
  const FLOOR = ["#141032", "#211C48", "#2E285C", "#423C74", "#5A5288"];
  for (let y = 62; y < 90; y++)
    for (let x = 0; x < 160; x++) {
      const d = Math.hypot((x - 72) / 70, (y - 76) / 16);
      c.set(x, y, band(FLOOR, 0.95 - d * 0.7, x, y, 0.4));
    }
  c.rect(0, 62, 160, 1, "#0B0820");
  // Hanging lamp and its cone of light on the wall.
  c.rect(71, 0, 1, 8, "#3A3470");
  c.rect(66, 8, 11, 3, "#5E5A86");
  c.rect(66, 8, 11, 1, "#9A96BC");
  c.rect(68, 11, 7, 1, "#FFDC6E");
  // Tool board on the wall: spanners and a tyre.
  box(c, 8, 14, 34, 22, ["#140E30", "#2A2458", "#342C66", "#4A4290"]);
  [[12, 18], [17, 18], [22, 18]].forEach(([x, y], i) => {
    c.rect(x, y, 2, 10 - i * 2, STEEL[2]);
    c.rect(x - 1, y, 4, 2, STEEL[3]);
  });
  c.ellipse(34, 25, 6, 6, (x, y, u, v) => (u * u + v * v < 0.3 ? "#2A2458" : u + v < -0.4 ? "#3B3946" : "#1E1C26"));
  // Workbench on the left with the phone and the laptop on it.
  box(c, 2, 50, 58, 5, WOOD);
  c.rect(4, 55, 3, 18, WOOD[1]);
  c.rect(54, 55, 3, 18, WOOD[1]);
  c.rect(4, 64, 53, 2, WOOD[0]);
  // laptop, lid open, Rust code glowing
  box(c, 34, 38, 16, 11, STEEL);
  c.rect(35, 39, 14, 9, "#14204A");
  [[36, 40, 7], [37, 42, 8], [37, 44, 5], [36, 46, 6]].forEach(([x, y, w]) => c.rect(x, y, w, 1, "#E8743A"));
  c.rect(31, 49, 22, 1, STEEL[3]);
  // phone, screen lit with an incoming call
  box(c, 14, 45, 5, 5, STEEL);
  c.rect(15, 46, 3, 3, "#7CC0F0");
  c.rect(15, 46, 3, 1, "#D6F0FF");
  // glow of the screens on the bench
  c.rect(33, 50, 20, 1, "#C47A22");
  c.rect(13, 50, 7, 1, "#C47A22");
  // Wellies by the bench, splashed with mud.
  const W = ["#0E3A32", "#1F7050", "#2FA068", "#7AD8A0"];
  for (const x of [64, 70]) {
    c.rect(x, 66, 5, 11, W[2]);
    c.rect(x, 66, 1, 11, W[3]);
    c.rect(x + 4, 66, 1, 11, W[1]);
    c.rect(x, 75, 7, 3, W[2]);
    c.rect(x, 75, 7, 1, W[3]);
    c.rect(x, 77, 7, 1, W[0]);
    c.rect(x + 1, 70, 3, 1, "#5E4430");
    c.rect(x, 76, 6, 1, "#7A5634");
  }
  // Roll-up garage door on the right, a line of daylight under it.
  box(c, 118, 12, 40, 51, ["#140E30", "#3A3470", "#4A4290", "#6A62A8"]);
  for (let y = 14; y < 61; y += 3) c.rect(119, y, 38, 1, "#2A2458");
  c.rect(119, 61, 38, 1, "#F2B42E");
  c.rect(119, 62, 38, 1, "#C47A22");
  // daylight spilling under the door: two flat bands
  c.rect(116, 63, 44, 1, "#5A4250");
  c.rect(120, 64, 36, 1, "#3E3058");
  c.rect(134, 56, 8, 2, "#D4D2EA");
  c.rect(116, 10, 44, 2, "#2A2458");
  return c;
}

// ---------- the trailer and the crates ----------
export const SLOT = 8;
export const BAY_X = 8;
export const BAY_Y = 6; // top of the bay
export const BAY_FLOOR = 28; // crates stand on this row
const TRAILER_W = 160;
const TRAILER_H = 46;

function trailer() {
  const c = new Canvas(TRAILER_W, TRAILER_H);
  const BODY = ["#0E2A40", "#1E5A70", "#2E8A90", "#7CD0C4"];
  // Box: roof, back wall (seen through the open side), floor
  box(c, BAY_X - 4, 1, 18 * SLOT + 8, 5, BODY);
  c.rect(BAY_X - 4, 6, 4, 23, BODY[1]);
  c.rect(BAY_X - 4, 6, 1, 23, BODY[2]);
  c.rect(BAY_X + 18 * SLOT, 6, 4, 23, BODY[1]);
  c.rect(BAY_X + 18 * SLOT + 3, 6, 1, 23, BODY[0]);
  c.rect(BAY_X, 6, 18 * SLOT, 22, "#120E34");
  for (let x = 0; x < 18 * SLOT; x++) for (let y = 6; y < 28; y++) if (y < 8) c.set(BAY_X + x, y, "#0B0820");
  // Floor with a slot mark every person-week
  c.rect(BAY_X, 28, 18 * SLOT, 3, WOOD[2]);
  c.rect(BAY_X, 28, 18 * SLOT, 1, WOOD[3]);
  c.rect(BAY_X, 30, 18 * SLOT, 1, WOOD[1]);
  for (let i = 0; i <= 18; i++) c.rect(BAY_X + i * SLOT, 24, 1, 4, i % 6 === 0 ? "#3A3470" : "#241E4E");
  // Chassis, mudguards and wheels
  c.rect(BAY_X - 4, 31, 18 * SLOT + 8, 3, STEEL[1]);
  c.rect(BAY_X - 4, 31, 18 * SLOT + 8, 1, STEEL[2]);
  for (const wx of [104, 124]) {
    c.ellipse(wx, 38, 7, 7, (x, y, u, v) => (u * u + v * v < 0.16 ? STEEL[2] : u * u + v * v < 0.42 ? "#3B3946" : u + v < -0.6 ? "#3B3946" : "#1E1C26"));
    c.rect(wx - 8, 31, 17, 2, BODY[2]);
    c.rect(wx - 8, 31, 17, 1, BODY[3]);
  }
  // Hitch to the kart (off to the right)
  c.rect(BAY_X + 18 * SLOT + 4, 32, 6, 2, STEEL[2]);
  c.rect(BAY_X + 18 * SLOT + 9, 31, 2, 4, STEEL[1]);
  // Jockey wheel at the front
  c.rect(2, 34, 2, 6, STEEL[1]);
  c.rect(1, 40, 4, 3, "#1E1C26");
  return outline(c);
}

/** The shutter that comes down when the plan is locked. */
function shutter() {
  const c = new Canvas(18 * SLOT, 22);
  for (let y = 0; y < 22; y++) c.rect(0, y, 18 * SLOT, 1, y % 3 === 0 ? "#1E5A70" : y % 3 === 1 ? "#2E8A90" : "#256E80");
  c.rect(0, 21, 18 * SLOT, 1, "#0E2A40");
  c.rect(68, 18, 8, 2, "#D4D2EA");
  return c;
}

// Labels for each pitch, drawn small on a paper tag.
const ICONS = {
  // sync bug: a beetle
  d: ["..#.#..", "...#...", ".#####.", "#.###.#", ".#####.", "#.###.#", ".#####."],
  // dark mode: a crescent moon
  c: ["..###..", ".##....", "##.....", "##.....", "##.....", ".##....", "..###.."],
  // offline mode: signal bars with a cross
  a: ["#.#...#", ".#...##", "#.#..##", "....###", "...####", "..#####", ".######"],
  // co-op upload: a milk churn with an arrow up
  b: ["...#...", "..###..", ".#.#.#.", "...#...", ".#####.", ".#...#.", ".#####."],
  // Rust rewrite: a cog
  e: ["#.#.#..", ".####..", "##..##.", ".#..#..", "##..##.", ".####..", "#.#.#.."],
  // herd-health alerts: a cow's head with a bell
  f: ["#.....#", ".#####.", ".#.#.#.", ".#####.", "..###..", "..#.#..", "...#..."],
};
const LABEL_INK = { d: "#A02838", c: "#342C66", a: "#1E2A5E", b: "#1F7050", e: "#A8501E", f: "#6A2E2A" };

/** A wooden crate `slots` person-weeks long, with a paper tag. */
function crate(key, slots) {
  const w = slots * SLOT - 1, h = 16;
  const c = new Canvas(w, h);
  const P = key === "e" ? ["#3A1A2A", "#7A3E3A", "#A85E48", "#D48A5A"] : WOOD;
  box(c, 0, 0, w, h, P);
  // planks
  c.rect(1, 5, w - 2, 1, P[1]);
  c.rect(1, 10, w - 2, 1, P[1]);
  // corner battens
  for (const x of [0, w - 3]) { c.rect(x, 0, 3, h, P[1]); c.rect(x, 0, 1, h, P[3]); }
  // a batten every four person-weeks on the long crates
  for (let x = 4 * SLOT - 1; x < w - 4; x += 4 * SLOT) { c.rect(x, 0, 2, h, P[1]); c.rect(x, 0, 1, h, P[3]); }
  // paper tag with the icon
  const tx = Math.floor(w / 2) - 5;
  box(c, tx, 3, 11, 10, PAPER.slice(0).reverse().slice(0, 1).concat(["#B8B2D8", "#FFFDF7", "#FFFFFF"]));
  ICONS[key].forEach((row, j) => [...row].forEach((p, i) => p === "#" && c.set(tx + 2 + i, 4 + j + 1, LABEL_INK[key])));
  return c;
}

// ---------- the farmland circuit ----------
// Two layers that loop every 320 pixels: the far one (sky, hills, fields) and the near one
// (hedges, the milking parlour, the co-op, cows and the track). The near one scrolls twice as fast.
const LOOP = 320;
const SKY = ["#8EA0C4", "#A6B4D0", "#BCC6DA", "#D2D8E4"];
const HILL = ["#3E5C6A", "#4C6E72", "#5C8078", "#6E927E"];
const FIELD = ["#2E5A3E", "#3C6E44", "#4E8248", "#66984E", "#84AC58"];

function far() {
  const c = new Canvas(LOOP, 56);
  for (let y = 0; y < 56; y++) for (let x = 0; x < LOOP; x++) c.set(x, y, band(SKY, 1 - y / 30, x, y, 0.2));
  // soft cloud bands (lit on top, flat underneath)
  for (let x = 0; x < LOOP; x++) {
    const v = fbm(x / 40, 1.5, 4);
    const top = 8 + Math.round(v * 6);
    if (v > 0.42) for (let y = top - 2; y < 15; y++) c.set(x, y, y <= top ? "#E4E6EE" : "#C4CAD8");
  }
  // rolling hills that repeat every LOOP
  const hill = (x) => 30 - 6 * Math.sin((x / LOOP) * Math.PI * 2 * 2) - 3 * Math.sin((x / LOOP) * Math.PI * 2 * 3 + 1);
  for (let x = 0; x < LOOP; x++) for (let y = Math.round(hill(x)); y < 56; y++) c.set(x, y, band(HILL, 1 - (y - hill(x)) / 12, x, y, 0.4));
  // patchwork fields with stone walls between them
  for (let x = 0; x < LOOP; x++)
    for (let y = 38; y < 56; y++) {
      const patch = Math.floor((x + (y - 38) * 1.5) / 40) % 3;
      c.set(x, y, FIELD[1 + patch]);
      if ((x + Math.round((y - 38) * 1.5)) % 40 === 0) c.set(x, y, "#8A8A9A");
    }
  for (let x = 0; x < LOOP; x++) { c.set(x, 38, "#9A9AAA"); c.set(x, 46, FIELD[0]); c.set(x, 47, FIELD[0]); }
  return c;
}

/** A black and white Friesian, 12 x 8, facing right or left, grazing or looking up. */
function cow(c, x, y, { left = false, graze = false } = {}) {
  const px = (i, j, col) => c.set(left ? x + 11 - i : x + i, y + j, col);
  const B = "#1A1626", Wt = "#F2F0F6", S = "#B8B4C8", P = "#E8A0A8";
  for (let i = 1; i < 10; i++) for (let j = 1; j < 5; j++) px(i, j, (i * 3 + j * 2) % 7 < 3 || (i > 5 && j < 3) ? B : j === 4 ? S : Wt);
  // legs
  [1, 3, 7, 9].forEach((i) => { px(i, 5, B); px(i, 6, i < 5 ? S : Wt); px(i, 7, B); });
  // head
  const hy = graze ? 4 : 0;
  px(10, hy + 1, B); px(11, hy + 1, B); px(10, hy + 2, Wt); px(11, hy + 2, B); px(11, hy + 3, P); px(10, hy + 3, P);
  px(10, hy, S);
  // tail
  px(0, 1, B); px(0, 2, B); px(0, 3, B);
}

function parlour(c, x, y) {
  // Long low milking parlour: white walls, green roof, a row of small windows.
  const ROOF = ["#1E4A3A", "#2C6A48", "#3E8A56", "#5EA868"];
  for (let i = 0; i < 44; i++) for (let j = 0; j < 6; j++) c.set(x + i + (5 - j), y + j, j === 0 ? ROOF[3] : band(ROOF, 0.8 - j / 7, x + i, y + j, 0.3));
  c.rect(x + 2, y + 6, 46, 10, "#D8D6E4");
  c.rect(x + 2, y + 6, 46, 1, "#B0AEC4");
  c.rect(x + 47, y + 6, 1, 10, "#9A96B0");
  for (let i = 0; i < 6; i++) c.rect(x + 6 + i * 6, y + 9, 3, 2, "#3A4A6E");
  c.rect(x + 40, y + 9, 5, 7, "#5E5A86");
  // the bulk milk tank beside it
  c.ellipse(x + 54, y + 10, 4, 6, (xx, yy, u) => (u < -0.3 ? "#E4E2EE" : u < 0.4 ? "#B8B4CC" : "#8A86A4"));
  c.rect(x + 51, y + 16, 7, 1, "#5E5A86");
}

function coop(c, x, y) {
  // The co-op: a big shed with a curved roof, a feed silo and a sign board.
  const SHED = ["#2A2A4A", "#5A6488", "#8692B0", "#B4BED4"];
  for (let i = 0; i < 46; i++) {
    const top = y + Math.round(4 - 4 * Math.sin((i / 45) * Math.PI));
    for (let j = top; j < y + 22; j++) c.set(x + i, j, j - top < 1 ? SHED[3] : i % 4 === 0 ? SHED[1] : SHED[2]);
  }
  c.rect(x + 14, y + 12, 16, 10, "#3A3470");
  for (let j = 13; j < 22; j += 2) c.rect(x + 14, y + j, 16, 1, "#2A2458");
  // sign: a green board with a white stripe (no words in the picture)
  c.rect(x + 12, y + 6, 20, 4, "#1F7050");
  c.rect(x + 13, y + 7, 18, 1, "#FFFDF7");
  // silo
  c.rect(x + 50, y - 6, 9, 28, "#C4C2D6");
  c.rect(x + 50, y - 6, 2, 28, "#E4E2EE");
  c.rect(x + 57, y - 6, 2, 28, "#8A86A4");
  c.rect(x + 49, y - 8, 11, 2, "#8A86A4");
  c.rect(x + 51, y - 10, 7, 2, "#B8B4CC");
  for (let j = 0; j < 28; j += 5) c.rect(x + 50, y - 6 + j, 9, 1, "#9A96B0");
}

const TRACK_Y = 66; // top kerb of the track

function near() {
  const c = new Canvas(LOOP, STAGE_H);
  // near field and the hedge line, the buildings sit in the field
  for (let x = 0; x < LOOP; x++) for (let y = 50; y < TRACK_Y; y++) c.set(x, y, band(FIELD, 0.3 + (y - 50) / 26, x, y, 0.4));
  parlour(c, 22, 34);
  coop(c, 190, 28);
  // Friesians in the field
  [[96, 52, {}], [116, 56, { graze: true }], [140, 51, { left: true }], [256, 53, { graze: true, left: true }], [282, 57, {}], [12, 57, { graze: true }]].forEach(([x, y, o]) => cow(c, x, y, o));
  // hedge just behind the track: dark green clumps
  for (let x = 0; x < LOOP; x++) {
    const top = TRACK_Y - 4 - Math.round(fbm(x / 6, 0.5, 9) * 3);
    for (let y = top; y < TRACK_Y; y++) c.set(x, y, y === top ? "#4E8248" : y < top + 2 ? "#2E5A3E" : "#1E3A30");
  }
  // kerb (red and white), tarmac, the white edge line, grass verge at the bottom
  for (let x = 0; x < LOOP; x++) {
    const k = Math.floor(x / 8) % 2 ? "#E04848" : "#FFFDF7";
    c.set(x, TRACK_Y, k); c.set(x, TRACK_Y + 1, k);
    c.set(x, TRACK_Y + 2, Math.floor(x / 8) % 2 ? "#A02838" : "#B8B2D8");
  }
  const TAR = ["#2A2640", "#34304E", "#3E3A5A", "#4A4668"];
  for (let x = 0; x < LOOP; x++) for (let y = TRACK_Y + 3; y < 86; y++) c.set(x, y, band(TAR, 0.75 - (y - TRACK_Y) / 30, x, y, 0.3));
  for (let x = 0; x < LOOP; x++) if (Math.floor(x / 10) % 2 === 0) c.set(x, 77, "#5E5A7E");
  for (let x = 0; x < LOOP; x++) { c.set(x, 86, "#FFFDF7"); for (let y = 87; y < 90; y++) c.set(x, y, FIELD[1]); }
  return c;
}

// ---------- things that turn up on a lap ----------
function gantry(on) {
  const c = new Canvas(56, 26);
  c.rect(2, 4, 2, 22, STEEL[1]);
  c.rect(52, 4, 2, 22, STEEL[1]);
  box(c, 0, 0, 56, 12, ["#0B0820", "#1E1844", "#2A2458", "#3A3470"]);
  for (let i = 0; i < 5; i++) {
    const x = 6 + i * 10;
    c.ellipse(x + 3, 6, 3, 3, (xx, yy, u, v) => (on ? (u + v < -0.6 ? "#FFB09A" : "#FF4F4A") : u + v < -0.6 ? "#3A2440" : "#24183A"));
  }
  return outline(c);
}

/** Three engineers and the CTO on the pit wall, the CTO on the radio. */
function pitwall() {
  const c = new Canvas(100, 50);
  const ENG = [
    { skin: ["#C9785E", "#F2B48E", "#FFDCC0"], hair: ["#3A2048", "#5E3450", "#8A5460"], style: "short", top: ["#1C7A64", "#2FC48A", "#8FF5C4"], legs: ["#22285A", "#36407E", "#5A68A8"] },
    { skin: ["#5A2E34", "#8E5240", "#B87852"], hair: ["#140E30", "#2A1C44", "#4A3460"], style: "long", top: ["#1C7A64", "#2FC48A", "#8FF5C4"], legs: ["#22285A", "#36407E", "#5A68A8"] },
    { skin: ["#C9785E", "#F2B48E", "#FFDCC0"], hair: ["#8A2E2A", "#D0552E", "#FF9A4E"], style: "pony", top: ["#1C7A64", "#2FC48A", "#8FF5C4"], legs: ["#22285A", "#36407E", "#5A68A8"] },
  ];
  person(c, ENG[0], 14, 46, { arms: "hips" });
  person(c, ENG[1], 36, 46, { arms: "down", look: 1 });
  person(c, ENG[2], 58, 46, { arms: "down", look: 1 });
  person(c, "cto", 82, 46, { arms: "phone", face: "happy", look: -1 });
  // the wall in front of them: concrete with a green and white band
  box(c, 0, 34, 100, 16, ["#2A2A4A", "#6A6A8A", "#9A98B4", "#C4C2D6"]);
  c.rect(1, 38, 98, 2, "#2FC48A");
  c.rect(1, 40, 98, 1, "#FFFDF7");
  // the pit board one of them holds up: lap counter, blank
  return outline(c);
}

/** A small stand of farmers, one of them on the phone to you. */
function stands() {
  const c = new Canvas(80, 50);
  // stand: three rows of benches under a roof
  c.rect(2, 4, 76, 3, "#5A6488");
  c.rect(2, 4, 76, 1, "#8692B0");
  c.rect(4, 7, 2, 30, "#3A3470");
  c.rect(74, 7, 2, 30, "#3A3470");
  const SH = [["#6A2450", "#B0407A", "#E880AA"], ["#2A4A8A", "#4C86D0", "#98CCF4"], ["#8A2838", "#E05048", "#FF9A80"], ["#2E7A4A", "#58B85A", "#A8E48A"], ["#B8662A", "#F6C46A", "#FFE9AE"]];
  for (let r = 0; r < 3; r++) {
    for (let i = 0; i < 9; i++) if (hash(i, r, 7) > 0.25) mini(c, 8 + i * 7 + (r % 2) * 2, 10 + r * 8, SH[Math.floor(hash(i, r, 2) * SH.length)]);
    c.rect(6, 17 + r * 8, 68, 1, "#5E5A86");
  }
  // the biggest customer, in a flat cap, on the phone
  const farmer = { skin: ["#C9785E", "#F2B48E", "#FFDCC0"], hair: ["#4A4A6A", "#6A6A8A", "#9A9AB4"], style: "short", top: ["#3A4A2A", "#5E7A3A", "#9AB45E"], legs: ["#22285A", "#36407E", "#5A68A8"] };
  const at = person(c, farmer, 56, 50, { arms: "phone", face: "flat", look: -1 });
  const [hx, hy] = at.head;
  c.rect(hx - 6, hy - 2, 14, 3, "#5E4430");
  c.rect(hx - 6, hy - 2, 14, 1, "#8A6448");
  c.rect(hx + 6, hy, 4, 1, "#5E4430");
  return outline(c);
}

/** The amber warning light on the dash: two frames, lit and dark. */
function warning() {
  const c = new Canvas(48, 24);
  for (const [ox, lit] of [[0, true], [24, false]]) {
    box(c, ox + 1, 1, 22, 22, ["#0B0820", "#1E1844", "#2A2458", "#3A3470"]);
    const col = lit ? ["#C47A22", "#F2B42E", "#FFDC6E"] : ["#2A1C30", "#3A2840", "#4A3450"];
    // a triangle with an exclamation mark
    for (let j = 0; j < 14; j++) for (let i = -j / 2 - 1; i <= j / 2 + 1; i++) c.set(ox + 12 + Math.round(i), 5 + j, j === 13 ? col[0] : i < -j / 4 ? col[2] : col[1]);
    c.rect(ox + 11, 9, 2, 5, lit ? "#2A1430" : "#1E1844");
    c.rect(ox + 11, 15, 2, 2, lit ? "#2A1430" : "#1E1844");
  }
  return c;
}

/** The marshal with the chequered flag. */
function flag() {
  const c = new Canvas(44, 50);
  const marshal = { skin: ["#5A2E34", "#8E5240", "#B87852"], hair: ["#140E30", "#2A1C44", "#4A3460"], style: "short", top: ["#B8662A", "#F6C46A", "#FFE9AE"], legs: ["#22285A", "#36407E", "#5A68A8"] };
  const at = person(c, marshal, 14, 50, { arms: "up", face: "happy", look: 1 });
  const [hx, hy] = at.handR;
  c.rect(hx, hy - 16, 1, 18, STEEL[3]);
  chequer(c, hx + 1, hy - 16, 18, 12, 3);
  return outline(c);
}

/** A puff of exhaust smoke: tech debt. */
function puff() {
  const c = new Canvas(10, 8);
  c.ellipse(4.5, 4, 4.5, 3.5, (x, y, u, v) => (u + v < -0.5 ? "#D4D2EA" : u + v < 0.6 ? "#9A96BC" : "#5E5A86"));
  return c;
}

// ---------- the podium ----------
function podium() {
  const c = new Canvas(STAGE_W, STAGE_H);
  for (let y = 0; y < STAGE_H; y++) for (let x = 0; x < STAGE_W; x++) c.set(x, y, band(["#120C2E", "#1A1440", "#221A52", "#2A2264"], 1 - y / 60, x, y, 0.4));
  // the crowd in the stands behind
  const SH = [["#6A2450", "#B0407A", "#E880AA"], ["#2A4A8A", "#4C86D0", "#98CCF4"], ["#8A2838", "#E05048", "#FF9A80"], ["#2E7A4A", "#58B85A", "#A8E48A"], ["#B8662A", "#F6C46A", "#FFE9AE"]];
  for (let r = 0; r < 3; r++) for (let i = 0; i < 22; i++) if (hash(i, r, 11) > 0.2) mini(c, 2 + i * 7 + (r % 2) * 3, 8 + r * 8, SH[Math.floor(hash(i, r, 5) * SH.length)]);
  // a bunting line of chequered flags
  for (let x = 0; x < STAGE_W; x += 10) chequer(c, x + 1, 2, 6, 4, 2);
  // steps: silver (left), gold (middle, tallest), bronze (right)
  const steps = [
    { x: 18, w: 40, h: 18, col: ["#3A3858", "#8A88A8", "#B8B6D0", "#E4E2EE"], n: "2" },
    { x: 60, w: 40, h: 28, col: GOLD, n: "1" },
    { x: 102, w: 40, h: 12, col: ["#4A2430", "#8A4A3A", "#C07A4E", "#E8A86E"], n: "8" },
  ];
  for (const s of steps) {
    box(c, s.x, 86 - s.h, s.w, s.h, s.col);
    c.rect(s.x, 86 - s.h, s.w, 2, s.col[3]);
  }
  // numbers 1, 2, 3 on the fronts (3 drawn by hand: the kit font has no 3)
  c.text(78, 86 - 28 + 8, "1", "#6A2E2A", 2);
  c.text(36, 86 - 18 + 6, "2", "#3A3858", 2);
  ["###", "..#", ".##", "..#", "###"].forEach((row, j) => [...row].forEach((p, i) => p === "#" && c.rect(119 + i * 2, 86 - 12 + 2 + j * 2, 2, 2, "#4A2430")));
  c.rect(0, 86, STAGE_W, 4, "#2E285C");
  c.rect(0, 86, STAGE_W, 1, "#5A5288");
  return c;
}

// ---------- page figures ----------
/** A plain kart in the default colours (side view, facing right), 44 x 24, feet at y + 24. */
function pageKart(c, x, y) {
  const R = ["#6A1424", "#B0202E", "#E5322D", "#FF8A6A"], Y = ["#B08A1E", "#FFD23F", "#FFF0A0"];
  const k = new Canvas(44, 24);
  // seat and driver: suit, then the helmet with a dark visor
  k.rect(16, 6, 9, 8, "#3A3170");
  k.rect(16, 6, 2, 8, "#5A4F9A");
  k.ellipse(22, 5, 5, 5, (xx, yy, u, v) => (u + v < -0.7 ? "#FFFFFF" : u > 0.45 || v > 0.55 ? "#D6CFE6" : "#FFFDF7"));
  k.rect(23, 3, 5, 3, "#2B2350");
  k.rect(24, 3, 2, 1, "#5A5090");
  // body: a low wedge, lit on top, a yellow stripe, the number plate at the nose
  k.rect(3, 13, 38, 6, R[2]);
  k.rect(3, 13, 38, 1, R[3]);
  k.rect(3, 18, 38, 1, R[1]);
  k.rect(28, 10, 13, 3, R[2]);
  k.rect(28, 10, 13, 1, R[3]);
  k.rect(1, 11, 5, 3, R[1]);
  k.rect(1, 11, 5, 1, R[2]);
  k.rect(6, 15, 22, 2, Y[1]);
  k.rect(6, 15, 22, 1, Y[2]);
  box(k, 33, 13, 7, 5, PAPER.slice(0).reverse().slice(0, 1).concat(["#B8B2D8", "#FFFDF7", "#FFFFFF"]));
  k.rect(35, 14, 3, 1, "#2B2350"); k.rect(37, 15, 1, 1, "#2B2350"); k.rect(36, 16, 1, 1, "#2B2350");
  // exhaust and tyres
  k.rect(0, 15, 3, 2, STEEL[2]);
  for (const wx of [9, 34]) k.ellipse(wx, 19, 5, 5, (xx, yy, u, v) => (u * u + v * v < 0.12 ? "#9A98A8" : u * u + v * v < 0.3 ? "#3B3946" : u + v < -0.7 ? "#646275" : "#1E1C26"));
  outline(k);
  for (let j = 0; j < 24; j++) for (let i = 0; i < 44; i++) c.set(x + i, y + j, k.get(i, j));
}

/** The kart on the grid, under the start lights, towing a trailer of crates. */
function gridTrailer() {
  const W = 320, H = 96;
  const c = new Canvas(W, H);
  const f = far(), n = near();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const ny = y - 2;
    const np = n.get(x, ny);
    c.set(x, y, np ?? f.get(x, Math.min(55, y)) ?? SKY[3]);
  }
  // the start/finish line and grid boxes on the track
  for (let y = TRACK_Y + 5; y < 86; y++) chequer(c, 250, y, 6, 1, 3);
  chequer(c, 250, TRACK_Y + 5, 6, 86 - TRACK_Y - 3, 3);
  // gantry over the line, lights lit
  const g = gantry(true);
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) c.set(226 + x, 38 + y, g.get(x, y));
  for (let y = 64; y < 74; y++) { c.set(228, y, STEEL[1]); c.set(229, y, STEEL[1]); c.set(278, y, STEEL[1]); c.set(279, y, STEEL[1]); }
  // the trailer with four crates loaded (3 + 2 + 8 + 5 = 18), hitched to the kart
  const t = trailer();
  const loads = [["d", 3], ["c", 2], ["a", 8], ["f", 5]];
  let slot = 0;
  for (const [k, s] of loads) {
    const cr = crate(k, s);
    for (let y = 0; y < cr.h; y++) for (let x = 0; x < cr.w; x++) t.set(BAY_X + slot * SLOT + x, BAY_FLOOR - 16 + y, cr.get(x, y));
    slot += s;
  }
  const tx = 4, ty = 44;
  for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) c.set(tx + x, ty + y, t.get(x, y));
  // tow bar from the hitch to the kart
  c.rect(tx + 170, ty + 33, 14, 2, STEEL[2]);
  pageKart(c, 186, 62);
  return c;
}

/** Shape Up as a circuit: Shape, the betting table, the build cycle, the week-6 check and the cool-down. */
function betsLoop() {
  const W = 320, H = 128;
  const c = new Canvas(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) c.set(x, y, band(["#0E0A26", "#140E30", "#1A1440"], 1 - y / H, x, y, 0.4));
  const TONE = { amber: "#F6C46A", violet: "#8A78D8", green: "#3DF5A0", blue: "#5C92D8", grey: "#8A84B4", red: "#FF4F6A" };
  // The loop of track: an oval from the betting table round to the cool-down and back.
  const cx = 186, cy = 66, rx = 104, ry = 44;
  const onOval = (t) => [cx + rx * Math.cos(t), cy + ry * Math.sin(t)];
  for (let i = 0; i < 2000; i++) {
    const t = (i / 2000) * Math.PI * 2;
    const [x, y] = onOval(t);
    // build cycle: the top straight (t from 1.25π to 1.75π) is lit green, the rest of the loop is tarmac
    const build = t > Math.PI * 1.2 && t < Math.PI * 1.8;
    for (let k = -4; k <= 4; k++) {
      const col = Math.abs(k) === 4 ? (build ? "#1FA070" : "#3A3470") : build ? (k === 0 ? "#B0FFD8" : "#2FC48A") : k === 0 && i % 40 < 20 ? "#5E5A86" : "#2A2458";
      c.set(x, y + k, col);
    }
  }
  // arrows of travel (clockwise) as small chevrons along the loop
  const chevron = (x, y, dx, col) => { for (let j = -3; j <= 3; j++) c.set(x - dx * Math.abs(j), y + j, col); };
  // station markers
  const station = (x, y, tone, draw) => {
    box(c, x - 13, y - 13, 26, 26, ["#0B0820", "#1E1844", "#2A2458", "#3A3470"]);
    c.rect(x - 13, y - 13, 26, 2, TONE[tone]);
    draw(x, y);
  };
  // Betting table (left of the loop): a table with chips
  station(82, 66, "violet", (x, y) => {
    c.rect(x - 9, y - 1, 18, 3, WOOD[2]); c.rect(x - 9, y - 1, 18, 1, WOOD[3]);
    c.rect(x - 7, y + 2, 2, 7, WOOD[1]); c.rect(x + 5, y + 2, 2, 7, WOOD[1]);
    [[-5, "#8A78D8"], [0, "#F6C46A"], [5, "#3DF5A0"]].forEach(([dx, col]) => { c.rect(x + dx - 2, y - 5, 4, 4, col); c.rect(x + dx - 2, y - 3, 4, 1, "#0B0820"); });
  });
  // Shape (feeds the betting table from the far left): a sheet with a sketch
  station(22, 66, "amber", (x, y) => {
    box(c, x - 7, y - 8, 14, 17, PAPER.slice(0).reverse().slice(0, 1).concat(["#B8B2D8", "#FFFDF7", "#FFFFFF"]));
    c.line(x - 4, y + 3, x - 1, y - 3, "#C47A22"); c.line(x - 1, y - 3, x + 4, y + 2, "#C47A22"); c.rect(x - 4, y + 5, 8, 1, "#4E4A7A");
  });
  for (let x = 36; x < 68; x++) c.set(x, 66, x % 4 < 2 ? TONE.amber : "#6A5A40");
  chevron(66, 66, 1, TONE.amber);
  // Build cycle (top straight): a flag on a pole for the six weeks, focus
  station(186, 22, "green", (x, y) => {
    for (let i = 0; i < 6; i++) { c.rect(x - 9 + i * 3, y - 4, 2, 10, i % 2 ? "#2FC48A" : "#B0FFD8"); }
    c.rect(x - 10, y + 7, 20, 1, "#3DF5A0");
  });
  // Shipped by week 6? (right of the loop): the chequered flag
  station(290, 66, "amber", (x, y) => { c.rect(x - 6, y - 8, 1, 17, STEEL[3]); chequer(c, x - 5, y - 8, 12, 8, 2); });
  // Cool-down (bottom of the loop): a garage
  station(186, 110, "blue", (x, y) => {
    c.rect(x - 9, y - 6, 18, 14, "#3D79C4"); for (let j = -4; j < 8; j += 2) c.rect(x - 8, y + j, 16, 1, "#1E2A5E");
    c.rect(x - 10, y - 8, 20, 2, "#7CC0F0");
  });
  // Pitch is dropped: a side exit from the betting table into a bin, grey
  for (let y = 80; y < 104; y++) c.set(82, y, y % 4 < 2 ? TONE.grey : "#4A4670");
  chevron(82, 103, 0, TONE.grey);
  box(c, 74, 108, 16, 14, ["#140E30", "#4A4670", "#6A6494", "#8A84B4"]);
  c.rect(72, 106, 20, 2, "#8A84B4");
  // The circuit breaker: a red arrow cutting straight from the week-6 flag down to the cool-down
  c.line(277, 78, 202, 108, TONE.red);
  c.line(277, 79, 202, 109, TONE.red);
  for (let j = 0; j < 6; j++) { c.set(202 + j, 108 - j, TONE.red); c.rect(202 + j, 108, 1, 2, TONE.red); }
  // direction chevrons on the loop
  chevron(136, 22, 1, "#FFFDF7");
  chevron(140, 110, -1, "#FFFDF7");
  return c;
}

export const SPRITES = {
  garage: () => garage().px,
  "icon-phone": () => outline(iconPhone()).px,
  "icon-wellies": () => iconWellies().px,
  "icon-laptop": () => outline(iconLaptop()).px,
  "icon-door": () => outline(iconDoor()).px,
  trailer: () => trailer().px,
  shutter: () => shutter().px,
  "crate-d": () => crate("d", 3).px,
  "crate-c": () => crate("c", 2).px,
  "crate-a": () => crate("a", 8).px,
  "crate-b": () => crate("b", 12).px,
  "crate-e": () => crate("e", 15).px,
  "crate-f": () => crate("f", 5).px,
  far: () => far().px,
  near: () => near().px,
  "gantry-on": () => gantry(true).px,
  "gantry-off": () => gantry(false).px,
  pitwall: () => pitwall().px,
  stands: () => stands().px,
  warning: () => warning().px,
  flag: () => flag().px,
  puff: () => puff().px,
  podium: () => podium().px,
};

export const FIGURES = {
  "grid-trailer": () => gridTrailer().px,
  "bets-loop": () => betsLoop().px,
};

// Unused helpers kept out of the bundle.
void clamp; void GREEN; void RED; void BLUE; void ramp4;
