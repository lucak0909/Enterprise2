// On the Record (Startup / Intellectual Property): a tech magazine interview in a Dublin café on a wet
// evening. You sit on the left, the reporter on the right with a notebook, a recorder between you. Three
// versions of the café: a question being asked, a safe answer (you relaxed, the reporter writing
// politely) and a leak (you sweating, the reporter delighted). The game puts the reporter's notebook
// and the article beside it as HTML.
//
//   cafe-* 160 x 100 · window x 6-110, y 8-56 · table top y 66 (x 50-110) · floor from y 80
//
// Also the article's masthead (120 x 10) and two bodies (120 x 44): plain columns, or columns with the
// calibration chart printed in them, its two markers in red. And the page's opening picture.
// Light from the top left. No text is drawn into any of it.

import { Canvas, band, hash } from "../kit.mjs";
import { box, STEEL, DARK, WOOD, PAPER, GREEN, RED, GOLD } from "../slotbook.mjs";
import { person, SKIN } from "../people.mjs";

const INK = "#140E30";
const WALL = ["#1A1238", "#24184A", "#2E2058", "#3A2A6A"];
const FLOOR = ["#1A1238", "#2A1C3E", "#3A2A4E", "#4A3A60"];
const DUSK = ["#2A2E6A", "#3E4A8A", "#5A6AA8", "#8A9ACC", "#B8C4E4"];
const TERRACE = ["#2A1430", "#5A2A36", "#8A3E3A", "#C56C4A"];
const RAIN = "#8FB2E0";
const CUP = ["#4E4A7A", "#B8B2D8", "#FFFDF7"];

// The player (Dublin green hoodie, as elsewhere on the startup path) and the reporter.
const YOU = { skin: SKIN.fair, hair: ["#3A2048", "#5E3450", "#8A5460"], style: "short", top: ["#1C7A64", "#2FC48A", "#8FF5C4"], legs: ["#22285A", "#36407E", "#5A68A8"] };
const REPORTER = { skin: SKIN.deep, hair: ["#140E30", "#2A1C44", "#4A3460"], style: "long", top: ["#8A4A22", "#D88A3A", "#F6C46A"], legs: ["#241C48", "#3A2E66", "#5E4E90"], glasses: true };

/** The rainy window: dusk over Georgian roofs, the Poolbeg chimneys far off, streaks on the glass. */
function window_(c, x0, y0, x1, y1) {
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) c.set(x, y, band(DUSK, 0.95 - (y - y0) / (y1 - y0) * 0.9, x, y, 0.25));
  // Two striped chimneys, a red light on each
  const w = x1 - x0;
  for (const [cx, top] of [[x0 + Math.round(w * 0.66), y0 + 12], [x0 + Math.round(w * 0.74), y0 + 15]]) {
    for (let y = top; y < y1 - 12; y++) c.rect(cx, y, 3, 1, Math.floor((y - top) / 4) % 2 ? "#FFFDF7" : RED[2]);
    c.set(cx + 1, top - 1, RED[3]);
  }
  // Terrace roofline: chimney stacks and lit sash windows
  const roof = y1 - 18;
  for (let x = x0; x < x1; x++) {
    const stack = (x - x0) % 22 < 3 && (x - x0) % 44 < 22 ? 3 : 0;
    for (let y = roof - stack; y < y1; y++) c.set(x, y, y === roof - stack ? TERRACE[2] : band(TERRACE, 0.35 - (y - roof) / 60, x, y, 0.2));
  }
  for (let wx = x0 + 4; wx < x1 - 4; wx += 9)
    for (const wy of [roof + 4, roof + 11])
      if (hash(wx, wy) > 0.35) { c.rect(wx, wy, 3, 4, hash(wy, wx) > 0.5 ? GOLD[3] : GOLD[2]); c.rect(wx, wy + 2, 3, 1, TERRACE[0]); }
  // Rain on the glass: short diagonal streaks and a few drops
  for (let i = 0; i < 70; i++) {
    const x = x0 + Math.floor(hash(i, 3) * (x1 - x0)), y = y0 + Math.floor(hash(i, 7) * (y1 - y0 - 4));
    if (hash(i, 11) > 0.8) { c.set(x, y, "#D6F0FF"); c.set(x, y + 1, RAIN); }
    else { c.set(x, y, RAIN); c.set(x - 1, y + 2, RAIN); }
  }
}

