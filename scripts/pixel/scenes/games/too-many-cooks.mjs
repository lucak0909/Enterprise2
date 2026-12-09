// Too Many Cooks (MNC / Project management): a hotel kitchen in Zurich on a snowy night. Peter's
// login-page exercise as an order with two dishes, a week of five service days and a team of four.
//
// The stage is 160 x 128. The game stacks the layers: room (wall, calendar, window, ticket rail, the
// "next release" hook, hood and stove, floor), then the cooks, then the prep line in front of them,
// then the manager and the pass. Cooks have their feet at the bottom of a 44 x 60 sprite; the line
// hides their legs from y 92. New cooks stand about on the open floor on the left.
//
// Also the page's figures: the iron triangle (quality in the middle) and the team-of-4, 8 and 16 pairs.

import { Canvas, band, hash } from "../kit.mjs";
import { person, SKIN } from "../people.mjs";
import { box, GOLD, GREEN, PAPER, RED, STEEL, BLUE } from "../slotbook.mjs";

const W = 160, H = 128;
const INK = "#140E30";

// Night tiles lit cool from the window, Zurich's blue hour outside, warm light from the stove.
const TILE = ["#1E2A4E", "#2A3A62", "#36507E", "#4A6A9A"];
const SKY = ["#12183E", "#1E2C62", "#2E4A8A", "#4A72B4", "#7CA8DC"];
const SNOW = ["#8AA0D0", "#C4D4F0", "#F0F6FF"];
const ROOF = ["#1A1E44", "#262C58"];
const LIT = "#FFD98A";
const FLOOR = ["#141032", "#1E1844", "#2A2458"];
const LINE = ["#140E30", "#4A4A7A", "#8A8AB8", "#C8C8E4"]; // steel prep line
const COPPER = ["#4E2420", "#9A4A2E", "#D8804A", "#FFC08A"];

// ---------- the room ----------
function room() {
  const c = new Canvas(W, H);
  // Tiled wall, a touch lighter toward the window on the left
  for (let y = 0; y < 92; y++)
    for (let x = 0; x < W; x++) {
      const seam = x % 10 === 0 || y % 8 === 0;
      c.set(x, y, seam ? TILE[0] : band(TILE.slice(1), 0.75 - x / 260 - y / 400, x, y, 0.25));
    }
  // Wall calendar, Monday to Friday: a red strip, then five day cells (the game crosses them off)
  box(c, 6, 5, 40, 21, [INK, PAPER[0], PAPER[2], PAPER[3]]);
  c.rect(7, 6, 38, 5, RED[1]);
  c.rect(7, 6, 38, 1, RED[2]);
  c.rect(24, 3, 4, 3, STEEL[1]);
  for (let i = 0; i < 5; i++) {
    c.rect(8 + i * 7, 13, 6, 10, PAPER[1]);
    c.rect(9 + i * 7, 14, 4, 8, PAPER[2]);
    c.rect(9 + i * 7, 14, 2, 1, PAPER[1]);
  }
  window(c, 6, 31, 34, 30);
  // The ticket rail over the line, and a separate hook for the next release by the pass
  c.rect(52, 7, 72, 2, STEEL[2]);
  c.rect(52, 7, 72, 1, STEEL[3]);
  c.rect(52, 9, 72, 1, INK);
  for (const x of [52, 123]) c.rect(x, 5, 1, 5, STEEL[1]);
  c.rect(128, 36, 26, 2, "#8A78D8");
  c.rect(128, 36, 26, 1, "#B8A8F4");
  c.rect(128, 38, 26, 1, INK);
  for (const x of [128, 153]) c.rect(x, 34, 1, 5, "#5A4A9A");
  // Extraction hood
  for (let y = 24; y < 38; y++) {
    const inset = Math.max(0, 37 - y) >> 1;
    for (let x = 52 + inset; x < 122 - inset; x++) c.set(x, y, band(STEEL.slice(1), 0.85 - (x - 52) / 90, x, y, 0.3));
  }
  c.rect(52, 37, 70, 1, INK);
  for (let x = 60; x < 116; x += 6) c.rect(x, 33, 3, 1, STEEL[0]);
  // The range: copper pans on the burners, blue flame under each
  c.rect(52, 58, 70, 34, "#26204A");
  c.rect(52, 58, 70, 2, LINE[2]);
  c.rect(52, 58, 70, 1, LINE[3]);
  for (const x of [58, 76, 94, 110]) pan(c, x, 57);
  // The pass: heat lamps hang over it
  for (const x of [130, 146]) {
    c.rect(x + 3, 0, 1, 50, STEEL[1]);
    c.rect(x, 50, 8, 3, RED[1]);
    c.rect(x, 50, 8, 1, RED[2]);
    c.rect(x + 1, 53, 6, 1, "#FFB06A");
  }
  // Floor tiles
  for (let y = 92; y < H; y++)
    for (let x = 0; x < W; x++) c.set(x, y, ((x >> 3) + (y >> 3)) % 2 ? FLOOR[1] : band(FLOOR, 0.6 - (y - 92) / 80, x, y, 0.2));
  c.rect(0, 92, W, 1, FLOOR[0]);
  return c.px;
}

