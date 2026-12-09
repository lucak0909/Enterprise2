// Parcel Depot (Not-for-profit / GDPR): the dispatch bench of a small charity in Geneva. Requests come in
// along a conveyor as parcels; the player ships them (into the van), blocks them (onto the shelf) or
// fixes them (through the repair bench, sealed, then into the van). The game lays the parcels, the van
// and the levers over the depot at these positions (in the depot's pixels), so keep them in step with
// SPOTS in components/interactive/games/parcel-depot/index.tsx.
//
//   depot 160 x 100 · parcel sprites 20 x 16, their bottom row is where they stand
//   conveyor belt top y 62 (x 0-40) · dispatch bench top y 64 (x 44-82) · repair bench top y 86 (x 72-108)
//   shelf planks top y 30 and 48 (x 4-52) · loading door opening x 112-156, y 14-72 · van 42 x 26 at (113, 46)
//
// Also: three levers (16 x 24, up and pulled), the morning press room (160 x 100), the front page's
// masthead and columns (120 wide), and the page's opening picture. Light from the top left everywhere.
// No text is drawn into any of it.

import { Canvas, band, hash } from "../kit.mjs";
import { box, STEEL, DARK } from "../slotbook.mjs";
import { person, SKIN } from "../people.mjs";

const KRAFT = ["#3A1E2A", "#7A4A3A", "#B87A4E", "#E0A86A", "#F6CE90"];
const TAPE = ["#9A7650", "#D8B47E"];
const WALL = ["#120C2E", "#1A1440", "#221A52", "#2C2266"];
const FLOOR = ["#1A1440", "#241C4E", "#2E2460", "#3A2E80"];
const LAKE = ["#2A3E78", "#4E70B0", "#8FB2E0", "#C8DCF4"];
const ALPS = ["#4A4478", "#8E88C4", "#D4D2EA", "#FFFFFF"];
const SKY = ["#5A68A8", "#7C90C8", "#A8BCE4", "#D0DCF4"];
const DAWN = ["#3A2E6A", "#7A5A9A", "#C07AA0", "#F2A07A", "#FFD6A0"];
const VIOLET = ["#3A1E6A", "#7A4AC4", "#C08BFF", "#E8D0FF"];
const RED = ["#4E1230", "#A02838", "#FF5A4A", "#FFB09A"];
const BLUE = ["#1E2A5E", "#3D79C4", "#7CC0F0", "#D6F0FF"];
const GOLD = ["#6A2E2A", "#C47A22", "#F2B42E", "#FFDC6E"];
const INK = "#140E30";

/* ---------------- parcels ---------------- */

/** A cardboard box, w x h, its bottom-left at (x, y + h - 1). Top face 3 rows, tape down the middle. */
function carton(c, x, y, w, h, { top = true } = {}) {
  c.rect(x - 1, y - 1, w + 2, h + 2, KRAFT[0]);
  c.rect(x, y, w, h, KRAFT[2]);
  if (top) {
    c.rect(x, y, w, 3, KRAFT[3]);
    c.rect(x, y, w, 1, KRAFT[4]);
    c.rect(x, y + 3, w, 1, KRAFT[1]);
  }
  c.rect(x, y, 1, h, KRAFT[3]);
  c.rect(x + w - 2, y + 1, 2, h - 1, KRAFT[1]);
  c.rect(x + 1, y + h - 1, w - 1, 1, KRAFT[1]);
}