function cafe(mood) {
  const W = 160, H = 100, G = 80;
  const c = new Canvas(W, H, WALL[0]);
  for (let y = 0; y < G; y++) for (let x = 0; x < W; x++) c.set(x, y, band(WALL, 0.55 - x / W * 0.35 - y / 200, x, y, 0.2));
  // Wainscot
  c.rect(0, 60, W, 20, WOOD[1]);
  c.rect(0, 60, W, 1, WOOD[3]);
  for (let x = 4; x < W; x += 12) c.rect(x, 63, 1, 15, WOOD[0]);
  // Window with a deep frame and a sill
  box(c, 4, 6, 108, 53, [INK, WOOD[1], WOOD[2], WOOD[3]]);
  window_(c, 6, 8, 110, 56);
  for (const mx of [40, 75]) { c.rect(mx, 8, 2, 48, WOOD[2]); c.rect(mx, 8, 1, 48, WOOD[3]); }
  c.rect(6, 31, 104, 2, WOOD[2]);
  c.rect(2, 57, 112, 3, WOOD[2]);
  c.rect(2, 57, 112, 1, WOOD[3]);
  // Counter on the right: an espresso machine and stacked cups, a warm pendant lamp
  c.rect(134, 48, 26, 32, WOOD[0]);
  c.rect(134, 48, 26, 3, WOOD[3]);
  c.rect(134, 51, 26, 1, WOOD[1]);
  box(c, 138, 34, 14, 14, [INK, STEEL[0], STEEL[1], STEEL[2]]);
  c.rect(141, 44, 2, 3, STEEL[3]);
  c.rect(147, 44, 2, 3, STEEL[3]);
  c.set(149, 37, GREEN[2]);
  for (let i = 0; i < 3; i++) { c.rect(154, 44 - i * 3, 5, 3, CUP[i === 2 ? 2 : 1]); c.rect(154, 44 - i * 3, 5, 1, CUP[2]); }
  c.rect(146, 0, 1, 12, INK);
  c.ellipse(146, 14, 6, 3, (x, y, u, v) => (v < 0 ? GOLD[2] : GOLD[1]));
  c.rect(142, 16, 9, 1, GOLD[3]);
  // Floor: boards
  for (let y = G; y < H; y++) for (let x = 0; x < W; x++) c.set(x, y, y === G ? FLOOR[3] : band(FLOOR, 0.5 - (y - G) / 40, x, y, 0.2));
  for (let y = G + 4; y < H; y += 5) c.rect(0, y, W, 1, FLOOR[0]);

  // Two café chairs: a seat at waist height and splayed legs to the floor
  for (const cx of [46, 116]) {
    c.rect(cx - 9, 72, 18, 3, INK);
    c.rect(cx - 8, 72, 16, 1, WOOD[3]);
    c.rect(cx - 8, 73, 16, 1, WOOD[2]);
    c.line(cx - 7, 75, cx - 9, G, WOOD[1]);
    c.line(cx + 6, 75, cx + 8, G, WOOD[0]);
    c.line(cx - 2, 75, cx - 2, G - 1, WOOD[1]);
    c.rect(cx - 9, G, 4, 1, FLOOR[0]);
    c.rect(cx + 6, G, 4, 1, FLOOR[0]);
  }

  // The two of you, seated either side of the table
  const leak = mood === "leak", safe = mood === "safe";
  person(c, YOU, 46, 72, { seated: true, look: 1, arms: leak ? "point" : "down", face: leak ? "sweat" : safe ? "happy" : "ok" });
  person(c, REPORTER, 116, 72, { seated: true, look: -1, arms: "type", face: leak ? "happy" : "ok" });

  // Table: a round wooden top seen side-on, one pedestal
  c.rect(50, 66, 62, 4, INK);
  c.rect(51, 66, 60, 1, WOOD[3]);
  c.rect(51, 67, 60, 2, WOOD[2]);
  c.rect(51, 69, 60, 1, WOOD[1]);
  c.rect(79, 70, 4, 10, WOOD[1]);
  c.rect(79, 70, 1, 10, WOOD[2]);
  c.rect(72, 79, 18, 2, WOOD[0]);
  // Your cup, steaming
  c.rect(58, 61, 6, 5, CUP[1]);
  c.rect(58, 61, 2, 5, CUP[2]);
  c.rect(64, 62, 2, 2, CUP[0]);
  c.rect(57, 65, 8, 1, CUP[0]);
  c.set(60, 58, CUP[1]); c.set(61, 57, CUP[1]); c.set(60, 56, CUP[1]);
  // The recorder between you, its light on
  c.rect(72, 60, 10, 6, INK);
  c.rect(73, 61, 8, 4, DARK[2]);
  c.rect(74, 62, 4, 2, DARK[3]);
  c.set(80, 61, RED[2]);
  c.set(79, 61, RED[3]);
  // The reporter's notebook open on the table, a pen across it: one line when a question is asked,
  // two neat ones after a safe answer, red scrawl all over after a leak
  c.rect(87, 61, 20, 5, INK);
  c.rect(88, 62, 9, 4, PAPER[2]);
  c.rect(98, 62, 8, 4, PAPER[3]);
  c.rect(97, 62, 1, 4, PAPER[0]);
  c.rect(89, 63, 6, 1, DARK[2]);
  if (mood !== "ask") c.rect(99, 63, 5, 1, leak ? RED[2] : DARK[2]);
  if (leak) { c.rect(89, 64, 7, 1, RED[2]); c.rect(99, 64, 6, 1, RED[2]); c.set(104, 62, RED[2]); }
  else if (safe) c.rect(89, 64, 4, 1, DARK[2]);
  c.line(100, 60, 108, 57, GOLD[2]);
  c.set(100, 60, INK);
  if (leak) {
    // The calibration chart, printed, slid across to the reporter's side: white sheet, curve, red markers
    c.rect(84, 63, 14, 3, INK);
    c.rect(85, 63, 12, 2, PAPER[3]);
    c.set(86, 64, "#3D79C4"); c.set(88, 63, "#3D79C4"); c.set(91, 63, "#3D79C4"); c.set(94, 63, "#3D79C4");
    c.rect(89, 63, 1, 2, RED[2]);
    c.rect(93, 63, 1, 2, RED[2]);
  }
  return c.px;
}

