// Ghost Hunt: midnight in a Dublin startup's office. The engineer walks the maze with a torch and
// catches the six wisps haunting the screens. Wisps are made of browser windows, cookies and
// envelopes (never the classic skirted ghost). The maze layout is shared with the game's rules
// (components/interactive/games/ghost-hunt/maze.json), so the art and the walls always agree.
//
// Light from the top left. Night blues for the office, Dublin green for the trim and the hoodie.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Canvas, band, bt, clamp, hash } from "../kit.mjs";
import { box, STEEL } from "../slotbook.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const MAZE = JSON.parse(fs.readFileSync(path.join(HERE, "..", "..", "..", "..", "components", "interactive", "games", "ghost-hunt", "maze.json"), "utf8"));
const T = MAZE.tile;
const ROWS = MAZE.rows;
const W = ROWS[0].length * T;
const H = ROWS.length * T;
const cell = (x, y) => ROWS[y]?.[x] ?? "#";
const solid = (x, y) => cell(x, y) === "#";

const INK = "#0B0820";
// [dark, shade, mid, light], hue-shifted: darks lean violet, lights lean warm.
const NIGHT = {
  floor: ["#0E1236", "#141A46", "#1A2254", "#222C64"],
  cap: ["#120E34", "#2A2A6A", "#363A80", "#4A5296"],
  face: ["#0B0820", "#161440", "#1E1C52", "#2A2A66"],
};
const LIT = {
  floor: ["#3A3E74", "#4A5088", "#5A629C", "#6C76AE"],
  cap: ["#2A2A66", "#6A6CA8", "#8286C0", "#A8ACDC"],
  face: ["#1E1C52", "#3A3A78", "#4A4C8C", "#5E62A2"],
};
const GREEN = ["#0E4A40", "#1FA070", "#3DF5A0", "#B0FFD8"];
const TORCH = ["#C47A22", "#F2B42E", "#FFDC6E", "#FFF6D0"];

// ---------- the office ----------
function desk(c, x0, y0, lit) {
  // Desk top (wood, seen from above) on the lower part of the tile, a monitor standing behind it.
  const wood = lit ? ["#4A2438", "#8A4C48", "#B06A50", "#E09A62"] : ["#2A1430", "#4A2438", "#5E3040", "#7A4240"];
  box(c, x0 + 1, y0 + 6, 10, 5, wood);
  box(c, x0 + 2, y0 + 1, 8, 5, lit ? STEEL : ["#0B0820", "#2A2458", "#3A3470", "#5A5090"]);
  c.rect(x0 + 3, y0 + 2, 6, 3, lit ? "#2A3A6E" : "#0B1030");
  c.rect(x0 + 5, y0 + 6, 2, 1, lit ? STEEL[1] : "#2A2458");
  // Keyboard
  c.rect(x0 + 3, y0 + 8, 6, 2, lit ? "#5E5A86" : "#2A2458");
  c.rect(x0 + 3, y0 + 8, 6, 1, lit ? "#9A96BC" : "#3A3470");
}

function office(lit) {
  const P = lit ? LIT : NIGHT;
  const c = new Canvas(W, H, INK);
  for (let ty = 0; ty < ROWS.length; ty++)
    for (let tx = 0; tx < ROWS[0].length; tx++) {
      const x0 = tx * T, y0 = ty * T;
      if (!solid(tx, ty)) {
        // Carpet tiles: flat, a seam on the bottom and right, a soft fbm-free variation per tile.
        const tone = P.floor[hash(tx, ty, 3) > 0.7 ? 2 : 1];
        c.rect(x0, y0, T, T, tone);
        c.rect(x0, y0 + T - 1, T, 1, P.floor[0]);
        c.rect(x0 + T - 1, y0, 1, T, P.floor[0]);
        // Shadow cast by a wall above or to the left (light from the top left).
        if (solid(tx, ty - 1)) c.rect(x0, y0, T, 2, P.floor[0]);
        if (solid(tx - 1, ty)) c.rect(x0, y0, 2, T, P.floor[0]);
        if (cell(tx, ty) === "D") desk(c, x0, y0, lit);
        continue;
      }
      // Wall: a cap seen from above; where floor is below, a front face with a green skirting light.
      const front = !solid(tx, ty + 1) && ty < ROWS.length - 1;
      const capH = front ? T - 4 : T;
      for (let j = 0; j < capH; j++) for (let i = 0; i < T; i++) c.set(x0 + i, y0 + j, band(P.cap.slice(1, 3), 0.5 - (i + j) / 60, x0 + i, y0 + j, 0.2));
      if (!solid(tx, ty - 1) || ty === 0) c.rect(x0, y0, T, 1, P.cap[3]);
      if (!solid(tx - 1, ty) || tx === 0) c.rect(x0, y0, 1, capH, P.cap[3]);
      if (!solid(tx + 1, ty) && tx < ROWS[0].length - 1) c.rect(x0 + T - 1, y0, 1, capH, P.cap[0]);
      if (front) {
        c.rect(x0, y0 + capH, T, 4, P.face[2]);
        c.rect(x0, y0 + capH, T, 1, P.face[3]);
        c.rect(x0, y0 + T - 1, T, 1, lit ? GREEN[3] : GREEN[2]);
      }
    }
  // The outer wall's edge
  c.rect(0, 0, W, 1, P.cap[3]);
  c.rect(0, 0, 1, H, P.cap[3]);
  c.rect(W - 1, 0, 1, H, P.cap[0]);
  c.rect(0, H - 1, W, 1, P.cap[0]);
  return c.px;
}

