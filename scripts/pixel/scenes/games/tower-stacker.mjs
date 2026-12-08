// Tower Stacker (Founder / Contracts): a startup built as a tower of clauses on a San Francisco
// hillside at dusk. A crane lowers each floor; a strong clause is a solid, braced floor and a weak
// one a hollow floor on thin props. Also the page's opening picture: three founders, one sheet.
//
// The stage is 160 x 160. The terrace is at y = 148 and the tower stands on it from x = 52 to 108,
// so the game can place each 56 x 16 floor at (52, 148 - 16 * (n + 1)).

import { Canvas, band, hash, noise } from "../kit.mjs";
import { person, SKIN } from "../people.mjs";
import { box, GOLD, PAPER, STEEL, WOOD } from "../slotbook.mjs";

const W = 160, H = 160, TERRACE = 148;
const FW = 56, FH = 16;
const INK = "#140E30";

// Dusk over the bay: violet overhead, the SF accent's orange at the horizon.
const SKY = ["#1A1040", "#2E1A5C", "#4E2A72", "#7A3A7A", "#B4507A", "#E8706A", "#FF9A6A", "#FFC27A"];
const WATER = ["#1A1448", "#2A2462", "#40387E", "#6A4E8E"];
const HILLS = ["#1C1238", "#2A1A4A", "#3A2458"];
const GRASS = ["#14203A", "#1E3446", "#2E4A50", "#4A6A58"];
const EARTH = ["#2A1430", "#4A2438", "#6A3A44"];

// ---------- the scene ----------
function backdrop() {
  const c = new Canvas(W, H);
  // Sky, flat bands with dither only at the seams
  for (let y = 0; y < 96; y++) for (let x = 0; x < W; x++) c.set(x, y, band(SKY, y / 96, x, y, 0.5));
  // The sun just down behind the far shore
  c.ellipse(40, 92, 10, 6, (x, y, u, v) => (v < 0.2 ? (u * u + v * v < 0.5 ? "#FFF0B0" : "#FFD88A") : null));
  // Far shore: two rolling hills with a few lit windows
  for (let x = 0; x < W; x++) {
    const top = 84 + Math.round(5 * Math.sin(x / 19) + 3 * Math.sin(x / 7 + 1) + 4 * noise(x / 12, 0, 3));
    for (let y = top; y < 96; y++) c.set(x, y, y < top + 2 ? HILLS[2] : y < top + 6 ? HILLS[1] : HILLS[0]);
    if (hash(x, 9) > 0.86) c.set(x, 92 + Math.floor(hash(x, 4) * 3), hash(x, 5) > 0.5 ? "#FFDC6E" : "#FF9A6A");
  }
  // The bay, with the low sun's glitter on it
  for (let y = 96; y < H; y++)
    for (let x = 0; x < W; x++) {
      let col = band(WATER, 1 - Math.min(1, (y - 96) / 32), x, y, 0.4);
      const glint = Math.abs(x - 40) < 14 - (y - 96) / 4 && noise(x / 3, y * 1.3, 7) > 0.62;
      if (glint && (y & 1) === 0) col = y < 108 ? "#FFC27A" : "#E8706A";
      c.set(x, y, col);
    }
  // The hillside: rises to the left, a flat terrace for the tower, and falls to the bay on the right
  const ridge = (x) => (x < 124 ? TERRACE - 4 - Math.max(0, (48 - x) * 0.6) : TERRACE - 4 + (x - 124) * 0.55);
  for (let x = 0; x < W; x++) {
    const top = Math.round(ridge(x) - 6 * noise(x / 9, 2, 11) * (x < 50 ? 1 : 0.2));
    for (let y = top; y < H; y++) {
      const d = y - top;
      c.set(x, y, d < 1 ? GRASS[3] : d < 3 ? band(GRASS.slice(1, 4).reverse(), d / 3, x, y) : band(GRASS, 1 - Math.min(1, d / 18), x, y, 0.3));
    }
  }
  // The terrace: packed earth with a lit lip
  c.rect(0, TERRACE, 124, H - TERRACE, EARTH[1]);
  c.rect(0, TERRACE, 124, 1, EARTH[2]);
  for (let x = 0; x < 124; x += 7) c.set(x + (hash(x, 1) * 4) | 0, TERRACE + 4 + ((hash(x, 2) * 6) | 0), EARTH[0]);
  // Foundation footing where the tower stands
  c.rect(50, TERRACE, 60, 3, STEEL[1]);
  c.rect(50, TERRACE, 60, 1, STEEL[2]);
  // A couple of cypresses on the slope, for scale
  for (const [tx, ty] of [[8, 128], [20, 132]]) {
    for (let j = 0; j < 16; j++) {
      const w = Math.max(1, Math.round(3 * Math.sin((j / 16) * Math.PI)));
      c.rect(tx - w, ty - 16 + j, w * 2 + 1, 1, GRASS[1]);
      c.set(tx - w, ty - 16 + j, GRASS[2]);
    }
  }
  crane(c);
  return c.px;
}