/** The magazine's masthead: a bold green band with a pattern of chips, no words. */
function magTop() {
  const c = new Canvas(120, 10, "#FFFDF7");
  c.rect(0, 0, 120, 8, GREEN[0]);
  c.rect(0, 0, 120, 1, GREEN[1]);
  for (let x = 4; x < 60; x += 6) { c.rect(x, 3, 4, 3, GREEN[2]); c.set(x, 3, GREEN[3]); }
  c.rect(96, 3, 20, 3, GREEN[1]);
  c.rect(0, 9, 120, 1, DARK[2]);
  return c.px;
}

/** The article body: grey text columns, and a photo of a technician's battery report or the leaked chart. */
function magBody(leak) {
  const c = new Canvas(120, 44, "#FFFDF7");
  const col = (x, w, from, to) => {
    for (let y = from; y < to; y += 3) c.rect(x, y, hash(x, y) > 0.85 ? w - 6 : w, 1, "#B8B2D8");
  };
  // Picture box on the left
  box(c, 2, 2, 54, 30, [DARK[2], "#E8E4F4", "#F4F2FA", "#FFFFFF"]);
  if (leak) {
    // The calibration chart: axes, a curve and two labelled markers, in red
    c.rect(8, 6, 1, 22, DARK[1]);
    c.rect(8, 27, 44, 1, DARK[1]);
    for (let x = 9; x < 50; x++) c.set(x, Math.round(25 - 15 * (1 - Math.exp(-(x - 9) / 10))), "#3D79C4");
    for (const mx of [20, 38]) {
      for (let y = 6; y < 27; y += 2) c.set(mx, y, RED[2]);
      c.rect(mx - 1, 5, 3, 2, RED[2]);
      c.rect(mx + 2, 6, 4, 1, RED[1]);
    }
  } else {
    // The approved demo screenshot: a report with pass and test-further rows (synthetic data)
    c.rect(8, 6, 42, 4, DARK[2]);
    for (let i = 0; i < 4; i++) {
      const y = 12 + i * 4;
      c.rect(8, y, 26, 2, "#B8B2D8");
      c.rect(40, y, 8, 2, i === 2 ? GOLD[2] : GREEN[1]);
    }
  }
  col(2, 54, 35, 44);
  col(62, 26, 2, 44);
  col(92, 26, 2, 44);
  return c.px;
}

/** Opening picture: the prototype on a workbench at night: a battery pack clipped to a board, the
 *  laptop with a curve on it, dated notes and a lamp, the rain on the window behind. */
