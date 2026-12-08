// Defuse the Device (MNC / Data protection): a sealed incident case on a desk in a Zurich office at
// night. The case has a clock window in its lid, an alarm lamp and three module slots, each with a
// status light. The game lays the lights and the clock digits over the case at these positions (all in
// the desk scene's pixels), so keep them in step with LAYOUT in components/interactive/games/defuse-the-device.
//
//   desk 160 x 100 · case closed at (32, 34), 96 x 60 · case open at (32, 18), 96 x 76
//   module lights 8 x 8 at (48 | 76 | 104, 64) · alarm lamp 8 x 8 at (108, 45) · clock window 41 x 14 at (60, 44)
//
// Also: the three module faces (96 x 56, shown in the game card), wires whole and cut in three colours,
// the clock's digits (7 x 11) and the page's opening picture, an open storage bucket spilling papers.
// Light comes from the top left everywhere. No text is drawn into any of it.

import { Canvas, band, hash } from "../kit.mjs";
import { box, PAPER, WOOD, STEEL } from "../slotbook.mjs";

// Zurich blues for the case shell, from dark edge to lit top.
const SHELL = ["#0E1638", "#14204E", "#1E3A7A", "#3466B0", "#5FB6FF"];
const PLATE = ["#0B0820", "#171236", "#241C4E", "#3A2E80"];
const LCD = "#1A0C1C", LCD_EDGE = "#2E1630";
const AMBER = ["#2E1424", "#8A4A1C", "#F2B42E", "#FFDC6E"]; // digits: unlit, dim, lit, glint
const GOLD = ["#6A2E2A", "#C47A22", "#F2B42E", "#FFDC6E"];

/** An outlined, lit panel with a dark edge, lit top/left and shaded bottom/right (box() with a wider bevel). */
function panel(c, x, y, w, h, ramp) {
  box(c, x, y, w, h, [ramp[0], ramp[1], ramp[2], ramp[3]]);
}

/** Four small screws in the corners of a plate. */
function screws(c, x, y, w, h) {
  for (const [sx, sy] of [[x + 2, y + 2], [x + w - 4, y + 2], [x + 2, y + h - 4], [x + w - 4, y + h - 4]]) {
    c.rect(sx, sy, 2, 2, STEEL[1]);
    c.set(sx, sy, STEEL[3]);
  }
}

// ---------- the desk at night: 160 x 100 ----------