/** The haunted screen on a desk: drawn over the desk tile while its wisp is loose. */
function glow() {
  const c = new Canvas(T, T);
  c.rect(2, 1, 8, 5, "#7CC0F0");
  c.rect(2, 1, 8, 1, "#D6F0FF");
  c.rect(3, 2, 6, 3, "#D6F0FF");
  c.rect(3, 2, 4, 1, "#7CC0F0");
  c.rect(4, 4, 3, 1, "#7CC0F0");
  // Light spilling on the keyboard
  c.rect(3, 6, 6, 1, "#3D79C4");
  c.rect(4, 7, 4, 1, "#3D79C4");
  return c.px;
}

/** A dot of stray data on the carpet: a tiny lit bit. */
function dot() {
  const c = new Canvas(T, T);
  c.rect(5, 5, 2, 2, "#3DF5A0");
  c.set(5, 5, "#B0FFD8");
  return c.px;
}

// ---------- the engineer ----------
const SKIN = ["#C9785E", "#F2B48E", "#FFDCC0"];
const HAIR = ["#3A2048", "#5E3450", "#8A5460"];
const HOOD = [GREEN[0], "#1C7A64", "#2FC48A", "#8FF5C4"];
const JEANS = ["#22285A", "#36407E"];

/** Top-down, a little from the front: head, hoodie, legs, and the torch in the leading hand. */
function engineer(dir) {
  const c = new Canvas(T, T);
  const side = dir === "left" || dir === "right";
  const flip = dir === "left";
  const sx = (x) => (flip ? T - 1 - x : x);
  const px = (x, y, col) => c.set(sx(x), y, col);
  const rect = (x, y, w, h, col) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, col); };

  // Legs
  rect(4, 10, 1, 2, JEANS[1]);
  rect(7, 10, 1, 2, JEANS[0]);
  // Body: hoodie, lit on the left
  rect(3, 6, 6, 4, HOOD[2]);
  rect(3, 6, 1, 4, HOOD[3]);
  rect(8, 6, 1, 4, HOOD[1]);
  rect(3, 9, 6, 1, HOOD[1]);
  // Head
  rect(3, 1, 6, 5, SKIN[1]);
  rect(3, 1, 1, 5, SKIN[2]);
  rect(8, 1, 1, 5, SKIN[0]);
  if (dir === "up") {
    rect(3, 1, 6, 5, HAIR[1]);
    rect(3, 1, 2, 2, HAIR[2]);
    rect(8, 2, 1, 4, HAIR[0]);
    rect(4, 5, 4, 1, HOOD[1]); // hood at the neck
  } else if (side) {
    rect(3, 1, 6, 2, HAIR[1]);
    rect(3, 1, 2, 1, HAIR[2]);
    rect(3, 3, 2, 2, HAIR[1]);
    px(7, 3, INK); // eye, looking ahead
    px(8, 4, SKIN[1]);
  } else {
    rect(3, 1, 6, 2, HAIR[1]);
    rect(3, 1, 2, 1, HAIR[2]);
    px(3, 3, HAIR[0]);
    px(8, 3, HAIR[0]);
    px(4, 3, INK);
    px(7, 3, INK);
  }
  // Torch: in the hand on the leading side, pointing where you face, with a bright lens.
  if (dir === "down") {
    rect(9, 7, 2, 3, STEEL[2]);
    rect(9, 10, 2, 1, TORCH[3]);
  } else if (dir === "up") {
    rect(9, 5, 2, 3, STEEL[2]);
    rect(9, 4, 2, 1, TORCH[3]);
  } else {
    rect(8, 7, 3, 2, STEEL[2]);
    rect(11, 7, 1, 2, TORCH[3]);
  }
  return outline(c).px;
}