function prototypeBench() {
  const W = 192, H = 84, T = 60;
  const c = new Canvas(W, H, WALL[0]);
  for (let y = 0; y < T; y++) for (let x = 0; x < W; x++) c.set(x, y, band(WALL, 0.45 - y / 160 + x / W * 0.1, x, y, 0.2));
  box(c, 110, 4, 76, 44, [INK, WOOD[1], WOOD[2], WOOD[3]]);
  window_(c, 112, 6, 184, 46);
  c.rect(147, 6, 2, 40, WOOD[2]);
  // Lamp pool of light on the desk
  c.rect(0, T, W, H - T, WOOD[1]);
  c.rect(0, T, W, 2, WOOD[3]);
  for (let y = T + 2; y < H; y++) for (let x = 0; x < W; x++) c.set(x, y, band(WOOD, 0.75 - Math.abs(x - 70) / 160 - (y - T) / 60, x, y, 0.2));
  // Desk lamp at the left
  c.rect(10, T - 2, 14, 3, INK);
  c.rect(11, T - 2, 12, 1, STEEL[2]);
  c.line(17, T - 2, 24, T - 22, STEEL[2]);
  c.line(18, T - 2, 25, T - 22, STEEL[0]);
  c.line(24, T - 22, 36, T - 28, STEEL[2]);
  for (let i = 0; i < 6; i++) c.rect(33 + i, T - 30 + i, 8 - i, 1, i < 2 ? GOLD[3] : STEEL[1]);
  c.rect(36, T - 24, 6, 1, GOLD[3]);
  // Laptop with the curve
  box(c, 50, T - 30, 46, 28, [INK, STEEL[0], DARK[1], DARK[2]]);
  c.rect(52, T - 28, 42, 24, DARK[1]);
  c.rect(55, T - 25, 1, 18, DARK[3]);
  c.rect(55, T - 8, 36, 1, DARK[3]);
  for (let x = 56; x < 91; x++) c.set(x, Math.round(T - 24 + 15 * Math.exp(-(x - 56) / 10)), GREEN[2]);
  for (const mx of [64, 78]) for (let y = T - 25; y < T - 8; y += 2) c.set(mx, y, GOLD[2]);
  c.rect(46, T - 2, 54, 3, STEEL[1]);
  c.rect(46, T - 2, 54, 1, STEEL[3]);
  // Battery pack with leads to a small green board
  box(c, 110, T - 14, 26, 14, [INK, "#1E2A5E", "#3D79C4", "#7CC0F0"]);
  c.rect(114, T - 16, 4, 2, STEEL[2]);
  c.rect(128, T - 16, 4, 2, STEEL[2]);
  c.rect(112, T - 8, 22, 2, GOLD[2]);
  box(c, 146, T - 6, 22, 6, [INK, GREEN[0], GREEN[1], GREEN[2]]);
  for (let x = 149; x < 166; x += 4) c.rect(x, T - 5, 2, 2, INK);
  c.line(116, T - 17, 120, T - 19, RED[2]);
  c.line(120, T - 19, 142, T - 19, RED[2]);
  c.line(142, T - 19, 150, T - 7, RED[2]);
  c.line(130, T - 17, 134, T - 18, DARK[3]);
  c.line(134, T - 18, 152, T - 18, DARK[3]);
  c.line(152, T - 18, 160, T - 7, DARK[3]);
  // Dated notebook, open, with a pencil
  c.rect(16, T + 6, 38, 14, INK);
  c.rect(17, T + 7, 17, 12, PAPER[2]);
  c.rect(35, T + 7, 18, 12, PAPER[3]);
  c.rect(34, T + 7, 1, 12, PAPER[0]);
  for (let y = T + 9; y < T + 18; y += 2) { c.rect(19, y, 13, 1, PAPER[1]); c.rect(37, y, y === T + 9 ? 6 : 14, 1, PAPER[1]); }
  c.rect(19, T + 9, 5, 1, RED[1]);
  c.line(56, T + 20, 68, T + 12, GOLD[2]);
  c.set(56, T + 20, INK);
  // A coffee cup
  c.rect(176, T - 8, 8, 8, CUP[1]);
  c.rect(176, T - 8, 2, 8, CUP[2]);
  c.rect(184, T - 6, 2, 3, CUP[0]);
  return c.px;
}

export const SPRITES = {
  "cafe-ask": () => cafe("ask"),
  "cafe-safe": () => cafe("safe"),
  "cafe-leak": () => cafe("leak"),
  "mag-top": magTop,
  "mag-body": () => magBody(false),
  "mag-body-leak": () => magBody(true),
};

export const FIGURES = { "ip-prototype-bench": prototypeBench };