function desk() {
  const W = 160, H = 100, TOP = 70;
  const c = new Canvas(W, H);
  // Wall: deep violet, a little lighter where the lamp reaches (right)
  const WALL = ["#0B0820", "#120C2E", "#1A1440", "#241C56"];
  for (let y = 0; y < TOP; y++) for (let x = 0; x < W; x++) c.set(x, y, band(WALL, 0.25 + y / 200 + Math.max(0, 1 - Math.hypot(x - 140, y - 18) / 70) * 0.55, x, y, 0.3));
  // Window onto the city: night sky, a far hillside, roofs with two spires, a lake strip
  const wx = 6, wy = 6, ww = 96, wh = 50;
  c.rect(wx - 2, wy - 2, ww + 4, wh + 4, "#2A2266");
  c.rect(wx - 1, wy - 1, ww + 2, 1, "#3A2E80");
  const SKY = ["#0E1638", "#14204E", "#1C2C66", "#26407E"];
  for (let y = 0; y < wh; y++) for (let x = 0; x < ww; x++) c.set(wx + x, wy + y, band(SKY, 0.15 + y / wh * 0.8, x, y, 0.3));
  // Hill beyond the lake, low and dark
  for (let x = 0; x < ww; x++) {
    const hy = Math.round(28 + Math.sin(x / 17) * 3 + Math.sin(x / 7 + 1) * 1.2);
    for (let y = hy; y < wh; y++) c.set(wx + x, wy + y, "#151A48");
    if (hash(x, 3) > 0.86) c.set(wx + x, wy + hy + 2, "#F2B42E");
  }
  // Lake: a band with a few lit reflections
  for (let y = 38; y < wh; y++) for (let x = 0; x < ww; x++) c.set(wx + x, wy + y, y === 38 ? "#3D79C4" : band(["#10183E", "#162456", "#1E3A7A"], 0.7 - (y - 38) / 16, x, y, 0.3));
  // Old-town roofs in front, with lit windows and two thin spires (generic, not a real skyline)
  const roofs = [[0, 14, 40], [12, 10, 37], [20, 16, 39], [34, 12, 36], [44, 14, 40], [56, 10, 38], [64, 18, 41], [80, 16, 37]];
  for (const [x0, w, top] of roofs) {
    for (let x = x0; x < Math.min(ww, x0 + w); x++) {
      const peak = top - Math.max(0, Math.round((w / 2 - Math.abs(x - x0 - w / 2)) * 0.7));
      for (let y = peak; y < wh; y++) c.set(wx + x, wy + y, y === peak ? "#2E3C7A" : "#1A1E52");
    }
  }
  for (const [sx, sy, sh] of [[30, 16, 22], [70, 20, 20]]) {
    c.rect(wx + sx, wy + sy, 3, sh, "#1A1E52");
    c.rect(wx + sx, wy + sy, 1, sh, "#2E3C7A");
    c.line(wx + sx + 1, wy + sy - 7, wx + sx - 1, wy + sy, "#1A1E52");
    c.line(wx + sx + 1, wy + sy - 7, wx + sx + 3, wy + sy, "#1A1E52");
    c.set(wx + sx + 1, wy + sy - 7, "#2E3C7A");
  }
  for (let x = 0; x < ww; x += 3) for (let y = 40; y < wh; y += 3) if (hash(x, y, 9) > 0.8 && c.get(wx + x, wy + y) === "#1A1E52") c.set(wx + x, wy + y, hash(x, y, 4) > 0.5 ? "#FFDC6E" : "#F2B42E");
  // Snow falling, sparse and still
  for (let y = 0; y < wh - 6; y++) for (let x = 0; x < ww; x++) if (hash(x, y, 21) > 0.99) c.set(wx + x, wy + y, "#E8F0FF");
  // Window bars
  c.rect(wx + ww / 2 - 1, wy, 2, wh, "#2A2266");
  c.rect(wx, wy + 24, ww, 1, "#2A2266");
  // Desk lamp: base on the desk, arm up, head pointing down over the case
  c.rect(142, TOP - 3, 14, 3, "#342C66");
  c.rect(142, TOP - 3, 14, 1, "#5A5090");
  c.line(148, TOP - 3, 152, 30, "#5A5090");
  c.line(149, TOP - 3, 153, 30, "#342C66");
  c.line(152, 30, 128, 16, "#5A5090");
  c.line(152, 31, 128, 17, "#342C66");
  c.rect(118, 14, 14, 6, "#342C66");
  c.rect(118, 14, 14, 1, "#5A5090");
  c.rect(119, 20, 12, 1, "#FFDC6E");
  // Desk top: wood, a warm pool of lamplight around the case, a front edge
  for (let y = TOP; y < H; y++) for (let x = 0; x < W; x++) {
    const lit = Math.max(0, 1 - Math.hypot((x - 110) / 70, (y - TOP) / 22));
    c.set(x, y, y >= H - 6 ? (y === H - 6 ? WOOD[1] : "#2A1430") : band(WOOD.slice(0, 4), 0.4 + lit * 0.6, x, y, 0.3));
  }
  c.rect(0, TOP, W, 1, WOOD[3]);
  // A mug, and a stack of printouts on the left
  box(c, 134, 80, 9, 10, PAPER);
  c.rect(143, 83, 2, 4, PAPER[1]);
  c.rect(135, 81, 7, 1, "#5FB6FF");
  for (const [i, dx] of [[0, 0], [1, 1], [2, -1]]) box(c, 8 + dx, 82 - i * 2, 18, 6, PAPER);
  // The case's shadow on the desk (the case itself is laid over this)
  c.rect(30, 92, 102, 3, "#2A1430");
  c.rect(36, 95, 92, 1, "#2A1430");
  return c.px;
}

// ---------- the case ----------