/** A window onto Zurich at the blue hour: snowy gables with lit windows, falling snow. */
function window(c, x0, y0, w, h) {
  box(c, x0 - 2, y0 - 2, w + 4, h + 4, [INK, STEEL[0], STEEL[1], STEEL[2]]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) c.set(x0 + x, y0 + y, band(SKY, 0.2 + y / h, x, y, 0.4));
  // Gables, a tower and snow on the roofs
  const tops = [];
  for (let x = 0; x < w; x++) {
    const g = Math.floor(x / 8);
    const peak = 18 + Math.round(4 * hash(g, 7)) - (x === 22 || x === 23 ? 8 : 0) + Math.abs((x % 8) - 4) - 2;
    tops.push(peak);
    for (let y = peak; y < h; y++) c.set(x0 + x, y0 + y, y < peak + 2 ? SNOW[1] : ROOF[(x >> 3) % 2]);
    if (y0 + peak + 4 < y0 + h && hash(x, 3) > 0.8) c.set(x0 + x, y0 + peak + 5, LIT);
    if (hash(x, 9) > 0.86) c.set(x0 + x, y0 + Math.min(h - 2, peak + 8), LIT);
  }
  for (let i = 0; i < 16; i++) c.set(x0 + Math.floor(hash(i, 21) * w), y0 + Math.floor(hash(i, 22) * 16), SNOW[2]);
  c.rect(x0 + Math.floor(w / 2), y0, 1, h, STEEL[1]);
  c.rect(x0 - 3, y0 + h + 2, w + 6, 2, STEEL[2]);
  c.rect(x0 - 3, y0 + h + 2, w + 6, 1, STEEL[3]);
}

function pan(c, x, y) {
  c.rect(x - 1, y - 4, 12, 4, COPPER[1]);
  c.rect(x - 1, y - 4, 12, 1, COPPER[3]);
  c.rect(x - 1, y - 3, 2, 3, COPPER[2]);
  c.rect(x + 11, y - 3, 5, 1, COPPER[0]);
  c.rect(x + 1, y, 8, 1, "#7CC0F0");
  c.set(x + 3, y, "#D6F0FF");
  c.set(x + 6, y, "#D6F0FF");
}