function parcel(kind) {
  const c = new Canvas(20, 16);
  const x = 3, w = 14, h = 10, y = 15 - h;
  if (kind === "open") {
    // Flaps folded up and out, the dark inside showing, a sheet (the ticket) standing in it
    carton(c, x, y, w, h, { top: false });
    c.rect(x, y, w, 3, INK);
    c.rect(x + 1, y + 1, w - 3, 2, KRAFT[0]);
    for (let i = 0; i < 4; i++) {
      c.line(x - 1 - i, y - 1 - i, x + 4 - i, y - 1 - i, i === 0 ? KRAFT[1] : KRAFT[3]);
      c.line(x + w - 4 + i, y - 1 - i, x + w + i, y - 1 - i, i === 0 ? KRAFT[0] : KRAFT[2]);
    }
    c.line(x - 4, y - 4, x + 1, y - 4, KRAFT[4]);
    c.rect(x + 4, y - 5, 6, 6, "#FFFDF7");
    c.rect(x + 9, y - 5, 1, 6, "#B8B2D8");
    for (const r of [y - 4, y - 2]) c.rect(x + 5, r, 3, 1, "#4E4A7A");
    c.rect(x + 1, y + 3, w - 3, 1, KRAFT[1]);
    return c.px;
  }
  carton(c, x, y, w, h);
  if (kind === "sealed") {
    // A band of the charity's violet tape both ways round, and a red wax seal where they cross
    c.rect(x, y + 5, w, 2, VIOLET[2]);
    c.rect(x, y + 5, w, 1, VIOLET[3]);
    c.rect(x + w - 2, y + 5, 2, 2, VIOLET[1]);
    c.rect(x + 6, y, 2, h, VIOLET[2]);
    c.rect(x + 6, y, 1, h, VIOLET[3]);
    c.ellipse(x + 7, y + 6, 2.6, 2.6, (px, py, u, v) => (u + v < -0.6 ? RED[3] : u + v > 0.7 ? RED[1] : RED[2]));
    c.set(x + 7, y + 4, RED[0]);
  } else {
    c.rect(x + 6, y, 2, h, TAPE[0]);
    c.rect(x + 6, y, 1, 3, TAPE[1]);
  }
  return c.px;
}

/* ---------------- the depot ---------------- */

function wall(c, H) {
  for (let y = 0; y < H; y++)
    for (let x = 0; x < c.w; x++) {
      const plank = y % 12 === 11;
      c.set(x, y, plank ? WALL[0] : band(WALL, 0.15 + y / (H * 1.4), x, y, 0.3));
    }
}

function lakeView(c, x0, y0, x1, y1, { sky = SKY, quay = true } = {}) {
  const shore = y0 + Math.round((y1 - y0) * 0.42);
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      if (y < shore) c.set(x, y, band([...sky].reverse(), (y - y0) / (shore - y0) * 0.9, x, y, 0.3));
      else c.set(x, y, band([...LAKE].reverse(), 0.35 + (y - shore) / (y1 - shore) * 0.6, x, y, 0.3));
    }
  // The Alps on the far shore: two peaks with snow on the sunny side
  for (let x = x0; x < x1; x++) {
    const t = x - x0;
    const peak = Math.max(10 - Math.abs(t - 12) * 0.8, 7 - Math.abs(t - 30) * 0.6, 2 + (hash(t, 3) > 0.6 ? 1 : 0));
    for (let k = 0; k < peak; k++) {
      const y = shore - 1 - k;
      const snow = k > peak - 4;
      const lit = (t < 12 ? t - 12 : t < 30 ? t - 30 : 0) <= 0;
      c.set(x, y, snow ? (lit ? ALPS[3] : ALPS[2]) : lit ? ALPS[1] : ALPS[0]);
    }
  }
  // Glints on the water
  for (let y = shore + 2; y < y1; y += 3) for (let x = x0 + ((y * 7) % 9); x < x1; x += 11) c.rect(x, y, 3, 1, LAKE[3]);
  if (quay) {
    c.rect(x0, y1 - 12, x1 - x0, 12, DARK[2]);
    c.rect(x0, y1 - 12, x1 - x0, 1, DARK[3]);
    for (let x = x0 + 3; x < x1; x += 8) c.rect(x, y1 - 11, 1, 11, DARK[1]);
  }
  return shore;
}

/** The Jet d'Eau: a thin white plume rising from the lake, drifting a little with the wind. */
function jet(c, x, base, height) {
  for (let k = 0; k < height; k++) {
    const y = base - k, dx = Math.round((k / height) ** 2 * 3);
    c.set(x + dx, y, "#FFFFFF");
    c.set(x + dx + 1, y, k > height * 0.5 ? LAKE[3] : ALPS[2]);
  }
  for (let i = 0; i < 4; i++) c.set(x + 3 + i, base - height + 1 + i, i % 2 ? LAKE[3] : "#FFFFFF");
}

