// Café Rush (Founder / Commercialisation): Gráinne's café in Limerick in the evening sun. You ask
// across the counter; her answers print from the till and go on one of two spikes. Also the page's
// opening picture: a founder with a notebook at the counter.
//
// The stage is 160 x 128. Rows 0-58 on the left are plain wall, because the speech bubble sits
// there. The game stacks the layers: room, Gráinne (feet at y 96, behind the counter), counter,
// spikes and receipts, then the queue standing on the floor on the left.

import { Canvas, band, hash } from "../kit.mjs";
import { person, SKIN } from "../people.mjs";
import { box, GOLD, GREEN, PAPER, RED, STEEL, WOOD } from "../slotbook.mjs";

const W = 160, H = 128;
const INK = "#140E30";

// Warm plaster lit by a low sun, a sunset sky through the window, a dark wood counter.
const WALL = ["#3A2448", "#54304E", "#704052", "#8E5656", "#B07460"];
const SUNLIT = ["#B07460", "#D29068", "#EEB076"];
const SKY = ["#5A3A86", "#B0608E", "#F2A07A", "#FFD08A", "#FFF0B0"];
const ROOFS = ["#2A1C44", "#3A2650"];
const COUNTER = ["#2A1430", "#4A2236", "#6A3440", "#A85E48", "#E09A62"];
const FLOOR = ["#2A1A3A", "#3A2448", "#4A2E52"];

// ---------- the room: wall, window, back counter, coffee machine, floor ----------
function room() {
  const c = new Canvas(W, H);
  for (let y = 0; y < 96; y++) for (let x = 0; x < W; x++) c.set(x, y, band(WALL, 0.15 + y / 110 + x / 900, x, y, 0.25));
  // The evening sun through the window falls across the wall in a slanting patch
  for (let y = 20; y < 82; y++)
    for (let x = 60; x < 112; x++) {
      const k = x - 60 + (y - 20) * 0.7;
      if (k > 6 && k < 50) c.set(x, y, band(SUNLIT, (k - 6) / 44, x, y, 0.4));
    }
  // Window: sky, the low sun, Limerick rooftops, a frame and a sill
  box(c, 112, 14, 44, 46, [INK, COUNTER[1], COUNTER[3], COUNTER[4]]);
  for (let y = 15; y < 59; y++) for (let x = 113; x < 155; x++) c.set(x, y, band(SKY, 1 - (y - 15) / 44 + 0.05, x, y, 0.5));
  c.ellipse(128, 46, 6, 6, (x, y, u, v) => (u * u + v * v < 0.45 ? "#FFF6D0" : "#FFE592"));
  for (let x = 113; x < 155; x++) {
    const roof = 50 - Math.round(4 * hash(Math.floor(x / 7), 3)) - (x % 7 === 3 ? 1 : 0);
    for (let y = roof; y < 59; y++) c.set(x, y, y === roof ? ROOFS[1] : ROOFS[0]);
    if (hash(x, 8) > 0.85) c.set(x, roof + 4, "#FFDC6E");
  }
  c.rect(133, 15, 2, 44, COUNTER[3]);
  c.rect(113, 36, 42, 2, COUNTER[3]);
  c.rect(110, 60, 48, 3, COUNTER[4]);
  c.rect(110, 62, 48, 1, COUNTER[1]);
  // A chalk menu board on the left wall (no words: words are the page's job)
  box(c, 8, 62, 30, 18, [INK, "#1E2A30", "#26343A", "#3A4A50"]);
  for (const [y, w] of [[66, 20], [70, 16], [74, 22]]) c.rect(12, y, w, 1, "#9A96BC");
  // Back counter with cups and the coffee machine
  c.rect(0, 82, W, 3, COUNTER[4]);
  c.rect(0, 85, W, 11, COUNTER[2]);
  c.rect(0, 85, W, 1, COUNTER[1]);
  machine(c, 56, 58);
  for (const x of [92, 98]) cup(c, x, 82);
  // Floor: boards, darker toward the back
  for (let y = 96; y < H; y++) for (let x = 0; x < W; x++) c.set(x, y, band(FLOOR, (y - 96) / 40, x, y, 0.3));
  for (let y = 100; y < H; y += 7) c.rect(0, y, W, 1, FLOOR[0]);
  return c.px;
}

/** An espresso machine side on to the light: a cup warmer on top, a gauge in the corner, two
 * portafilters with handles out to the right, a drip tray and a steam wand. 30 x 24 at (x, y). */