// ---------- the prep line, in front of the cooks ----------
function line() {
  const c = new Canvas(W, H);
  c.rect(50, 92, 74, 3, LINE[3]);
  c.rect(50, 95, 74, 1, LINE[1]);
  for (let y = 96; y < H; y++) for (let x = 50; x < 124; x++) c.set(x, y, band(LINE.slice(0, 3), 0.85 - (x - 50) / 120 - (y - 96) / 80, x, y, 0.3));
  for (let x = 62; x < 124; x += 18) c.rect(x, 98, 1, H - 98, LINE[0]);
  c.rect(49, 92, 1, H - 92, INK);
  // Chopping boards and a bowl on the line
  for (const x of [56, 92]) {
    c.rect(x, 90, 14, 2, "#A85E48");
    c.rect(x, 90, 14, 1, "#E09A62");
  }
  c.rect(78, 88, 8, 4, PAPER[1]);
  c.rect(78, 88, 8, 1, PAPER[3]);
  c.rect(80, 87, 2, 1, GREEN[2]);
  return c.px;
}

// ---------- the pass, in front of the manager ----------
function pass() {
  const c = new Canvas(W, H);
  const X0 = 124;
  c.rect(X0, 84, W - X0, 3, STEEL[3]);
  c.rect(X0, 87, W - X0, 1, STEEL[1]);
  for (let y = 88; y < H; y++) for (let x = X0; x < W; x++) c.set(x, y, band(STEEL.slice(0, 3), 0.8 - (y - 88) / 60, x, y, 0.3));
  c.rect(X0, 84, 1, H - 84, INK);
  for (let x = X0 + 8; x < W; x += 12) c.rect(x, 90, 1, H - 90, STEEL[0]);
  return c.px;
}

// ---------- people ----------
const WHITES = ["#8A88B8", "#D4D2EA", "#FFFDF7"];
const CHECKS = ["#141032", "#2A2458", "#4A4280"];
// Eight cooks: the team of four, then the new cooks. Each has their own neckerchief.
const COOKS = [
  { skin: SKIN.fair, hair: ["#3A2048", "#5E3450", "#8A5460"], style: "short", scarf: RED },
  { skin: SKIN.deep, hair: ["#140E30", "#2A1C44", "#4A3460"], style: "bun", scarf: BLUE },
  { skin: SKIN.tan, hair: ["#241A3E", "#40305C", "#6A5680"], style: "beard", scarf: GREEN, glasses: true },
  { skin: SKIN.fair, hair: ["#A8742A", "#E8B84E", "#FFE592"], style: "pony", scarf: GOLD },
  { skin: SKIN.tan, hair: ["#3A2048", "#5E3450", "#8A5460"], style: "long", scarf: ["#3A2A70", "#6A58B8", "#9A88E0", "#C8BCF4"] },
  { skin: SKIN.fair, hair: ["#6A2E2A", "#A04A30", "#D8784A"], style: "short", scarf: ["#0E4A5A", "#1E8AA0", "#5CCADC", "#B0F0F8"] },
  { skin: SKIN.deep, hair: ["#140E30", "#2A1C44", "#4A3460"], style: "short", scarf: ["#5A1E40", "#A0386A", "#E070A0", "#FFB0D0"] },
  { skin: SKIN.fair, hair: ["#6A6A8A", "#A8A8C4", "#E0E0F0"], style: "bun", scarf: ["#5A2E10", "#B0601E", "#F09A40", "#FFD090"] },
];
const POSES = {
  work: { arms: "type", face: "ok", look: 0 },
  rush: { arms: "type", face: "sweat", look: 0 },
  idle: { arms: "down", face: "flat", look: 1 }, // a new cook, standing about
  show: { arms: "pointL", face: "ok", look: -1 }, // one of the team, showing them round
};