/** A 1px dark outline round whatever is drawn, inside the canvas. */
function outline(c, col = INK) {
  const out = [];
  for (let y = 0; y < c.h; y++)
    for (let x = 0; x < c.w; x++)
      if (!c.get(x, y) && (c.get(x - 1, y) || c.get(x + 1, y) || c.get(x, y - 1) || c.get(x, y + 1))) out.push([x, y]);
  for (const [x, y] of out) c.set(x, y, col);
  return c;
}

// ---------- the wisps ----------
// Pale, glowing, with a wispy tail that sways between the two frames. Three shapes, two tints each.
const PALE = {
  blue: ["#3D79C4", "#7CC0F0", "#D6F0FF", "#FFFFFF"],
  green: ["#1FA070", "#3DF5A0", "#B0FFD8", "#F0FFF8"],
  amber: ["#C47A22", "#F2B42E", "#FFDC6E", "#FFF6D0"],
  pink: ["#A02868", "#E070B0", "#FFC0E0", "#FFF0F8"],
};

function tail(c, cx, top, ramp, f) {
  // Three tapering puffs that swing left then right.
  const sway = f ? 1 : -1;
  c.rect(cx - 2, top, 4, 1, ramp[1]);
  c.rect(cx - 1 + (f ? 0 : -1), top + 1, 3, 1, ramp[1]);
  c.rect(cx + sway, top + 2, 2, 1, ramp[0]);
  c.set(cx + sway * 2, top + 3, ramp[0]);
}

function browser(c, ramp, f, y) {
  // A browser window: title bar with three dots, eyes, and one line of page text.
  c.rect(1, y, 10, 7, ramp[2]);
  c.rect(1, y, 10, 2, ramp[1]);
  c.rect(2, y, 1, 1, "#FF5A4A");
  c.rect(4, y, 1, 1, "#FFDC6E");
  c.rect(6, y, 1, 1, "#3DF5A0");
  c.rect(1, y + 2, 1, 5, ramp[3]);
  c.set(4, y + 3, INK);
  c.set(7, y + 3, INK);
  c.rect(3, y + 5, 6, 1, ramp[1]);
  tail(c, 6, y + 7, ramp, f);
}
function cookie(c, ramp, f, y, bite) {
  c.ellipse(5.5, y + 3.5, 4.4, 3.9, (x, yy, u, v) => (u + v < -0.6 ? ramp[3] : u + v < 0.6 ? ramp[2] : ramp[1]));
  // Chocolate chips round the edge, eyes in the middle
  for (const [x, yy] of [[2, y + 4], [8, y + 5], [5, y + 6], [3, y + 1]]) c.set(x, yy, "#6A3440");
  c.rect(4, y + 3, 1, 2, INK);
  c.rect(7, y + 3, 1, 2, INK);
  // A bite out of the top right
  if (bite) for (let j = 0; j < 4; j++) for (let i = 6; i < T; i++) if ((i - 9.2) ** 2 + (j - 0.2) ** 2 < 5) c.px[y + j][i] = null;
  tail(c, 6, y + 7, ramp, f);
}
function envelope(c, ramp, f, y, open) {
  c.rect(1, y + 1, 10, 6, ramp[2]);
  c.rect(1, y + 1, 1, 6, ramp[3]);
  c.rect(1, y + 6, 10, 1, ramp[1]);
  // The flap: a V, closed or open
  if (open) {
    c.line(1, y + 1, 5, y - 1, ramp[1]);
    c.line(10, y + 1, 6, y - 1, ramp[1]);
    c.rect(4, y + 3, 4, 2, "#FFFDF7");
    c.rect(4, y + 3, 4, 1, ramp[1]);
  } else {
    c.line(1, y + 1, 5, y + 4, ramp[0]);
    c.line(10, y + 1, 6, y + 4, ramp[0]);
  }
  c.set(3, y + 4, INK);
  c.set(8, y + 4, INK);
  tail(c, 6, y + 7, ramp, f);
}