/** A tower crane: lattice mast on the right, jib over the tower, counterweight behind. */
function crane(c) {
  const Y = "#F2B42E", YS = "#C47A22", YD = "#6A2E2A";
  const MX = 128, TOP = 6;
  // Mast: two rails with a zigzag lattice
  for (let y = TOP; y < TERRACE; y++) {
    c.set(MX, y, Y);
    c.set(MX + 5, y, YS);
    const k = (y - TOP) % 10;
    c.set(MX + 1 + Math.min(3, Math.floor(k < 5 ? k * 0.8 : (9 - k) * 0.8)), y, k < 5 ? Y : YS);
  }
  c.rect(MX - 2, TERRACE - 2, 10, 2, YD);
  // Cab
  box(c, MX - 1, TOP - 1, 8, 6, [YD, YS, Y, "#FFDC6E"]);
  c.rect(MX + 1, TOP + 1, 3, 2, "#7CC0F0");
  // Jib: two chords and a lattice, out to the left over the tower
  for (let x = 22; x < 156; x++) {
    c.set(x, 8, x < MX ? Y : YS);
    c.set(x, 11, YS);
    if ((x - 22) % 6 < 3) c.set(x, 9 + (((x - 22) % 6) > 1 ? 1 : 0), YS);
  }
  c.rect(20, 8, 2, 4, YD);
  // Counterweight
  box(c, 142, 12, 12, 5, STEEL);
  // Tie bars from the cab top
  c.line(MX + 3, TOP - 3, 26, 8, YD);
  c.line(MX + 3, TOP - 3, 150, 8, YD);
  c.rect(MX + 2, TOP - 5, 3, 3, Y);
  // Trolley over the tower's centre
  c.rect(76, 12, 8, 2, STEEL[1]);
  c.rect(76, 12, 8, 1, STEEL[2]);
}

/** The hook block, hung under the trolley by the game. 10 x 8. */
function hook() {
  const c = new Canvas(10, 8);
  box(c, 1, 1, 8, 3, GOLD);
  c.rect(4, 4, 2, 2, STEEL[1]);
  c.rect(3, 6, 1, 2, STEEL[2]);
  c.rect(6, 6, 1, 1, STEEL[2]);
  c.rect(4, 7, 2, 1, STEEL[1]);
  return c.px;
}

// ---------- floors: 56 x 16 ----------
// Each clause has its own material, so the tower reads as five different floors.
const MATS = {
  split: { wall: ["#2A1A3E", "#5A3A5A", "#8E5E6A", "#C4887A"], glow: "#FFDC6E" },
  vesting: { wall: ["#1E2A5E", "#2E4A8A", "#4C78B8", "#8CB8E8"], glow: "#D6F0FF" },
  tiebreak: { wall: ["#3A1A4A", "#6A2E6A", "#A0508E", "#D88AB8"], glow: "#FFDC6E" },
  ip: { wall: ["#0E3A3A", "#1A5E52", "#2E8A6E", "#6AC496"], glow: "#B0FFD8" },
  leaver: { wall: ["#4A1A24", "#7A2E34", "#B04A44", "#E8806A"], glow: "#FFC27A" },
};