/** The case's front: the body (34 tall) with three module slots. Drawn at (ox, oy). */
function body(c, ox, oy) {
  const w = 96, h = 34;
  c.rect(ox, oy, w, h, SHELL[0]);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) c.set(ox + x, oy + y, band(SHELL.slice(1, 4), 0.85 - x / w * 0.3 - y / h * 0.6, x, y, 0.3));
  c.rect(ox + 1, oy + 1, w - 2, 1, SHELL[3]);
  c.rect(ox + 1, oy + 1, 1, h - 2, SHELL[3]);
  // Steel corners
  for (const [x, y] of [[0, h - 5], [w - 5, h - 5]]) {
    c.rect(ox + x, oy + y, 5, 5, STEEL[1]);
    c.rect(ox + x, oy + y, 5, 1, STEEL[2]);
  }
  // Three slots: a recessed plate, a light socket, and a small sign of what's inside
  for (let i = 0; i < 3; i++) {
    const sx = ox + 8 + i * 28, sy = oy + 3;
    c.rect(sx - 1, sy - 1, 26, 26, SHELL[0]);
    c.rect(sx, sy, 24, 24, PLATE[1]);
    c.rect(sx, sy, 24, 1, PLATE[0]);
    c.rect(sx, sy, 1, 24, PLATE[0]);
    c.rect(sx + 1, sy + 23, 23, 1, PLATE[3]);
    // Light socket ring (the light is laid over it at (sx + 8, sy + 1))
    c.rect(sx + 7, sy, 10, 10, PLATE[0]);
    slotSign(c, i, sx + 7, sy + 13);
  }
}

/** Tiny signs on the slots, 10 x 8: a phone, a log screen, a handset. */
function slotSign(c, i, x, y) {
  const ink = PLATE[3], lit = "#7A6BD0";
  if (i === 0) {
    c.rect(x + 3, y, 5, 8, ink);
    c.rect(x + 4, y + 1, 3, 5, lit);
    c.set(x + 5, y + 7, lit);
  } else if (i === 1) {
    c.rect(x, y, 10, 7, ink);
    for (let r = 0; r < 3; r++) c.rect(x + 1, y + 1 + r * 2, r === 1 ? 5 : 8, 1, lit);
    c.rect(x + 4, y + 7, 2, 1, ink);
  } else {
    c.rect(x, y + 1, 3, 3, ink);
    c.rect(x + 7, y + 1, 3, 3, ink);
    c.rect(x + 1, y, 8, 2, ink);
    c.rect(x + 1, y, 8, 1, lit);
    c.rect(x + 2, y + 5, 6, 3, ink);
    c.set(x + 4, y + 6, lit);
  }
}

/** Closed: handle on top, lid front with the clock window and alarm lamp, then the body. 96 x 60. */
function caseClosed() {
  const c = new Canvas(96, 60);
  handle(c, 0);
  // Lid front, 20 tall from row 6
  const ly = 6, lh = 20;
  c.rect(0, ly, 96, lh, SHELL[0]);
  for (let y = 1; y < lh; y++) for (let x = 1; x < 95; x++) c.set(x, ly + y, band(SHELL.slice(1), 0.95 - x / 96 * 0.3 - y / lh * 0.35, x, y, 0.3));
  c.rect(1, ly + 1, 94, 1, SHELL[4]);
  c.rect(1, ly + 1, 1, lh - 1, SHELL[4]);
  // Clock window: a bezel and dark glass (the digits are laid over it)
  c.rect(27, 9, 43, 16, SHELL[0]);
  c.rect(28, 10, 41, 14, LCD);
  c.rect(28, 10, 41, 1, LCD_EDGE);
  c.rect(28, 10, 1, 14, LCD_EDGE);
  // Alarm lamp socket (lamp laid over at (76, 11))
  c.rect(75, 10, 10, 10, SHELL[0]);
  c.rect(76, 20, 8, 2, STEEL[1]);
  // Latches across the seam
  for (const x of [10, 80]) latch(c, x, 23);
  // Seam, then the body
  body(c, 0, 26);
  c.rect(1, 26, 94, 1, SHELL[0]);
  return c.px;
}

function handle(c, oy) {
  c.rect(36, oy, 24, 3, SHELL[0]);
  c.rect(37, oy + 1, 22, 1, SHELL[3]);
  c.rect(34, oy + 2, 4, 5, SHELL[0]);
  c.rect(58, oy + 2, 4, 5, SHELL[0]);
  c.rect(35, oy + 3, 2, 3, SHELL[2]);
  c.rect(59, oy + 3, 2, 3, SHELL[2]);
}

function latch(c, x, y) {
  c.rect(x, y, 6, 7, GOLD[0]);
  c.rect(x + 1, y + 1, 4, 5, GOLD[2]);
  c.rect(x + 1, y + 1, 4, 1, GOLD[3]);
  c.rect(x + 1, y + 5, 4, 1, GOLD[1]);
}