const WISPS = [
  (c, f, y) => browser(c, PALE.blue, f, y),
  (c, f, y) => cookie(c, PALE.amber, f, y, false),
  (c, f, y) => envelope(c, PALE.pink, f, y, false),
  (c, f, y) => browser(c, PALE.green, f, y),
  (c, f, y) => cookie(c, PALE.amber, f, y, true),
  (c, f, y) => envelope(c, PALE.blue, f, y, true),
];

/** Two frames side by side (24 x 12): the wisp bobs a pixel and its tail sways. */
function wisp(i) {
  const strip = new Canvas(T * 2, T);
  for (const f of [0, 1]) {
    const c = new Canvas(T, T);
    WISPS[i](c, f, f ? 1 : 0);
    outline(c, "#140E30");
    for (let y2 = 0; y2 < T; y2++) for (let x = 0; x < T; x++) strip.set(x + f * T, y2, c.get(x, y2));
  }
  return strip.px;
}

/** The trap: a squat canister with its glowing green lid shut on a wisp. */
function trap() {
  const c = new Canvas(T, T);
  box(c, 2, 5, 8, 6, STEEL);
  c.rect(3, 7, 6, 1, STEEL[1]);
  c.rect(3, 9, 6, 1, STEEL[1]);
  box(c, 1, 3, 10, 2, GREEN);
  c.rect(5, 6, 2, 2, GREEN[2]);
  return outline(c).px;
}

