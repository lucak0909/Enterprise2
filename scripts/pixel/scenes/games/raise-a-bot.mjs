// Raise a Bot (MNC / Ethics): a keyring gadget in Zurich blues with a grey-green screen, the support
// bot in six moods (two frames side by side), its signal icons, and the page's opening picture.

import { Canvas, band } from "../kit.mjs";
import { person } from "../people.mjs";
import { box, PAPER, WOOD } from "../slotbook.mjs";

const SHELL = ["#14204E", "#1E3A7A", "#3466B0", "#5FB6FF", "#B8E0FF"];
const LCD = "#A8B496", LCD_DIM = "#8E9C80", INK = "#26301E";

// ---------- the bot: 32 x 32, one colour on the screen ----------

/** Draws the bot into `c` at (ox, oy). mood: idle | worried | steady | shaky | glitch | paused. */
function bot(c, ox, oy, mood, f) {
  const tall = mood === "steady" ? 2 : 0;
  const sink = mood === "paused" ? 2 : f && mood !== "steady" ? 1 : 0;
  const top = oy + 8 - tall + sink;
  const px = (x, y) => c.set(ox + x, y, INK);
  const rect = (x, y, w, h) => c.rect(ox + x, y, w, h, INK);
  // Antenna, with its light on in frame 1 (steady keeps it on)
  rect(15, top - 5, 2, 4);
  if (f || mood === "steady") rect(14, top - 7, 4, 2);
  // Head: a box with a one-pixel screen border
  rect(7, top - 1, 18, 1);
  rect(6, top, 1, 12);
  rect(25, top, 1, 12);
  rect(7, top + 12, 18, 1);
  // Eyes and mouth by mood
  const eyeY = top + 4;
  if (mood === "paused") {
    rect(10, eyeY + 1, 4, 1);
    rect(18, eyeY + 1, 4, 1);
  } else if (mood === "worried") {
    rect(10, eyeY - 1, 3, 3);
    rect(19, eyeY - 1, 3, 3);
    px(24, eyeY - 2 + f);
  } else {
    rect(10, eyeY, 3, 3);
    rect(19, eyeY, 3, 3);
  }
  if (mood === "steady") rect(12, top + 9, 8, 1);
  else if (mood === "worried" || mood === "shaky") {
    rect(12, top + 9, 2, 1);
    rect(14, top + 10, 4, 1);
    rect(18, top + 9, 2, 1);
  } else rect(13, top + 9, 6, 1);
  // Body and feet
  const by = top + 14;
  rect(10, by, 12, 7 + tall);
  rect(9, by + 2, 1, 3);
  rect(22, by + 2, 1, 3);
  rect(10, by + 8 + tall, 4, 2);
  rect(18, by + 8 + tall, 4, 2);
  // Paused: two bars above the head
  if (mood === "paused" && !f) {
    rect(26, top - 8, 2, 6);
    rect(29, top - 8, 2, 6);
  }
}

/** Shifts rows sideways (a glitch), or jiggles the whole bot by a pixel (shaky). */
function disturb(c, ox, mood, f) {
  if (mood === "glitch") {
    const rows = f ? [10, 11, 17, 24, 25] : [7, 14, 15, 21];
    for (const y of rows) {
      const row = c.px[y].slice(ox, ox + 32);
      for (let x = 0; x < 32; x++) c.px[y][ox + x] = row[(x + 29) % 32];
    }
    if (!f) c.rect(ox + 12, 18, 3, 1, null);
  }
  if (mood === "shaky" && f) for (let y = 0; y < 32; y++) c.px[y].splice(ox, 32, ...c.px[y].slice(ox + 1, ox + 32), null);
}

const mood = (name) => () => {
  const c = new Canvas(64, 32);
  for (const f of [0, 1]) {
    bot(c, f * 32, 0, name, f);
    disturb(c, f * 32, name, f);
  }
  return c.px;
};

// ---------- icons: 9 x 9, the same ink ----------

const icon = (rows) => () => rows.map((r) => [...r].map((ch) => (ch === "#" ? INK : null)));
const warn = icon(["....#....", "...###...", "...#.#...", "..##.##..", "..##.##..", ".#######.", ".###.###.", "#########", "........."]);
const calendar = icon(["#.#...#.#", "#########", "#.......#", "#########", "#.#.#.#.#", "#########", "#.#.#.###", "#########", "........."]);
const tick = icon([".........", "........#", ".......##", "#.....##.", "##...##..", ".##.##...", "..###....", "...#.....", "........."]);

// ---------- the gadget: 96 x 120 ----------