/** Open: the lid's inside raised behind the body, with a blank sheet tucked in its liner. 96 x 76. */
function caseOpen() {
  const c = new Canvas(96, 76);
  // Lid, tilted back: a little narrower at the top
  for (let y = 0; y < 40; y++) {
    const inset = Math.round((40 - y) / 10);
    for (let x = inset; x < 96 - inset; x++) {
      const edge = x === inset || x === 95 - inset || y === 0;
      const rim = x <= inset + 2 || x >= 93 - inset || y <= 2;
      c.set(x, y, edge ? SHELL[0] : rim ? band(SHELL.slice(1, 4), 0.8 - x / 96 * 0.4, x, y, 0.3) : band(["#171236", "#1F1846", "#2A2260"], 0.9 - y / 40 * 0.5, x, y, 0.3));
    }
  }
  // Foam liner texture: a soft egg-crate grid, one step lighter
  for (let y = 6; y < 36; y += 4) for (let x = 8; x < 88; x += 4) c.set(x + ((y / 4) % 2) * 2, y, "#342C66");
  // A blank sheet clipped into the lid (the timeline is HTML over the card, not drawn here)
  box(c, 30, 7, 36, 26, PAPER);
  for (let r = 0; r < 5; r++) c.rect(34, 12 + r * 4, r % 2 ? 20 : 28, 1, PAPER[1]);
  c.rect(44, 5, 8, 4, STEEL[1]);
  c.rect(44, 5, 8, 1, STEEL[3]);
  // Hinge and the open rim of the body
  c.rect(0, 38, 96, 4, SHELL[0]);
  c.rect(2, 39, 92, 2, "#0B0820");
  for (const x of [20, 70]) c.rect(x, 38, 6, 3, STEEL[1]);
  body(c, 0, 42);
  for (const x of [10, 80]) latch(c, x, 40);
  return c.px;
}

// ---------- lights: 8 x 8 ----------

const light = (ramp) => () => {
  const c = new Canvas(8, 8);
  c.ellipse(3.5, 3.5, 3.6, 3.6, (x, y, u, v) => (u + v < -0.9 ? ramp[3] : u + v < 0.4 ? ramp[2] : ramp[1]));
  c.set(2, 2, "#FFFFFF");
  return c.px;
};
const LIGHT_OFF = ["#0B0820", "#241C4E", "#3A2E80", "#5A5090"];
const LIGHT_OK = ["#0E4A40", "#1FA070", "#3DF5A0", "#B0FFD8"];
const LIGHT_AMBER = ["#6A2E2A", "#C47A22", "#F2B42E", "#FFDC6E"];
const LIGHT_ALARM = ["#4E1230", "#A02838", "#FF4F6A", "#FFB09A"];
function lightOff() {
  const c = new Canvas(8, 8);
  c.ellipse(3.5, 3.5, 3.6, 3.6, (x, y, u, v) => (u + v < -0.9 ? LIGHT_OFF[3] : u + v < 0.4 ? LIGHT_OFF[2] : LIGHT_OFF[1]));
  return c.px;
}

// ---------- clock digits: 7 x 11, seven segments, unlit segments faintly visible ----------

const SEG = { a: [[1, 0, 5, 1]], b: [[6, 1, 1, 4]], c: [[6, 6, 1, 4]], d: [[1, 10, 5, 1]], e: [[0, 6, 1, 4]], f: [[0, 1, 1, 4]], g: [[1, 5, 5, 1]] };
const ON = { 0: "abcdef", 1: "bc", 2: "abged", 3: "abgcd", 4: "fgbc", 5: "afgcd", 6: "afgedc", 7: "abc", 8: "abcdefg", 9: "abcdfg" };
const digit = (n) => () => {
  const c = new Canvas(7, 11);
  for (const [s, rects] of Object.entries(SEG)) {
    const on = ON[n].includes(s);
    for (const [x, y, w, h] of rects) {
      c.rect(x, y, w, h, on ? AMBER[2] : AMBER[0]);
      if (on) c.set(x, y, AMBER[3]);
    }
  }
  return c.px;
};
function colon() {
  const c = new Canvas(3, 11);
  c.rect(1, 3, 1, 2, AMBER[2]);
  c.rect(1, 7, 1, 2, AMBER[2]);
  return c.px;
}

// ---------- wires: 48 x 10, two steel posts and a sagging wire, whole or cut ----------