function machine(c, x, y) {
  box(c, x, y + 3, 30, 21, STEEL);
  // Cup warmer rail with two cups on it
  c.rect(x - 1, y + 1, 32, 2, STEEL[1]);
  c.rect(x - 1, y + 1, 32, 1, STEEL[3]);
  cup(c, x + 4, y + 1);
  cup(c, x + 10, y + 1);
  // A dark band across the top with the gauge at its right end
  c.rect(x + 1, y + 5, 28, 5, "#342C66");
  c.rect(x + 1, y + 5, 28, 1, "#5A5090");
  c.ellipse(x + 25, y + 7, 2, 2, (xx, yy, u, v) => (u * u + v * v < 0.35 ? "#FFFDF7" : INK));
  c.set(x + 26, y + 6, RED[2]);
  // Group heads with portafilters, handles pointing right
  for (const gx of [x + 4, x + 15]) {
    c.rect(gx, y + 12, 6, 2, STEEL[1]);
    c.rect(gx + 1, y + 14, 4, 2, INK);
    c.rect(gx + 5, y + 14, 5, 2, WOOD[1]);
    c.rect(gx + 5, y + 14, 5, 1, WOOD[3]);
  }
  // Drip tray
  c.rect(x + 2, y + 21, 26, 2, INK);
  for (let i = x + 3; i < x + 27; i += 2) c.set(i, y + 21, STEEL[1]);
  // Steam wand on the left, with a wisp of steam
  c.rect(x - 2, y + 9, 2, 1, STEEL[1]);
  c.rect(x - 2, y + 10, 1, 8, STEEL[2]);
  for (const [dx, dy] of [[0, 0], [-1, -2], [0, -4]]) c.set(x - 2 + dx, y + 18 + 2 + dy, "#D4D2EA");
}

function cup(c, x, y) {
  c.rect(x, y - 4, 4, 4, PAPER[2]);
  c.rect(x, y - 4, 4, 1, "#FFFFFF");
  c.rect(x + 3, y - 3, 1, 3, PAPER[1]);
  c.set(x + 4, y - 3, PAPER[1]);
}

// ---------- the front counter and the till, drawn over Gráinne ----------
function counter() {
  const c = new Canvas(W, H);
  const X0 = 52;
  c.rect(X0, 90, W - X0, 4, COUNTER[4]);
  c.rect(X0, 90, W - X0, 1, "#FFC890");
  for (let y = 94; y < H; y++) for (let x = X0; x < W; x++) c.set(x, y, band(COUNTER.slice(0, 4), 0.9 - (y - 94) / 40, x, y, 0.3));
  for (let x = X0 + 12; x < W; x += 18) c.rect(x, 96, 1, H - 96, COUNTER[1]);
  c.rect(X0, 94, 1, H - 94, COUNTER[3]);
  c.rect(X0 - 1, 90, 1, H - 90, INK);
  // The till: a body, a little screen, keys and the receipt slot on top
  box(c, 128, 78, 24, 12, [INK, "#1E1844", "#342C66", "#5A5090"]);
  c.rect(131, 80, 10, 4, "#3DF5A0");
  c.rect(131, 80, 10, 1, "#B0FFD8");
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) c.rect(143 + i * 3, 80 + j * 3, 2, 2, "#9A96BC");
  c.rect(132, 76, 14, 2, INK);
  c.rect(133, 76, 12, 1, "#5E5A86");
  return c.px;
}

// ---------- Gráinne: busy, friendly, a few moods ----------
const GRAINNE = {
  skin: SKIN.fair,
  hair: ["#4A1E2A", "#7A3238", "#B0524A"],
  style: "bun",
  top: ["#2A4A6A", "#3E6E98", "#78A8D0"],
  legs: ["#241C48", "#3A2E66", "#5E4E90"],
};
const MOODS = {
  busy: { arms: "type", face: "ok", look: -1 }, // working the machine while you ask
  nice: { arms: "type", face: "happy", look: 1 }, // a polite smile, still working
  real: { arms: "hips", face: "flat", look: 1 }, // stops to tell you what actually happened
  deal: { arms: "point", face: "happy", look: 1 }, // commits: "Friday, before the lunch rush"
};

/** Gráinne and her apron, feet at (x, feet); seated cuts her at the waist, 11 above the feet. */
function drawGrainne(c, x, feet, mood, seated = false, look = MOODS[mood].look) {
  person(c, GRAINNE, x, seated ? feet - 11 : feet, { ...MOODS[mood], seated, look });
  c.rect(x - 4, feet - 18, 9, 7, PAPER[2]);
  c.rect(x - 4, feet - 18, 1, 7, "#FFFFFF");
  c.rect(x + 4, feet - 17, 1, 6, PAPER[1]);
  c.rect(x - 3, feet - 21, 1, 3, PAPER[1]);
  c.rect(x + 3, feet - 21, 1, 3, PAPER[1]);
  c.rect(x - 2, feet - 14, 5, 2, PAPER[1]);
}

/** Gráinne, 44 x 60, feet on the bottom row (the counter hides her legs). */
function grainne(mood) {
  const c = new Canvas(44, 60);
  drawGrainne(c, 22, 60, mood);
  return c.px;
}