/** A cook in whites with a toque and their neckerchief, feet on the bottom row. 44 x 60. */
function cook(i, pose) {
  const c = new Canvas(44, 60);
  const who = { ...COOKS[i], top: WHITES, legs: CHECKS };
  const { head } = person(c, who, 22, 60, POSES[pose]);
  const [hx, hy] = head;
  // Toque: a band over the hairline, then a puffed top, lit from the top left
  c.rect(hx - 6, hy - 1, 13, 3, WHITES[2]);
  c.rect(hx + 4, hy - 1, 3, 3, WHITES[1]);
  c.rect(hx - 5, hy - 7, 11, 6, WHITES[2]);
  c.rect(hx - 6, hy - 5, 1, 3, WHITES[2]);
  c.rect(hx + 4, hy - 7, 2, 6, WHITES[1]);
  c.rect(hx - 4, hy - 7, 3, 1, "#FFFFFF");
  c.rect(hx - 5, hy + 1, 12, 1, WHITES[0]);
  // Outline the hat
  for (let x = hx - 6; x <= hx + 6; x++) if (!c.get(x, hy - 8)) c.set(x, hy - 8, INK);
  c.set(hx - 6, hy - 7, INK);
  c.set(hx + 6, hy - 7, INK);
  c.set(hx - 7, hy - 5, INK);
  c.set(hx - 7, hy - 4, INK);
  c.set(hx - 7, hy - 3, INK);
  c.set(hx + 7, hy - 5, INK);
  // Neckerchief at the collar
  const s = COOKS[i].scarf;
  const ny = hy + 12;
  c.rect(hx - 2, ny, 5, 2, s[2]);
  c.set(hx - 2, ny, s[3]);
  c.rect(hx, ny + 2, 2, 2, s[1]);
  return c.px;
}

const MANAGER = {
  skin: SKIN.tan,
  hair: ["#241A3E", "#40305C", "#6A5680"],
  style: "short",
  top: ["#1A1E44", "#2A3468", "#4A5A9A"],
  legs: ["#141032", "#1E1844", "#2A2458"],
  glasses: true,
};

/** The manager at the pass: waiting, or saying no to a new date. 44 x 60, feet on the bottom row. */
function manager(mood) {
  const c = new Canvas(44, 60);
  const { head } = person(c, MANAGER, 22, 60, mood === "no" ? { arms: "hips", face: "flat", look: -1 } : { arms: "down", face: "ok", look: -1 });
  const [hx, hy] = head;
  // Shirt collar and tie
  c.rect(hx - 1, hy + 12, 3, 2, PAPER[2]);
  c.rect(hx, hy + 13, 1, 7, RED[1]);
  c.set(hx, hy + 13, RED[2]);
  return c.px;
}

// ---------- props ----------
/** An order ticket on the rail: white paper with a clip and lines of writing. 12 x 16. */
function ticket(tint) {
  const c = new Canvas(12, 16);
  c.rect(4, 0, 4, 2, STEEL[2]);
  c.rect(1, 2, 10, 13, PAPER[2]);
  c.rect(1, 2, 10, 1, PAPER[3]);
  c.rect(10, 3, 1, 12, PAPER[1]);
  c.rect(2, 4, 8, 2, tint);
  for (const [y, w] of [[8, 7], [10, 5], [12, 6]]) c.rect(3, y, w, 1, PAPER[0]);
  for (let x = 1; x < 11; x += 2) c.set(x, 15, PAPER[1]);
  return c.px;
}

/** A plate on the pass, seen from the front. Cracked when the team rushed. 10 x 5. */
function plate(cracked) {
  const c = new Canvas(10, 5);
  c.rect(1, 1, 8, 3, PAPER[2]);
  c.rect(0, 2, 10, 1, PAPER[2]);
  c.rect(1, 1, 5, 1, PAPER[3]);
  c.rect(1, 4, 8, 1, PAPER[1]);
  c.rect(3, 2, 4, 1, cracked ? "#C47A22" : GREEN[1]);
  if (cracked) {
    c.set(6, 1, INK);
    c.set(5, 2, INK);
    c.set(5, 3, INK);
    c.set(4, 4, INK);
  }
  return c.px;
}