// ---------- page figure ----------
/** An empty office at night: rows of dark desks, rain on the window, and one screen glowing with a wisp in it. 320 x 96. */
function hauntedOffice() {
  const w = 320, h = 96, floorY = 70;
  const c = new Canvas(w, h, INK);
  const wall = ["#0E0A28", "#141036", "#1A1646", "#221E56"];
  for (let y = 0; y < floorY; y++) for (let x = 0; x < w; x++) c.set(x, y, band(wall, 0.15 + y / floorY * 0.7, x, y, 0.3));
  for (let y = floorY; y < h; y++) for (let x = 0; x < w; x++) c.set(x, y, band(["#141A46", "#1A2254", "#0E1236"], (y - floorY) / (h - floorY), x, y, 0.3));
  c.rect(0, floorY, w, 1, "#2A2A66");
  c.rect(0, floorY - 2, w, 1, GREEN[1]); // the skirting light
  c.rect(0, floorY - 1, w, 1, "#0E1236");

  // Windows on to the rainy Dublin night, with the two Poolbeg chimneys far off.
  for (const wx of [14, 214]) {
    const ww = 86, wy = 10, wh = 40;
    box(c, wx, wy, ww, wh, ["#0B0820", "#1E1844", "#342C66", "#4A4290"]);
    for (let j = 0; j < wh - 2; j++) for (let i = 0; i < ww - 2; i++) c.set(wx + 1 + i, wy + 1 + j, band(["#121040", "#1C1A5A", "#2A2878", "#4A3E8E"], j / wh, wx + i, wy + j, 0.35));
    for (let i = 0; i < ww - 2; i += 6) {
      const bh = 6 + Math.floor(hash(i, wx) * 12);
      c.rect(wx + 1 + i, wy + wh - 1 - bh, 5, bh, "#0E0C30");
      for (let j = 2; j < bh - 1; j += 3) if (hash(i, j, wx) > 0.55) c.set(wx + 3 + i, wy + wh - 1 - bh + j, "#F6C46A");
    }
    if (wx > 100) for (const o of [52, 60]) for (let j = 0; j < 26; j++) c.rect(wx + o, wy + wh - 27 + j, 3, 1, Math.floor(j / 4) % 2 ? "#C8C4DC" : "#B8443E");
    for (let i = 0; i < 26; i++) {
      const rx = Math.floor(hash(i, wx, 9) * (ww - 4)), ry = Math.floor(hash(i, 2, wx) * (wh - 6));
      c.rect(wx + 2 + rx, wy + 2 + ry, 1, 2, "#6E86C8");
    }
    c.rect(wx + ww / 2 - 1, wy, 2, wh, "#342C66");
  }

  // Desks in a row, dark monitors on each; the middle one glows.
  const desks = [30, 92, 154, 216, 278];
  desks.forEach((dx, n) => {
    const haunted = n === 2;
    const dy = 54;
    box(c, dx - 6, dy, 40, 4, ["#2A1430", "#3E2034", "#4A2438", "#6A3440"]);
    c.rect(dx - 3, dy + 5, 3, 11, "#1E1238");
    c.rect(dx + 28, dy + 5, 3, 11, "#1E1238");
    box(c, dx + 2, dy - 20, 24, 16, ["#0B0820", "#1E1844", "#2A2458", "#3A3470"]);
    c.rect(dx + 4, dy - 18, 20, 12, haunted ? "#7CC0F0" : "#0B1030");
    c.rect(dx + 12, dy - 3, 4, 3, "#2A2458");
    // Chair, pushed in, empty
    box(c, dx + 6, dy + 2, 14, 10, ["#0B0820", "#1A1440", "#241C52", "#342C66"]);
    c.rect(dx + 12, dy + 13, 2, 4, "#241C52");
    c.rect(dx + 7, dy + 16, 12, 1, "#342C66");
    if (haunted) {
      // The screen's light on the wall, desk and floor: flat bands, dithered only where they meet.
      const WALL_LIT = ["#1E2260", "#2A3274"], FLOOR_LIT = ["#22306A", "#2E3E80"];
      const walls = new Set(["#0E0A28", "#141036", "#1A1646", "#221E56"]), floors = new Set(["#141A46", "#1A2254", "#0E1236"]);
      for (let y = dy - 34; y < h; y++)
        for (let x = dx - 30; x < dx + 58; x++) {
          const cur = c.get(x, y);
          const ramp = walls.has(cur) ? WALL_LIT : floors.has(cur) ? FLOOR_LIT : null;
          if (!ramp) continue;
          const v = 1 - Math.hypot((x - dx - 14) / 1.5, (y - dy + 12) * (y > floorY ? 0.7 : 1)) / 34;
          const k = Math.floor(clamp(v) * 3 + (bt(x, y) - 0.5) * 0.5);
          if (k >= 1) c.set(x, y, ramp[Math.min(k, 2) - 1]);
        }
      c.rect(dx + 4, dy - 18, 20, 12, "#3D79C4");
      c.rect(dx + 4, dy - 18, 20, 1, "#7CC0F0");
      for (let j = 0; j < 3; j++) c.rect(dx + 6, dy - 15 + j * 3, 8 + ((j * 5) % 9), 1, "#7CC0F0");
      // The wisp, a browser window climbing out of the screen
      const ramp = PALE.green;
      const wx = dx + 7, wy = dy - 30;
      const g = new Canvas(16, 16);
      g.rect(1, 0, 13, 9, ramp[2]);
      g.rect(1, 0, 13, 2, ramp[1]);
      g.set(2, 0, "#FF5A4A"); g.set(4, 0, "#FFDC6E"); g.set(6, 0, ramp[3]);
      g.rect(1, 2, 1, 7, ramp[3]);
      g.rect(5, 4, 1, 2, INK); g.rect(9, 4, 1, 2, INK);
      g.rect(4, 7, 6, 1, ramp[1]);
      g.rect(4, 9, 7, 2, ramp[1]);
      g.rect(6, 11, 4, 1, ramp[0]);
      g.rect(8, 12, 2, 1, ramp[0]);
      outline(g, "#140E30");
      for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) c.set(wx + i - 1, wy + j, g.get(i, j));
    }
  });
  return c.px;
}

const tiles = (fn) => () => fn();
export const SPRITES = {
  "office-dark": () => office(false),
  "office-lit": () => office(true),
  glow: tiles(glow),
  dot: tiles(dot),
  "you-up": () => engineer("up"),
  "you-down": () => engineer("down"),
  "you-left": () => engineer("left"),
  "you-right": () => engineer("right"),
  ...Object.fromEntries([0, 1, 2, 3, 4, 5].map((i) => [`wisp-${i}`, () => wisp(i)])),
  "trap-shut": trap,
};

export const FIGURES = {
  "haunted-office": hauntedOffice,
};