function depot() {
  const W = 160, H = 100, G = 72;
  const c = new Canvas(W, H, WALL[0]);
  wall(c, G);
  // Floor: concrete, lit near the door
  for (let y = G; y < H; y++)
    for (let x = 0; x < W; x++) c.set(x, y, y === G ? FLOOR[3] : band(FLOOR, 0.15 + (x / W) * 0.6 - (y - G) / 60, x, y, 0.3));
  for (let i = 0; i < 9; i++) c.line(20 * i - 10, H - 1, 20 * i + 6, G + 1, FLOOR[0]);

  // Loading door: steel frame, the shutter rolled up, the lake and the Alps outside, the quay
  box(c, 110, 12, 48, 61, [INK, STEEL[0], STEEL[1], STEEL[2]]);
  lakeView(c, 112, 14, 156, 73);
  jet(c, 148, 37, 15);
  for (let y = 14; y < 20; y++) c.rect(112, y, 44, 1, y % 2 ? STEEL[1] : STEEL[2]);
  c.rect(112, 20, 44, 1, INK);
  // Yellow-and-black kerb on the threshold
  for (let x = 110; x < 158; x++) c.set(x, G, Math.floor(x / 3) % 2 ? GOLD[2] : INK);

  // Shelf on the left wall: two planks on brackets, empty (blocked parcels are laid on it)
  for (const py of [30, 48]) {
    c.rect(3, py, 50, 3, KRAFT[2]);
    c.rect(3, py, 50, 1, KRAFT[3]);
    c.rect(3, py + 2, 50, 1, KRAFT[0]);
    for (const bx of [8, 46]) {
      c.rect(bx, py + 3, 2, 5, STEEL[1]);
      c.line(bx + 2, py + 3, bx + 2 + 3, py + 3, STEEL[0]);
    }
  }

  // Conveyor: belt from the left edge, rollers, frame and legs
  c.rect(0, 62, 41, 5, INK);
  c.rect(0, 62, 40, 1, DARK[3]);
  c.rect(0, 63, 40, 2, DARK[1]);
  for (let x = 2; x < 40; x += 5) c.set(x, 63, DARK[2]);
  c.rect(0, 65, 40, 2, STEEL[1]);
  c.rect(0, 65, 40, 1, STEEL[2]);
  for (let x = 3; x < 40; x += 6) c.rect(x, 66, 2, 1, INK);
  for (const rx of [0, 39]) c.ellipse(rx, 64.5, 2.5, 2.5, (x, y, u, v) => (u * u + v * v < 0.2 ? STEEL[3] : u + v < 0 ? STEEL[2] : STEEL[0]));
  for (const lx of [4, 34]) { c.rect(lx, 67, 3, 13, STEEL[0]); c.rect(lx, 67, 1, 13, STEEL[1]); }
  c.rect(1, 80, 9, 1, INK);
  c.rect(31, 80, 9, 1, INK);

  // Dispatch bench: a thick wooden top, the open parcel sits on it
  c.rect(43, 64, 40, 4, KRAFT[0]);
  c.rect(44, 64, 38, 1, KRAFT[4]);
  c.rect(44, 65, 38, 2, KRAFT[3]);
  c.rect(44, 67, 38, 1, KRAFT[1]);
  for (const lx of [46, 77]) { c.rect(lx, 68, 3, 16, KRAFT[1]); c.rect(lx, 68, 1, 16, KRAFT[2]); }
  c.rect(46, 76, 34, 2, KRAFT[1]);

  // Repair bench in the foreground: steel top, a vice at the left end, tape on a dispenser, a spanner
  c.rect(71, 86, 38, 4, INK);
  c.rect(72, 86, 36, 1, STEEL[3]);
  c.rect(72, 87, 36, 2, STEEL[2]);
  c.rect(72, 89, 36, 1, STEEL[1]);
  for (const lx of [74, 103]) { c.rect(lx, 90, 3, 10, STEEL[1]); c.rect(lx, 90, 1, 10, STEEL[2]); }
  // vice
  c.rect(72, 80, 7, 6, INK);
  c.rect(73, 81, 5, 5, STEEL[2]);
  c.rect(73, 81, 5, 1, STEEL[3]);
  c.rect(70, 83, 3, 1, STEEL[1]);
  // tape dispenser with a roll of violet tape
  c.rect(100, 82, 8, 4, INK);
  c.rect(101, 83, 6, 3, DARK[3]);
  c.ellipse(103.5, 80.5, 2.5, 2.5, (x, y, u, v) => (u * u + v * v < 0.25 ? INK : u + v < 0 ? VIOLET[3] : VIOLET[2]));
  // spanner lying on the top
  c.line(82, 85, 90, 85, STEEL[3]);
  c.rect(90, 84, 2, 2, STEEL[3]);
  c.set(91, 84, STEEL[1]);
  return c.px;
}