// ---------- the queue ----------
const LEGS = [["#22285A", "#36407E", "#5A68A8"], ["#241C48", "#3A2E66", "#5E4E90"], ["#2A2444", "#463E66", "#6A6090"]];
const CUSTOMERS = [
  { skin: SKIN.tan, hair: ["#241A3E", "#40305C", "#6A5680"], style: "short", top: ["#8A2838", "#E05048", "#FF9A80"], legs: LEGS[0] },
  { skin: SKIN.fair, hair: ["#A8742A", "#E8B84E", "#FFE592"], style: "long", top: ["#4A3A90", "#7E68D0", "#B8A8F4"], legs: LEGS[1] },
  { skin: SKIN.deep, hair: ["#140E30", "#2A1C44", "#4A3460"], style: "short", top: ["#1E6A8A", "#38A8C4", "#90E0EC"], legs: LEGS[2] },
  { skin: SKIN.fair, hair: ["#6A6A8A", "#A8A8C4", "#E0E0F0"], style: "bun", top: ["#2E7A4A", "#58B85A", "#A8E48A"], legs: LEGS[0] },
  { skin: SKIN.tan, hair: ["#3A2048", "#5E3450", "#8A5460"], style: "pony", top: ["#B8662A", "#F6C46A", "#FFE9AE"], legs: LEGS[1] },
  { skin: SKIN.deep, hair: ["#241A3E", "#40305C", "#6A5680"], style: "beard", top: ["#6A2450", "#B0407A", "#E880AA"], legs: LEGS[2], glasses: true },
];
const FACES = ["flat", "ok", "sweat", "ok", "flat", "ok"];

/** One customer, 44 x 60, feet on the bottom row, looking toward the counter. */
function customer(i) {
  const c = new Canvas(44, 60);
  person(c, CUSTOMERS[i], 22, 60, { arms: i === 2 ? "phone" : "down", face: FACES[i], look: 1 });
  return c.px;
}

// ---------- spikes and receipts ----------
/** A receipt spike: weighted base in the spike's colour, a steel needle. 12 x 24. */
function spike(ramp) {
  const c = new Canvas(12, 24);
  c.rect(5, 1, 2, 19, STEEL[2]);
  c.rect(5, 1, 1, 19, STEEL[3]);
  c.set(5, 0, STEEL[3]);
  box(c, 1, 20, 10, 3, ramp);
  return c.px;
}

/** A small receipt on a spike, seen from the front, with a torn bottom edge. 10 x 7. */
function receipt() {
  const c = new Canvas(10, 7);
  c.rect(0, 0, 10, 6, PAPER[2]);
  c.rect(0, 0, 10, 1, "#FFFFFF");
  c.rect(2, 2, 6, 1, PAPER[1]);
  c.rect(2, 4, 4, 1, PAPER[1]);
  for (let x = 0; x < 10; x += 2) c.set(x, 6, PAPER[2]);
  c.rect(9, 1, 1, 5, PAPER[1]);
  return c.px;
}

// ---------- the page's opening picture: a founder with a notebook at the counter ----------
function founderNotebook() {
  const c = new Canvas(160, 96);
  const r = room();
  // The room, raised so the counter sits lower in the frame
  for (let y = 0; y < 96; y++) for (let x = 0; x < 160; x++) c.set(x, y, r[y + 16]?.[x] ?? r[H - 1][x]);
  drawGrainne(c, 104, 87, "nice", true, -1);
  // Front counter across the frame
  c.rect(0, 74, 160, 4, COUNTER[4]);
  c.rect(0, 74, 160, 1, "#FFC890");
  for (let y = 78; y < 96; y++) for (let x = 0; x < 160; x++) c.set(x, y, band(COUNTER.slice(0, 4), 0.9 - (y - 78) / 30, x, y, 0.3));
  // The founder on the customer's side, back to us a little: a hoodie in the city's orange
  const founder = { skin: SKIN.tan, hair: ["#241A3E", "#40305C", "#6A5680"], style: "short", top: ["#A0402A", "#FF8A5C", "#FFC09A"], legs: LEGS[0] };
  person(c, founder, 52, 96, { arms: "hold", face: "ok", look: 1 });
  // The open notebook on the counter, with notes, and a pen
  box(c, 62, 68, 22, 7, PAPER);
  c.rect(72, 68, 1, 7, PAPER[1]);
  for (const y of [70, 72]) { c.rect(64, y, 6, 1, "#3D79C4"); c.rect(75, y, 6, 1, "#3D79C4"); }
  c.rect(64, 74, 4, 1, GREEN[1]);
  c.line(80, 66, 86, 61, GOLD[2]);
  // A cup she has just put down for the founder
  cup(c, 92, 74);
  return c.px;
}

export const SPRITES = {
  room,
  counter,
  receipt,
  "spike-evidence": () => spike(GREEN),
  "spike-nice": () => spike(["#4E1230", "#A0407A", "#E880AA", "#FFC0DA"]),
  ...Object.fromEntries(Object.keys(MOODS).map((m) => [`grainne-${m}`, () => grainne(m)])),
  ...Object.fromEntries(CUSTOMERS.map((_, i) => [`customer-${i + 1}`, () => customer(i)])),
};

export const FIGURES = { "cafe-founder-notebook": founderNotebook };