/** A red cross over a day on the calendar. 6 x 10. */
function cross() {
  const c = new Canvas(6, 10);
  for (let i = 0; i < 5; i++) {
    c.set(i, 2 + i, RED[2]);
    c.set(i + 1, 2 + i, RED[1]);
    c.set(4 - i, 2 + i, RED[2]);
    c.set(5 - i, 2 + i, RED[1]);
  }
  return c.px;
}

/** Today's day on the calendar: a gold frame. 8 x 12. */
function today() {
  const c = new Canvas(8, 12);
  c.rect(0, 0, 8, 1, GOLD[3]);
  c.rect(0, 11, 8, 1, GOLD[1]);
  c.rect(0, 0, 1, 12, GOLD[3]);
  c.rect(7, 0, 1, 12, GOLD[1]);
  return c.px;
}

// ---------- the page's figures ----------
const TONES = { green: GREEN, amber: GOLD, blue: BLUE, violet: ["#2A2058", "#5A48A8", "#8A78D8", "#C8BCF4"] };

/**
 * The iron triangle: scope, time and cost at the corners, a plate of quality squeezed in the middle. 160 x 140.
 * Drawn for the figure's `layout: triangle`: corners at the same proportions as the fraud triangle, so the
 * corner labels line up, and the middle left clear for the "Quality" label with the plate just below it.
 */
function ironTriangle() {
  const c = new Canvas(160, 140);
  const A = [80, 20], B = [20, 117], C = [140, 117];
  // Rails between the corners, two pixels thick, lit on top
  for (const [p, q] of [[A, B], [B, C], [C, A]]) {
    c.line(p[0], p[1] - 1, q[0], q[1] - 1, STEEL[3]);
    c.line(p[0], p[1], q[0], q[1], STEEL[2]);
    c.line(p[0], p[1] + 1, q[0], q[1] + 1, STEEL[2]);
    c.line(p[0], p[1] + 2, q[0], q[1] + 2, STEEL[0]);
  }
  // Pressure lines from the corners in toward the middle
  const M = [80, 85];
  for (const [p, t] of [[A, "green"], [B, "amber"], [C, "blue"]]) {
    for (let k = 0.3; k < 0.62; k += 0.1) {
      const x = p[0] + (M[0] - p[0]) * k, y = p[1] + (M[1] - p[1]) * k;
      c.rect(x - 1, y - 1, 2, 2, TONES[t][1]);
    }
  }
  // Scope: a stack of order tickets (green)
  node(c, A, TONES.green);
  for (const [dx, dy] of [[-6, -5], [-2, -7], [2, -5]]) {
    c.rect(A[0] + dx, A[1] + dy, 6, 8, PAPER[2]);
    c.rect(A[0] + dx, A[1] + dy, 6, 1, PAPER[3]);
    c.rect(A[0] + dx + 1, A[1] + dy + 3, 4, 1, PAPER[0]);
    c.rect(A[0] + dx + 1, A[1] + dy + 5, 3, 1, PAPER[0]);
  }
  // Time: a wall clock (amber)
  node(c, B, TONES.amber);
  c.ellipse(B[0], B[1], 7, 7, (x, y, u, v) => (u * u + v * v > 0.7 ? GOLD[1] : PAPER[2]));
  c.rect(B[0], B[1] - 4, 1, 5, INK);
  c.rect(B[0], B[1], 4, 1, INK);
  // Cost: a stack of coins (blue node)
  node(c, C, TONES.blue);
  for (let j = 0; j < 4; j++) {
    c.rect(C[0] - 5, C[1] + 3 - j * 3, 10, 3, GOLD[2]);
    c.rect(C[0] - 5, C[1] + 3 - j * 3, 10, 1, GOLD[3]);
    c.rect(C[0] + 4, C[1] + 3 - j * 3, 1, 3, GOLD[1]);
  }
  // Quality: a plate under the middle label, in a violet glow, cracked under the squeeze
  const P = [80, 103];
  c.ellipse(P[0], P[1], 16, 9, (x, y, u, v) => (u * u + v * v > 0.8 ? TONES.violet[0] : u * u + v * v > 0.55 ? TONES.violet[1] : null));
  c.ellipse(P[0], P[1], 12, 6, (x, y, u, v) => (v < -0.3 && u < 0.2 ? PAPER[3] : u * u + v * v > 0.7 ? PAPER[1] : PAPER[2]));
  c.ellipse(P[0], P[1], 6, 3, PAPER[1]);
  // A crack from the rim to the middle
  const [px, py] = [P[0] - 80, P[1] - 70];
  for (const [[x0, y0], [x1, y1]] of [[[88, 65], [85, 67]], [[85, 67], [87, 69]], [[87, 69], [83, 72]], [[85, 67], [80, 68]]]) c.line(x0 + px, y0 + py, x1 + px, y1 + py, INK);
  return c.px;
}