/** The charity's van, side on, nose to the right: violet with a white stripe, its back door open. */
function van() {
  const c = new Canvas(42, 26);
  const [d, m, l, hi] = VIOLET;
  // cargo box
  c.rect(4, 2, 28, 18, INK);
  c.rect(5, 3, 26, 16, m);
  c.rect(5, 3, 26, 1, hi);
  c.rect(5, 3, 1, 16, l);
  c.rect(5, 12, 26, 2, "#FFFDF7");
  c.rect(30, 4, 1, 15, d);
  c.rect(5, 18, 26, 1, d);
  // cab, sloping windscreen
  c.rect(31, 7, 9, 13, INK);
  c.rect(32, 8, 7, 11, m);
  c.line(32, 8, 37, 8, l);
  c.rect(33, 9, 4, 4, BLUE[2]);
  c.rect(33, 9, 4, 1, BLUE[3]);
  c.rect(38, 12, 2, 2, GOLD[3]);
  c.rect(32, 12, 7, 2, "#FFFDF7");
  // back door, swung open towards us (seen edge on), and the dark load space behind it
  c.rect(0, 3, 4, 17, INK);
  c.rect(1, 4, 2, 15, d);
  c.rect(1, 4, 1, 15, m);
  // bumper and wheels
  c.rect(4, 20, 36, 2, INK);
  for (const wx of [10, 33]) {
    c.ellipse(wx, 21, 4, 4, (x, y, u, v) => (u * u + v * v < 0.2 ? STEEL[2] : u * u + v * v < 0.45 ? DARK[1] : INK));
  }
  return c.px;
}

/* ---------------- levers ---------------- */

const KNOB = { ship: BLUE, block: RED, fix: GOLD };

/** A lever on a steel base plate: up, or pulled down towards you. */
function lever(kind, pulled) {
  const c = new Canvas(16, 24);
  const k = KNOB[kind];
  box(c, 2, 17, 12, 6, [INK, STEEL[0], STEEL[1], STEEL[2]]);
  c.rect(5, 19, 6, 2, INK);
  const [px, py] = [8, 19];
  const [tx, ty] = pulled ? [13, 13] : [8, 6];
  c.line(px, py, tx, ty, STEEL[2]);
  c.line(px + 1, py, tx + 1, ty, STEEL[0]);
  c.ellipse(tx, ty - 2, 3, 3, (x, y, u, v) => (u + v < -0.7 ? k[3] : u + v > 0.6 ? k[0] : k[2]));
  c.set(tx - 1, ty - 3, "#FFFFFF");
  return c.px;
}

/* ---------------- the morning after ---------------- */