const WIRE = {
  blue: ["#1E2A5E", "#3D79C4", "#7CC0F0"],
  gold: ["#6A2E2A", "#C47A22", "#F2B42E"],
  violet: ["#2A1A5E", "#7A5AD0", "#C0A8FF"],
};
const COPPER = ["#8A4A1C", "#E09A62"];
const sag = (x) => Math.round(3 + Math.sin((x - 6) / 36 * Math.PI) * 2.2);
const wire = (name, cut) => () => {
  const c = new Canvas(48, 10);
  const [d, m, l] = WIRE[name];
  for (let x = 5; x < 43; x++) {
    if (cut && x >= 20 && x <= 27) continue;
    let y = sag(x);
    if (cut) y += x < 20 ? Math.round(Math.max(0, x - 15) / 2.5) : Math.round(Math.max(0, 32 - x) / 2.5);
    c.set(x, y, l);
    c.set(x, y + 1, m);
    c.set(x, y + 2, d);
  }
  if (cut) {
    // Bare copper ends where it was snipped
    const yl = sag(19) + 2, yr = sag(28) + 2;
    c.rect(19, yl, 1, 2, COPPER[1]);
    c.set(19, yl + 2, COPPER[0]);
    c.rect(28, yr, 1, 2, COPPER[1]);
    c.set(28, yr + 2, COPPER[0]);
  }
  // Terminal posts, steel, lit top left
  for (const px of [0, 43]) {
    c.rect(px, 1, 5, 7, STEEL[0]);
    c.rect(px + 1, 2, 3, 5, STEEL[2]);
    c.rect(px + 1, 2, 3, 1, STEEL[3]);
    c.rect(px + 1, 6, 3, 1, STEEL[1]);
    c.rect(px + 2, 3, 1, 2, STEEL[0]);
  }
  return c.px;
};

// ---------- module faces: 96 x 56, a screwed plate with the module's own kit ----------

function plate() {
  const c = new Canvas(96, 56);
  panel(c, 1, 1, 94, 54, ["#0B0820", "#120C2E", "#1A1440", "#2A2266"]);
  screws(c, 1, 1, 94, 54);
  return c;
}

/** Module 1: a phone, a chat window and a quiet little "fix" switch. */
function chat() {
  const c = plate();
  // Phone, portrait, with a notification on its screen
  box(c, 10, 9, 20, 36, ["#0E1638", "#14204E", "#1E3A7A", "#3466B0"]);
  c.rect(12, 12, 16, 28, "#10183E");
  box(c, 13, 15, 14, 6, PAPER);
  c.rect(14, 16, 2, 2, "#5FB6FF");
  c.rect(17, 17, 8, 1, PAPER[1]);
  c.rect(17, 19, 5, 1, PAPER[1]);
  c.rect(18, 42, 4, 1, "#3466B0");
  // Chat window: a title bar, three bubbles (one ours, on the right)
  box(c, 36, 8, 34, 38, ["#0E1638", "#2A2266", "#1A1440", "#3A2E80"]);
  c.rect(36, 8, 34, 5, "#3466B0");
  c.rect(36, 8, 34, 1, "#5FB6FF");
  for (const [i, x] of [[0, 38], [1, 40], [2, 42]]) c.set(x + 26, 10, i === 0 ? "#FF4F6A" : "#9A96BC");
  box(c, 39, 16, 18, 6, PAPER);
  box(c, 50, 25, 17, 6, ["#0E4A40", "#1FA070", "#3DF5A0", "#B0FFD8"]);
  box(c, 39, 34, 22, 6, PAPER);
  c.rect(41, 18, 12, 1, PAPER[1]);
  c.rect(41, 36, 16, 1, PAPER[1]);
  c.rect(52, 27, 12, 1, "#1FA070");
  // Toggle switch on a small brass plate, lever down (off)
  box(c, 76, 18, 12, 20, ["#6A2E2A", "#C47A22", "#F2B42E", "#FFDC6E"]);
  c.rect(79, 22, 6, 12, "#2A1430");
  c.rect(81, 28, 2, 6, STEEL[2]);
  c.rect(80, 33, 4, 2, STEEL[3]);
  c.rect(80, 34, 4, 1, STEEL[1]);
  return c.px;
}