function node(c, [x, y], ramp) {
  c.ellipse(x, y, 13, 13, (xx, yy, u, v) => (u * u + v * v > 0.85 ? ramp[0] : band(ramp.slice(1), 0.75 - (u + v) * 0.35, xx, yy, 0.3)));
}

/**
 * Teams of 4, 8 and 16 cooks in rings, with a line between every pair: 6, 28 and 120. 640 x 208.
 * Drawn at twice the scale of the other figures so the lines stay one fine pixel wide and the
 * 120 pairs read as a web of crossing lines, not a solid blob. The heads are drawn 2x to match.
 */
function teamPairs() {
  const S = 2;
  const c = new Canvas(320 * S, 104 * S);
  const groups = [
    { n: 4, cx: 46, r: 22, tone: TONES.green },
    { n: 8, cx: 140, r: 32, tone: TONES.amber },
    { n: 16, cx: 260, r: 44, tone: TONES.violet },
  ];
  for (const g of groups) {
    const pts = Array.from({ length: g.n }, (_, i) => {
      const a = -Math.PI / 2 + (i / g.n) * Math.PI * 2;
      return [Math.round((g.cx + g.r * Math.cos(a)) * S), Math.round((52 + g.r * Math.sin(a)) * S)];
    });
    for (let i = 0; i < g.n; i++) for (let j = i + 1; j < g.n; j++) c.line(pts[i][0], pts[i][1], pts[j][0], pts[j][1], g.tone[1]);
    for (const [x, y] of pts) miniCook(c, x, y, S);
  }
  return c.px;
}

/** A cook's head in a toque, 7 x 9 at scale 1, centred on (x, y). */
function miniCook(c, x, y, s = 1) {
  const r = (dx, dy, w, h, col) => c.rect(x + dx * s, y + dy * s, w * s, h * s, col);
  r(-3, -4, 7, 9, INK);
  r(-2, -4, 5, 4, WHITES[2]);
  r(1, -4, 2, 4, WHITES[1]);
  r(-2, 0, 5, 4, SKIN.fair[1]);
  r(-2, 0, 1, 4, SKIN.fair[2]);
  r(-1, 2, 1, 1, INK);
  r(1, 2, 1, 1, INK);
}

// ---------- exports ----------
const POSE_NAMES = Object.keys(POSES);
export const SPRITES = {
  room,
  line,
  pass,
  "manager-wait": () => manager("wait"),
  "manager-no": () => manager("no"),
  "ticket-email": () => ticket(GREEN[2]),
  "ticket-google": () => ticket(BLUE[2]),
  plate: () => plate(false),
  "plate-cracked": () => plate(true),
  cross,
  today,
  ...Object.fromEntries(COOKS.flatMap((_, i) => POSE_NAMES.map((p) => [`cook-${i}-${p}`, () => cook(i, p)]))),
};

export const FIGURES = {
  "iron-triangle-kitchen": ironTriangle,
  "team-pairs-kitchen": teamPairs,
};