/** The press room at dawn: a window on the lake, the press with its rollers, a stack of printed papers. */
function press() {
  const W = 160, H = 100, G = 78;
  const c = new Canvas(W, H, WALL[0]);
  wall(c, G);
  for (let y = G; y < H; y++)
    for (let x = 0; x < W; x++) c.set(x, y, y === G ? FLOOR[3] : band(FLOOR, 0.5 - (y - G) / 50, x, y, 0.3));
  // Window with the lake at sunrise (no quay from up here)
  box(c, 96, 10, 54, 40, [INK, STEEL[0], STEEL[1], STEEL[2]]);
  lakeView(c, 98, 12, 148, 48, { sky: DAWN, quay: false });
  jet(c, 132, 31, 11);
  c.rect(122, 12, 2, 36, STEEL[1]);
  c.rect(98, 29, 50, 2, STEEL[1]);
  // Light from the window across the floor
  for (let y = G + 1; y < H; y++) for (let x = 96 - (y - G) * 2; x < 152 - (y - G); x++) if ((x + y) % 2 === 0) c.set(x, y, FLOOR[3]);

  // The press: an iron frame, two big rollers, a feed table on the left and an out tray on the right
  const fx = 14, fy = 30;
  c.rect(fx, fy, 60, 48, INK);
  c.rect(fx + 1, fy + 1, 58, 46, DARK[1]);
  c.rect(fx + 1, fy + 1, 58, 2, DARK[3]);
  c.rect(fx + 1, fy + 1, 2, 46, DARK[2]);
  // two rollers seen side on: cylinders lit along the top, with dark end caps on the frame
  for (const ry of [fy + 8, fy + 24]) {
    c.rect(fx + 7, ry - 1, 46, 13, INK);
    for (let j = 0; j < 11; j++) c.rect(fx + 8, ry + j, 44, 1, [STEEL[3], STEEL[2], STEEL[2], STEEL[2], STEEL[1], STEEL[1], STEEL[1], STEEL[1], STEEL[0], STEEL[0], DARK[1]][j]);
    for (const ex of [fx + 5, fx + 52]) { c.rect(ex, ry + 2, 3, 7, INK); c.rect(ex + 1, ry + 4, 1, 3, GOLD[1]); }
  }
  // paper running out between the rollers
  c.rect(fx + 10, fy + 20, 50, 3, "#FFFDF7");
  c.rect(fx + 10, fy + 22, 50, 1, "#B8B2D8");
  // crank wheel on the side: a rim, four spokes and a hub
  const wx = fx + 8, wy = fy + 40;
  c.ellipse(wx, wy, 6, 6, (x, y, u, v) => (u * u + v * v > 0.55 ? (u + v < 0 ? GOLD[2] : GOLD[1]) : null));
  for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) c.line(wx, wy, wx + dx * 3, wy + dy * 3, GOLD[1]);
  c.rect(wx - 1, wy - 1, 2, 2, GOLD[3]);
  // out tray and a stack of printed front pages
  c.rect(fx + 58, fy + 22, 18, 2, STEEL[2]);
  c.rect(fx + 58, fy + 24, 18, 1, INK);
  for (let i = 0; i < 6; i++) {
    const y = G - 2 - i * 2;
    c.rect(78, y, 14, 2, i % 2 ? "#B8B2D8" : "#FFFDF7");
    c.rect(79, y, 6, 1, "#4E4A7A");
  }
  c.rect(77, G - 1, 16, 1, INK);
  return c.px;
}

/** The front page's masthead: a thick ink rule over a thin one, the name left as a blank band. */
function frontTop() {
  const c = new Canvas(120, 8, "#FFFDF7");
  c.rect(0, 0, 120, 4, INK);
  c.rect(4, 1, 30, 2, "#4E4A7A");
  c.rect(0, 6, 120, 1, INK);
  return c.px;
}

/** The front page under the headline: three columns of type, a photo of the depot's van at the lake. */
function frontBody() {
  const c = new Canvas(120, 44, "#FFFDF7");
  c.rect(0, 0, 120, 1, "#B8B2D8");
  // photo, top left: the lake, the plume and the violet van, in newsprint greys and violet
  c.rect(2, 3, 52, 30, INK);
  for (let y = 4; y < 32; y++) for (let x = 3; x < 53; x++) c.set(x, y, y < 18 ? (y % 3 ? "#D4D2EA" : "#B8B2D8") : (x + y) % 2 ? "#8E88C4" : "#7E78B4");
  for (let k = 0; k < 10; k++) c.set(44 + Math.round((k / 10) ** 2 * 2), 18 - k, "#FFFFFF");
  c.rect(10, 22, 24, 9, INK);
  c.rect(11, 23, 22, 7, VIOLET[1]);
  c.rect(11, 26, 22, 1, "#FFFDF7");
  c.rect(13, 30, 4, 2, INK);
  c.rect(27, 30, 4, 2, INK);
  // columns of text as grey rules
  const rules = (x0, w, y0, y1) => {
    for (let y = y0; y < y1; y += 3) {
      const end = hash(x0, y) > 0.8 ? w - 6 - Math.floor(hash(y, x0) * 8) : w;
      c.rect(x0, y, end, 1, "#7A76A6");
    }
  };
  rules(58, 28, 3, 42);
  rules(90, 28, 3, 42);
  rules(2, 52, 36, 42);
  c.rect(87, 3, 1, 39, "#D4D2EA");
  return c.px;
}