/** Module 2: a log screen; its three cables leave from the bottom. */
function logs() {
  const c = plate();
  box(c, 10, 6, 76, 34, ["#0E1638", "#14204E", "#1E3A7A", "#3466B0"]);
  c.rect(13, 9, 70, 28, "#0A1230");
  // Log lines: timestamps, then entries; one row picked out
  for (let r = 0; r < 6; r++) {
    const y = 11 + r * 4;
    if (r === 3) c.rect(14, y - 1, 68, 3, "#1E3A7A");
    c.rect(15, y, 8, 1, "#3466B0");
    const len = [40, 28, 46, 36, 22, 44][r];
    c.rect(26, y, len, 1, r === 3 ? "#FFDC6E" : "#7CC0F0");
    if (r === 1 || r === 4) c.rect(26 + len + 3, y, 6, 1, "#5FB6FF");
  }
  // Three cables out of the bottom, curving down to the edge
  const cols = [WIRE.blue, WIRE.gold, WIRE.violet];
  for (let i = 0; i < 3; i++) {
    const x0 = 30 + i * 18;
    c.rect(x0 - 2, 40, 6, 3, STEEL[1]);
    c.rect(x0 - 2, 40, 6, 1, STEEL[2]);
    for (let y = 43; y < 53; y++) {
      const x = x0 + Math.round((y - 43) * (i - 1) * 0.6);
      c.set(x, y, cols[i][2]);
      c.set(x + 1, y, cols[i][1]);
    }
  }
  return c.px;
}

/** Module 3: a hotline handset on its cradle, a call light and a coiled cord. */
function hotline() {
  const c = plate();
  // Base unit
  box(c, 22, 24, 52, 22, ["#0E1638", "#14204E", "#1E3A7A", "#3466B0"]);
  // Keypad, 3 x 3
  for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) box(c, 30 + k * 7, 30 + r * 5, 5, 3, ["#0B0820", "#5E5A86", "#9A96BC", "#D4D2EA"]);
  // Call light, unlit
  c.rect(60, 32, 6, 6, "#0B0820");
  c.rect(61, 33, 4, 4, "#5A2A3A");
  c.set(61, 33, "#9A5A6A");
  // Handset across the cradle: two cups joined by a curved grip
  box(c, 18, 12, 14, 10, ["#0E1638", "#14204E", "#1E3A7A", "#3466B0"]);
  box(c, 64, 12, 14, 10, ["#0E1638", "#14204E", "#1E3A7A", "#3466B0"]);
  box(c, 28, 10, 40, 6, ["#0E1638", "#14204E", "#1E3A7A", "#5FB6FF"]);
  // Coiled cord from the handset's end down beside the base
  for (let y = 22; y < 50; y++) {
    const x = 14 + (y % 3 === 0 ? 0 : y % 3 === 1 ? 1 : 2);
    c.set(x, y, "#3466B0");
    c.set(x + 1, y, "#1E3A7A");
  }
  c.rect(14, 49, 9, 1, "#3466B0");
  return c.px;
}

// ---------- the page's opening picture: 320 x 96 ----------