/** The slab on top of a floor: thick and lit when solid, a thin dashed plank when hollow. */
function slab(c, solid, mat) {
  if (solid) {
    c.rect(0, 0, FW, 3, STEEL[1]);
    c.rect(0, 0, FW, 1, STEEL[3]);
    c.rect(0, 1, FW, 1, STEEL[2]);
    c.rect(0, 2, FW, 1, INK);
  } else {
    for (let x = 0; x < FW; x++) if (x % 9 !== 8) c.set(x, 0, x % 9 < 2 ? mat.wall[3] : WOOD[2]);
    for (let x = 0; x < FW; x++) if (x % 9 !== 8) c.set(x, 1, WOOD[1]);
  }
}

/** Windows on a lit wall; `kind` gives each clause its own pattern. */
function windows(c, kind, mat) {
  const win = (x, y, w, h) => {
    c.rect(x - 1, y - 1, w + 2, h + 2, mat.wall[0]);
    c.rect(x, y, w, h, mat.glow);
    c.rect(x, y, w, 1, "#FFFDF7");
    c.rect(x + w - 1, y + 1, 1, h - 1, mixGlow(mat));
  };
  if (kind === "vesting") for (let i = 0; i < 4; i++) win(9 + i * 11, 6, 5, 6); // four years
  if (kind === "tiebreak") { win(9, 6, 8, 6); win(39, 6, 8, 6); c.rect(26, 4, 4, 11, mat.wall[0]); c.rect(26, 4, 1, 11, mat.wall[3]); } // two sides and a decider
  if (kind === "ip") for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) win(8 + i * 7, 5 + j * 5, 3, 2); // a lit server room
  if (kind === "leaver") { win(9, 6, 6, 6); win(23, 6, 6, 6); c.rect(40, 5, 8, 10, WOOD[0]); c.rect(41, 6, 6, 9, WOOD[2]); c.rect(41, 6, 1, 9, WOOD[3]); c.set(45, 10, GOLD[3]); } // a door out
  if (kind === "split") { c.rect(24, 6, 8, 9, WOOD[0]); c.rect(25, 7, 6, 8, WOOD[2]); c.rect(25, 7, 1, 8, WOOD[3]); }
}
const mixGlow = (mat) => mat.wall[2];

/** Corner columns and an X brace in each end bay. */
function braces(c, both = true) {
  const col = (x) => { c.rect(x, 3, 3, FH - 3, STEEL[1]); c.rect(x, 3, 1, FH - 3, STEEL[3]); c.rect(x + 2, 3, 1, FH - 3, STEEL[0]); };
  col(0);
  col(FW - 3);
  if (!both) return;
  for (const x0 of [3, FW - 7]) {
    c.line(x0, 3, x0 + 3, FH - 1, STEEL[2]);
    c.line(x0 + 3, 3, x0, FH - 1, STEEL[1]);
  }
}