/* ---------------- the page's opening picture ---------------- */

const WORKER = {
  skin: SKIN.tan,
  hair: ["#241A3E", "#40305C", "#6A5680"],
  style: "pony",
  top: VIOLET.slice(0, 3),
  legs: ["#22285A", "#36407E", "#5A68A8"],
};

/** A charity worker in the depot holding a parcel marked private: red tape both ways and a padlock. */
function privateParcel() {
  const W = 320, H = 96, G = 80;
  const c = new Canvas(W, H, "#0B0820");
  for (let y = 0; y < G; y++)
    for (let x = 0; x < W; x++)
      c.set(x, y, band(["#0B0820", "#120C2E", "#1A1440", "#241C56"], 0.15 + y / 160 + Math.max(0, 1 - Math.hypot((x - 160) / 150, (y - 50) / 60)) * 0.5, x, y, 0.3));
  for (let y = G; y < H; y++) for (let x = 0; x < W; x++) c.set(x, y, y === G ? "#3A2E80" : band(["#120C2E", "#1A1440", "#241C4E"], 0.8 - (y - G) / 20, x, y, 0.3));

  // Shelves of ordinary parcels behind, on either side
  for (const sx of [40, 220]) {
    for (const py of [34, 58]) {
      c.rect(sx, py, 60, 2, KRAFT[2]);
      c.rect(sx, py, 60, 1, KRAFT[3]);
      for (let i = 0; i < 4; i++) {
        const w = 10 + Math.floor(hash(sx + i, py) * 4), h = 7 + Math.floor(hash(py, sx + i) * 4);
        carton(c, sx + 2 + i * 15, py - h - 1, w, h);
        c.rect(sx + 2 + i * 15 + Math.floor(w / 2) - 1, py - h - 1, 2, h, TAPE[0]);
      }
    }
  }

  // The worker, standing in the middle, holding the parcel at their chest
  const fx = 160, fy = G + 1;
  c.rect(fx - 12, G + 1, 24, 2, "#0B0820");
  person(c, WORKER, fx, fy, { arms: "type", face: "ok" });
  // The parcel held in front, a little wider than the worker
  const bx = fx - 10, by = fy - 22, bw = 20, bh = 12;
  carton(c, bx, by, bw, bh);
  // red tape both ways, and a padlock where it crosses
  c.rect(bx, by + 5, bw, 2, RED[2]);
  c.rect(bx, by + 5, bw, 1, RED[3]);
  c.rect(bx + bw - 2, by + 5, 2, 2, RED[1]);
  c.rect(bx + 9, by, 2, bh, RED[2]);
  c.rect(bx + 9, by, 1, bh, RED[3]);
  // padlock: shackle and body
  const lx = bx + 7, ly = by + 3;
  c.rect(lx + 1, ly - 3, 4, 1, STEEL[2]);
  c.rect(lx, ly - 2, 1, 3, STEEL[2]);
  c.rect(lx + 5, ly - 2, 1, 3, STEEL[1]);
  c.rect(lx - 1, ly + 1, 8, 6, INK);
  c.rect(lx, ly + 2, 6, 4, GOLD[2]);
  c.rect(lx, ly + 2, 6, 1, GOLD[3]);
  c.rect(lx + 5, ly + 3, 1, 3, GOLD[1]);
  c.rect(lx + 2, ly + 3, 2, 2, INK);
  // hands round the sides of the box
  for (const hx of [bx - 2, bx + bw]) { c.rect(hx, by + 5, 2, 3, WORKER.skin[1]); c.set(hx, by + 7, WORKER.skin[0]); }
  return c.px;
}

export const SPRITES = {
  depot,
  van,
  press,
  "front-top": frontTop,
  "front-body": frontBody,
  "parcel-plain": () => parcel("plain"),
  "parcel-open": () => parcel("open"),
  "parcel-sealed": () => parcel("sealed"),
  ...Object.fromEntries(
    ["ship", "block", "fix"].flatMap((k) => [
      [`lever-${k}`, () => lever(k, false)],
      [`lever-${k}-pulled`, () => lever(k, true)],
    ]),
  ),
};

export const FIGURES = { "private-parcel-worker": privateParcel };