/** A storage bucket with its lid off, tipped on its side, spilling sheets of data across the floor. */
function openBucket() {
  const W = 320, H = 96, G = 80;
  const c = new Canvas(W, H, "#0B0820");
  for (let y = 0; y < G; y++) for (let x = 0; x < W; x++) c.set(x, y, band(["#0B0820", "#120C2E", "#1A1440", "#241C56"], 0.15 + y / 160 + Math.max(0, 1 - Math.hypot((x - 120) / 160, (y - 50) / 60)) * 0.55, x, y, 0.3));
  for (let y = G; y < H; y++) for (let x = 0; x < W; x++) c.set(x, y, y === G ? "#3A2E80" : band(["#120C2E", "#1A1440", "#241C4E"], 0.8 - (y - G) / 20, x, y, 0.3));
  // The bucket: upright and tapered (wider at the mouth), hoops, a wire handle, lit from the top left
  const cx = 78, top = 30, bot = G - 1, rTop = 30, rBot = 22;
  for (let y = top; y <= bot; y++) {
    const t = (y - top) / (bot - top), r = Math.round(rTop + (rBot - rTop) * t);
    for (let x = -r; x <= r; x++) {
      const u = x / r;
      const v = 0.9 - (u + 1) * 0.38 - t * 0.12;
      c.set(cx + x, y, x === -r || x === r ? SHELL[0] : band(SHELL.slice(1), v, x, y, 0.3));
    }
  }
  // Rounded bottom edge, and hoops that follow the curve of the bucket
  c.ellipse(cx, bot, rBot, 3, (x, y, u, v) => (v > 0 ? SHELL[0] : null));
  for (const hy of [top + 14, top + 36]) {
    const t = (hy - top) / (bot - top), r = Math.round(rTop + (rBot - rTop) * t);
    for (let x = -r + 1; x < r; x++) {
      const y = hy + Math.round(Math.sqrt(1 - (x / r) ** 2) * 3);
      c.set(cx + x, y, SHELL[0]);
      c.set(cx + x, y - 1, x < 0 ? SHELL[4] : SHELL[3]);
    }
  }
  // The open mouth: a lit rim round a dark inside, seen from a little above
  c.ellipse(cx, top, rTop + 1, 7, SHELL[0]);
  c.ellipse(cx, top, rTop - 1, 6, (x, y, u, v) => (v < -0.55 ? SHELL[4] : u < -0.85 ? SHELL[3] : SHELL[2]));
  c.ellipse(cx, top + 1, rTop - 4, 4, (x, y, u, v) => (v < -0.3 ? "#120C2E" : "#0B0820"));
  // Wire handle, swung back over the mouth
  const arc = (k) => [cx - rTop * Math.cos(k * Math.PI), top - 20 * Math.sin(k * Math.PI)];
  for (let i = 0; i < 24; i++) {
    const [x0, y0] = arc(i / 24), [x1, y1] = arc((i + 1) / 24);
    c.line(x0, y0 + 1, x1, y1 + 1, STEEL[0]);
    c.line(x0, y0, x1, y1, STEEL[2]);
  }
  for (const x of [-rTop, rTop]) c.rect(cx + x - 1, top + 2, 3, 3, STEEL[1]);
  // The lid, off and leaning on the bucket's far side
  c.ellipse(cx - 42, G - 14, 6, 15, (x, y, u) => (u < -0.5 ? SHELL[4] : u < 0.3 ? SHELL[3] : SHELL[1]));
  c.ellipse(cx - 41, G - 14, 3, 10, SHELL[2]);
  // Sheets of data: grids of cells (a CSV), spilling out of the mouth and across the floor
  const sheet = (x, y, w, h, lean) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const px = x + i + Math.round(j * lean), py = y + j;
      const edge = i === 0 || j === 0 || i === w - 1 || j === h - 1;
      const grid = j % 3 === 0 || i % 6 === 0;
      c.set(px, py, edge ? PAPER[0] : j === 1 || j === 2 ? "#B8E0FF" : grid ? PAPER[1] : i < 4 ? "#D4D2EA" : PAPER[2]);
    }
  };
  const sheets = [
    [60, 10, 16, 11, 0.5], [82, 4, 16, 11, -0.4], [104, 12, 18, 12, 0.3], [126, 22, 18, 12, -0.3], [150, 32, 20, 12, 0.4],
    [112, 36, 20, 13, 0.2], [174, 42, 20, 12, -0.2], [138, 52, 22, 12, 0.3], [198, 52, 20, 11, 0.2], [164, 62, 24, 11, -0.1],
    [110, 66, 24, 12, 0], [222, 62, 20, 10, -0.3], [192, 70, 24, 9, 0.1], [246, 70, 20, 8, 0], [140, 72, 24, 8, 0], [272, 74, 18, 6, 0],
  ];
  for (const s of sheets) sheet(...s);
  // A few shadows under the floor sheets
  for (const [x, , w] of sheets.filter(([, y]) => y > 66)) c.rect(x + 2, G + 1, w, 1, "#0B0820");
  return c.px;
}

export const SPRITES = {
  desk,
  "case-closed": caseClosed,
  "case-open": caseOpen,
  "light-off": lightOff,
  "light-ok": light(LIGHT_OK),
  "light-amber": light(LIGHT_AMBER),
  "light-alarm": light(LIGHT_ALARM),
  ...Object.fromEntries(Object.keys(ON).map((n) => [`digit-${n}`, digit(n)])),
  colon,
  ...Object.fromEntries(Object.keys(WIRE).flatMap((n) => [[`wire-${n}`, wire(n, false)], [`wire-${n}-cut`, wire(n, true)]])),
  chat,
  logs,
  hotline,
};
export const FIGURES = { "open-bucket-spill": openBucket };