function floor(kind, strength) {
  const c = new Canvas(FW, FH);
  const mat = MATS[kind];
  if (strength === "hollow") {
    // Thin props and nothing between them: you can see the sky through it
    slab(c, false, mat);
    for (const x of [2, 20, 35, 53]) {
      c.rect(x, 2, 1, FH - 2, WOOD[2]);
      c.set(x, 2, WOOD[3]);
      c.rect(x - 1, FH - 1, 3, 1, WOOD[1]);
    }
    // A loose sheet leaning where a wall should be
    c.line(24, FH - 1, 30, 4, mat.wall[1]);
    c.line(25, FH - 1, 31, 4, mat.wall[2]);
    return c.px;
  }
  // A lit wall, light from the top left
  for (let y = 3; y < FH; y++) for (let x = 0; x < FW; x++) c.set(x, y, band(mat.wall, 0.85 - (y - 3) / 18 - x / 400, x, y, 0.3));
  c.rect(0, FH - 1, FW, 1, mat.wall[0]);
  windows(c, kind, mat);
  slab(c, true, mat);
  braces(c, strength === "solid" || strength === "ground");
  if (strength === "part") {
    // Braced on one side only: the left bay is open on thin props
    c.rect(0, 3, 9, FH - 3, null);
    for (let y = 3; y < FH; y++) for (let x = 0; x < 9; x++) c.px[y][x] = null;
    c.rect(1, 3, 1, FH - 3, WOOD[2]);
    c.rect(7, 3, 1, FH - 3, WOOD[2]);
  }
  return c.px;
}

/** Cracks across a floor, and its slab sagging in the middle. Drawn over the floor. */
function crack() {
  const c = new Canvas(FW, FH);
  const C = "#0B0820", L = "#FF5A4A";
  // The slab sags: a dark V across its middle
  for (let x = 14; x < 42; x++) {
    const d = Math.round(2 - Math.abs(x - 28) / 7);
    if (d > 0) c.rect(x, 0, 1, d + 1, C);
  }
  const zig = (pts) => { for (let i = 1; i < pts.length; i++) c.line(...pts[i - 1], ...pts[i], C); };
  zig([[28, 2], [26, 5], [29, 8], [25, 11], [27, 15]]);
  zig([[26, 5], [21, 7], [18, 6]]);
  zig([[29, 8], [34, 10], [37, 9]]);
  zig([[10, 3], [12, 7], [9, 10]]);
  zig([[46, 3], [44, 6], [47, 9], [45, 13]]);
  // Glints of the warning colour along the main crack
  for (const [x, y] of [[27, 4], [28, 9], [26, 12]]) c.set(x, y, L);
  return c.px;
}

/** The roof the founders stand on. 60 x 4. */
function roof() {
  const c = new Canvas(60, 4);
  c.rect(0, 0, 60, 4, STEEL[1]);
  c.rect(0, 0, 60, 1, STEEL[3]);
  c.rect(0, 3, 60, 1, INK);
  for (let x = 4; x < 56; x += 8) c.set(x, 1, STEEL[2]);
  return c.px;
}

// ---------- the founders ----------
const LEGS = ["#22285A", "#36407E", "#5A68A8"];
const FOUNDERS = {
  // The Builder: hoodie in the city's sunset orange
  builder: { skin: SKIN.tan, hair: ["#241A3E", "#40305C", "#6A5680"], style: "short", top: ["#A0402A", "#FF8A5C", "#FFC09A"], legs: LEGS, glasses: true },
  // The Connector: a blazer, for the meetings
  connector: { skin: SKIN.deep, hair: ["#140E30", "#2A1C44", "#4A3460"], style: "bun", top: ["#1E3A6E", "#3D79C4", "#7CC0F0"], legs: ["#241C48", "#3A2E66", "#5E4E90"] },
  // The Part-Timer: still a student, in a college jumper
  parttimer: { skin: SKIN.fair, hair: ["#A8742A", "#E8B84E", "#FFE592"], style: "long", top: ["#2E7A4A", "#58B85A", "#A8E48A"], legs: LEGS },
};
const POSES = {
  calm: { arms: "down", face: "ok" },
  worried: { arms: "hips", face: "sweat" },
  shock: { arms: "hips", face: "shock" },
  cheer: { arms: "up", face: "happy" },
  sad: { arms: "down", face: "sad" },
};