function shell() {
  const W = 96, H = 120, c = new Canvas(W, H);
  const cx = 48, cy = 64, rx = 44, ry = 54;
  // Egg body: lit top left, shade bottom right, dithered only at the seams
  c.ellipse(cx, cy, rx, ry, (x, y, u, v) => band(SHELL.slice(1), 0.62 - u * 0.3 - v * 0.35, x, y, 0.35));
  // Keyring: a steel ring through a tab on the top, with a real hole
  c.rect(44, 8, 8, 4, SHELL[2]);
  c.rect(44, 8, 8, 1, SHELL[3]);
  c.ellipse(48, 5, 6, 5, (x, y, u, v) => (u * u + v * v < 0.36 ? null : u + v < -0.3 ? "#D4D2EA" : u + v < 0.6 ? "#9A96BC" : "#5E5A86"));
  // Dark outline round the whole shape
  const edge = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!c.get(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => c.get(x + a, y + b) && c.get(x + a, y + b) !== SHELL[0])) edge.push([x, y]);
  for (const [x, y] of edge) c.set(x, y, SHELL[0]);
  // Screen: a recessed bezel and the grey-green glass (the bot is drawn over it in the page)
  box(c, 22, 30, 52, 46, ["#0E1638", "#1E2E66", "#14204E", "#0E1638"]);
  c.rect(25, 33, 46, 40, LCD);
  c.rect(25, 33, 46, 1, LCD_DIM);
  c.rect(25, 33, 1, 40, LCD_DIM);
  // Three button sockets
  for (const x of [28, 48, 68]) c.ellipse(x, 92, 7, 7, SHELL[0]);
  return c.px;
}

/** One gadget button, 12 x 12: a raised blue cap lit from the top left. */
function button() {
  const c = new Canvas(12, 12);
  c.ellipse(5.5, 5.5, 5.6, 5.6, (x, y, u, v) => (u + v < -0.6 ? SHELL[4] : u + v < 0.5 ? SHELL[3] : SHELL[2]));
  return c.px;
}

// ---------- the page's opening picture: 320 x 96 ----------

/** An engineer at a desk with the small support bot on a monitor, a launch calendar on the wall. */
function botLaunch() {
  const W = 320, H = 96, G = 76;
  const c = new Canvas(W, H, "#0B0820");
  for (let y = 0; y < G; y++) for (let x = 0; x < W; x++) c.set(x, y, band(["#120C2E", "#1A1648", "#222064", "#2C2C7A"], 0.2 + y / 120 + Math.max(0, 1 - Math.abs(x - 170) / 140) * 0.4, x, y, 0.3));
  for (let y = G; y < H; y++) for (let x = 0; x < W; x++) c.set(x, y, y < G + 5 ? WOOD[2] : WOOD[1]);
  c.rect(0, G, W, 1, WOOD[3]);
  // The wall calendar: a month grid with tomorrow ringed in red
  const kx = 196, ky = 8;
  box(c, kx, ky, 72, 56, PAPER);
  c.rect(kx, ky, 72, 9, "#3466B0");
  c.rect(kx, ky, 72, 1, "#5FB6FF");
  for (const x of [kx + 14, kx + 56]) c.rect(x, ky - 3, 2, 5, "#5E5A86");
  for (let r = 0; r < 4; r++) for (let d = 0; d < 7; d++) c.rect(kx + 4 + d * 9 + 1, ky + 14 + r * 10, 6, 6, "#D4D2EA");
  for (let d = 0; d < 3; d++) c.rect(kx + 5 + d * 9, ky + 35, 4, 1, "#6A6496");
  const lx = kx + 4 + 4 * 9, ly = ky + 14 + 2 * 10;
  c.rect(lx - 1, ly - 2, 10, 1, "#FF5A4A");
  c.rect(lx - 1, ly + 7, 10, 1, "#FF5A4A");
  c.rect(lx - 2, ly - 1, 1, 8, "#FF5A4A");
  c.rect(lx + 9, ly - 1, 1, 8, "#FF5A4A");
  c.rect(lx + 1, ly, 6, 6, "#FFB09A");
  // Desk and monitor with the bot on a grey-green screen
  c.rect(60, G - 4, 170, 4, WOOD[2]);
  c.rect(60, G - 4, 170, 1, WOOD[3]);
  box(c, 120, 26, 50, 40, ["#0E1638", "#1E2E66", "#14204E", "#5A5090"]);
  c.rect(124, 30, 42, 32, LCD);
  const shot = new Canvas(32, 32);
  bot(shot, 0, 0, "worried", 0);
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) if (shot.px[y][x]) c.set(129 + x, 30 + y, INK);
  c.rect(142, 66, 6, 6, "#1E2E66");
  c.rect(134, 71, 22, 2, "#1E2E66");
  // A warning bubble from the bot, with no words in it
  box(c, 172, 22, 14, 12, PAPER);
  for (const [x, y] of warn().flatMap((r, j) => r.map((v, i) => (v ? [i, j] : null))).filter(Boolean)) c.set(175 + x, 24 + y, "#A02838");
  c.rect(170, 31, 2, 2, PAPER[2]);
  // The engineer, seated, looking at the bot
  const me = { skin: ["#9A5A44", "#D08E62", "#F0B888"], hair: ["#241A3E", "#40305C", "#6A5680"], style: "short", top: ["#1E3A7A", "#3466B0", "#5FB6FF"], legs: ["#22285A", "#36407E", "#5A68A8"] };
  person(c, me, 96, G - 2, { seated: true, arms: "type", face: "flat", look: 1 });
  return c.px;
}

export const SPRITES = {
  shell,
  button,
  idle: mood("idle"),
  worried: mood("worried"),
  steady: mood("steady"),
  shaky: mood("shaky"),
  glitch: mood("glitch"),
  paused: mood("paused"),
  warn,
  calendar,
  tick,
};
export const FIGURES = { "bot-launch-calendar": botLaunch };