/** The three founders side by side, 56 x 40, feet on the bottom row. */
function founders(mood) {
  const c = new Canvas(FW, 40);
  const { arms, face } = POSES[mood];
  person(c, FOUNDERS.builder, 11, 40, { arms, face, look: 1 });
  person(c, FOUNDERS.connector, 28, 40, { arms: mood === "worried" ? "phone" : arms, face, look: 0 });
  person(c, FOUNDERS.parttimer, 45, 40, { arms, face, look: -1 });
  return c.px;
}

// ---------- the page's opening picture: three founders signing one sheet ----------
function foundersSigning() {
  const c = new Canvas(160, 96);
  // A small room at dusk: a wall, a window onto the bay, a desk
  const WALL = ["#1A1040", "#24164E", "#30205C", "#3E2A6A"];
  for (let y = 0; y < 80; y++) for (let x = 0; x < 160; x++) c.set(x, y, band(WALL, 0.2 + y / 110, x, y, 0.2));
  // Window: the sky, the far shore and the bay
  box(c, 14, 10, 40, 30, ["#0B0820", "#2A1A3E", "#5A3A5A", "#8E5E6A"]);
  for (let y = 11; y < 39; y++)
    for (let x = 15; x < 53; x++) c.set(x, y, y < 28 ? band(SKY.slice(2), (y - 11) / 17, x, y, 0.5) : y < 31 ? HILLS[1] : band(WATER, 1 - (y - 31) / 8, x, y));
  c.rect(33, 11, 1, 28, "#5A3A5A");
  c.rect(15, 24, 38, 1, "#5A3A5A");
  // A framed sheet on the wall: the idea, before anything was signed
  box(c, 120, 14, 18, 14, WOOD);
  c.rect(122, 16, 14, 10, PAPER[1]);
  c.line(124, 24, 128, 19, "#3D79C4");
  c.line(128, 19, 131, 22, "#3D79C4");
  c.line(131, 22, 134, 17, "#3D79C4");
  // The floor
  c.rect(0, 80, 160, 16, "#1E1844");
  c.rect(0, 80, 160, 1, "#342C66");
  // The three founders behind the desk, all leaning in; the one in the middle signs
  person(c, FOUNDERS.builder, 52, 88, { arms: "type", face: "ok", look: 1 });
  person(c, FOUNDERS.connector, 80, 88, { arms: "type", face: "flat", look: 0 });
  person(c, FOUNDERS.parttimer, 108, 88, { arms: "type", face: "ok", look: -1 });
  // Desk
  box(c, 26, 74, 108, 5, WOOD);
  c.rect(26, 79, 108, 12, WOOD[1]);
  c.rect(26, 79, 108, 1, WOOD[0]);
  c.rect(30, 80, 3, 16, WOOD[0]);
  c.rect(127, 80, 3, 16, WOOD[0]);
  // One sheet of paper: lines of text, and a signature going on
  box(c, 64, 68, 32, 9, PAPER);
  for (const y of [70, 72]) c.rect(67, y, 26, 1, "#B8B2D8");
  c.rect(67, 75, 22, 1, "#4E4A7A");
  c.line(68, 74, 71, 72, "#1E3A6E");
  c.line(71, 72, 73, 74, "#1E3A6E");
  c.line(73, 74, 76, 73, "#1E3A6E");
  // The pen in the signer's hand, and one waiting by each of the others
  c.line(77, 73, 81, 67, GOLD[2]);
  c.set(77, 74, INK);
  c.line(42, 76, 50, 74, GOLD[1]);
  c.line(110, 74, 118, 76, GOLD[1]);
  return c.px;
}

export const SPRITES = {
  backdrop,
  hook,
  crack,
  roof,
  "floor-split": () => floor("split", "ground"),
  ...Object.fromEntries(
    ["vesting", "tiebreak", "ip", "leaver"].flatMap((k) => ["solid", "hollow", "part"].map((s) => [`floor-${k}-${s}`, () => floor(k, s)])),
  ),
  ...Object.fromEntries(Object.keys(POSES).map((m) => [`founders-${m}`, () => founders(m)])),
};

export const FIGURES = { "founders-signing": foundersSigning };
