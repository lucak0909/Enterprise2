// Harbour Tower Defence: Harbour Light (the charity) as a harbour on the lake at dusk, with the Jet d'Eau
// in the distance. Eight plots stand on a pier that runs out to open water on the right; each control
// is a building on its plot. Boats come in from the right, pass the plots and either stop at the first
// building that catches them or slip past into the harbour on the left.
//
// The stage is 160 x 96. Each building is 16 x 32 and stands on the deck (its bottom row on stage row
// 65), in three states: unbuilt (a dashed blueprint of itself on stakes), built (dark) and lit (gold).
// Boats are 28 x 22, bow to the left, and sit in the water in front of the pier. Light from the top left.
// Text is HTML on top: nothing here is lettered.

import { Canvas, band, fbm, hash, mixHex } from "../kit.mjs";
import { GOLD, PAPER, RED, STEEL, WOOD, DARK } from "../slotbook.mjs";

export const STAGE_W = 160;
export const STAGE_H = 96;
export const HORIZON = 42;
export const DECK = 66; // top row of the pier deck: buildings stand on the row above
export const BUILDING = { w: 16, h: 32 };
export const BOAT = { w: 28, h: 22 };

const SKY = ["#120C2E", "#1C1248", "#2E1A5E", "#4E2670", "#7A3878", "#B0507A", "#D8786E"];
const WATER = ["#0B0820", "#120E36", "#1A1650", "#262268", "#363080"];
const SHORE = ["#1A1238", "#251A4C", "#33265E"];
const STONE = ["#1A1638", "#46406A", "#6E6894", "#9C96C0"];
const PLASTER = ["#1E1A3E", "#4A4670", "#7672A0", "#A6A2CC"];
const ROOF = ["#1A0E26", "#3A1E36", "#5A2E44", "#7E4656"];
const VIOLET = ["#2A1458", "#6A3EB0", "#C08BFF", "#E9DDFF"];
const GLASS = ["#0E0A26", "#1E1844", "#2C2558"];
const BLUEPRINT = "#8A78D8";
const BLUEPRINT_DIM = "#4A3E86";
const HULL_BLUE = ["#121A44", "#1E3A6E", "#3D79C4", "#7CC0F0"];
const HULL_GREEN = ["#0E2A30", "#1A5048", "#2E7A5E", "#5EAA7E"];
const HULL_RED = ["#2E0E26", "#6A1E30", "#A0343A", "#D0605A"];

// ---------- helpers ----------
/** A block lit from the top left: light top and left edge, shade on the right, dark base row. */
function block(c, x, y, w, h, [d, s, m, l]) {
  c.rect(x, y, w, h, m);
  c.rect(x, y, w, 1, l);
  c.rect(x, y, 1, h, l);
  c.rect(x + w - 1, y + 1, 1, h - 1, s);
  c.rect(x, y + h - 1, w, 1, d);
}

/** A window, lit (warm) or dark. */
function win(c, x, y, w, h, lit) {
  if (lit) {
    c.rect(x, y, w, h, GOLD[2]);
    c.rect(x, y, w, 1, GOLD[3]);
    if (w > 1 && h > 1) c.set(x, y, "#FFF6D0");
    c.rect(x, y + h - 1, w, 1, GOLD[1]);
  } else {
    c.rect(x, y, w, h, GLASS[1]);
    c.set(x, y, GLASS[2]);
    c.rect(x, y + h - 1, w, 1, GLASS[0]);
  }
}

/** A soft warm glow around a light: mixes gold into the pixels already there (and into empty ones). */
function glow(c, cx, cy, r, strength = 0.45) {
  for (let y = Math.floor(cy - r); y <= cy + r; y++)
    for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      const d = Math.hypot(x - cx, y - cy) / r;
      if (d > 1) continue;
      const t = strength * (1 - d) ** 1.5;
      if (t < 0.08) continue;
      const under = c.get(x, y);
      c.set(x, y, under ? mixHex(under, GOLD[3], t) : t > 0.2 ? mixHex("#3A2A60", GOLD[2], t) : null);
    }
}

/** A pitched roof over [x, x+w), rising `rise` rows above y. */
function pitched(c, x, y, w, rise, [d, s, m, l]) {
  for (let j = 0; j < rise; j++) {
    const inset = Math.round(((rise - j) / rise) * (w / 2 - 1));
    const y0 = y - rise + j;
    c.rect(x + inset, y0, w - inset * 2, 1, m);
    c.set(x + inset, y0, l);
    c.set(x + w - 1 - inset, y0, s);
  }
  c.rect(x - 1, y, w + 2, 1, d);
}

function blit(dst, src, ox, oy) {
  for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) dst.set(ox + x, oy + y, src.px[y][x]);
}

const B = BUILDING.h - 1; // the bottom row of a building canvas

// ---------- the eight buildings (draw(c, lit)) ----------

/** Two-person approval: an iron gate between stone posts, with two keyholes in its lock plate. */
function gate(c, lit) {
  block(c, 0, 9, 4, 23, STONE);
  block(c, 12, 9, 4, 23, STONE);
  c.rect(0, 8, 4, 1, STONE[3]);
  c.rect(12, 8, 4, 1, STONE[3]);
  // lamps on the post caps
  for (const x of [1, 13]) {
    c.rect(x, 5, 2, 3, lit ? GOLD[2] : GLASS[1]);
    c.set(x, 5, lit ? "#FFF6D0" : GLASS[2]);
    c.rect(x, 4, 2, 1, STEEL[0]);
  }
  // the gate: a top rail, bars and a lock plate
  c.rect(4, 12, 8, 1, STEEL[1]);
  c.rect(4, 11, 8, 1, STEEL[2]);
  for (let x = 4; x < 12; x += 2) c.rect(x, 13, 1, 18, STEEL[2]);
  for (let x = 5; x < 12; x += 2) c.rect(x, 13, 1, 18, STEEL[0]);
  c.rect(4, 29, 8, 1, STEEL[1]);
  block(c, 4, 18, 8, 6, STEEL);
  for (const x of [5, 9]) {
    const k = lit ? GOLD[3] : "#1C1440";
    c.set(x + 0.5, 20, k);
    c.set(x + 1, 20, k);
    c.set(x + 1, 21, k);
    c.set(x, 20, k);
  }
  if (lit) {
    glow(c, 2, 6, 5, 0.4);
    glow(c, 14, 6, 5, 0.4);
    glow(c, 8, 21, 6, 0.35);
  }
}

/** Card statement check: a clerk's kiosk with a striped awning and a counter window. */
function kiosk(c, lit) {
  block(c, 2, 13, 12, 19, PLASTER);
  // striped awning
  for (let x = 1; x < 15; x++) {
    const col = Math.floor((x - 1) / 2) % 2 ? PAPER[1] : VIOLET[1];
    c.rect(x, 10, 1, 3, col);
  }
  c.rect(1, 10, 14, 1, VIOLET[3]);
  for (let x = 1; x < 15; x += 2) c.set(x, 13, VIOLET[0]);
  c.rect(1, 9, 14, 1, PLASTER[0]);
  // the counter window, with the clerk's head and shoulders in it
  win(c, 4, 15, 8, 6, lit);
  const sil = lit ? "#4E2A3E" : "#120C2E";
  c.rect(7, 16, 2, 2, sil);
  c.rect(6, 18, 4, 3, sil);
  c.rect(3, 21, 10, 1, WOOD[3]);
  c.rect(3, 22, 10, 1, WOOD[1]);
  // a door panel below
  c.rect(5, 24, 6, 7, PLASTER[1]);
  c.rect(5, 24, 6, 1, PLASTER[0]);
  if (lit) glow(c, 8, 18, 8, 0.35);
}

/** Conflicts register: a harbour office with a big open ledger over its door. */
function office(c, lit) {
  block(c, 1, 14, 14, 18, PLASTER);
  pitched(c, 1, 14, 14, 6, ROOF);
  c.rect(7, 4, 2, 4, STONE[2]); // chimney
  c.set(7, 4, STONE[3]);
  // the ledger: two pages, a spine and lines of entries
  const page = lit ? ["#C8A24A", "#FFE9A8", "#FFF6D0"] : [PAPER[0], PAPER[1], PAPER[2]];
  c.rect(3, 16, 10, 6, page[1]);
  c.rect(3, 16, 10, 1, page[2]);
  c.rect(7, 16, 2, 6, page[0]);
  c.rect(2, 21, 12, 1, ROOF[1]);
  for (const y of [18, 20]) {
    c.rect(4, y, 2, 1, page[0]);
    c.rect(10, y, 2, 1, page[0]);
  }
  // windows and the door
  win(c, 2, 24, 3, 4, lit);
  win(c, 11, 24, 3, 4, lit);
  c.rect(6, 24, 4, 7, WOOD[1]);
  c.rect(6, 24, 4, 1, WOOD[2]);
  c.set(9, 27, GOLD[2]);
  if (lit) glow(c, 8, 19, 8, 0.4);
}

/** Gifts log: a customs table under a parasol, with a wrapped gift and the open log book. */
function customs(c, lit) {
  // parasol on a pole
  c.rect(7, 10, 1, 22, STEEL[1]);
  for (let j = 0; j < 4; j++) {
    const w = 4 + j * 3;
    c.rect(8 - Math.ceil(w / 2), 6 + j, w, 1, j % 2 ? VIOLET[1] : VIOLET[2]);
  }
  c.rect(1, 10, 14, 1, VIOLET[0]);
  c.set(7, 5, VIOLET[3]);
  // hanging lantern
  c.rect(11, 11, 1, 1, STEEL[0]);
  c.rect(10, 12, 3, 3, lit ? GOLD[2] : GLASS[1]);
  c.set(10, 12, lit ? "#FFF6D0" : GLASS[2]);
  // table
  c.rect(1, 23, 14, 1, WOOD[3]);
  c.rect(1, 24, 14, 2, WOOD[2]);
  c.rect(1, 26, 14, 1, WOOD[0]);
  c.rect(2, 27, 1, 5, WOOD[1]);
  c.rect(13, 27, 1, 5, WOOD[1]);
  // the gift: a red box with a gold ribbon
  block(c, 2, 18, 5, 5, RED);
  c.rect(4, 18, 1, 5, GOLD[2]);
  c.rect(2, 20, 5, 1, GOLD[2]);
  c.set(3, 17, GOLD[3]);
  c.set(5, 17, GOLD[3]);
  // the log book, open
  c.rect(9, 21, 5, 2, PAPER[2]);
  c.rect(11, 21, 1, 2, PAPER[0]);
  c.rect(9, 21, 5, 1, PAPER[3]);
  if (lit) glow(c, 11, 13, 7, 0.45);
}

/** Reporting channel: a signal bell hung in a wooden frame. */
function bell(c, lit) {
  block(c, 2, 8, 2, 24, WOOD);
  block(c, 12, 8, 2, 24, WOOD);
  c.rect(1, 7, 14, 2, WOOD[2]);
  c.rect(1, 7, 14, 1, WOOD[3]);
  c.rect(1, 9, 14, 1, WOOD[0]);
  c.rect(4, 28, 8, 1, WOOD[1]); // a brace low down
  // the bell
  const R = lit ? ["#6A2E2A", "#E0A030", "#FFD860", "#FFF6D0"] : ["#3A1E26", "#7A5A2A", "#A88440", "#C8A860"];
  c.rect(7, 10, 2, 1, R[1]);
  const rows = [[6, 4], [5, 6], [5, 6], [5, 6], [4, 8], [4, 8], [3, 10]];
  rows.forEach(([x, w], j) => {
    const y = 11 + j;
    c.rect(x, y, w, 1, R[2]);
    c.set(x, y, R[3]);
    c.set(x + w - 1, y, R[1]);
  });
  c.rect(3, 18, 10, 1, R[0]);
  c.rect(7, 19, 2, 1, R[1]); // clapper
  c.rect(8, 20, 1, 8, PAPER[1]); // rope
  if (lit) {
    // ring lines either side
    for (const [x, y] of [[1, 12], [0, 14], [1, 16], [14, 12], [15, 14], [14, 16]]) c.set(x, y, GOLD[3]);
    glow(c, 8, 14, 8, 0.4);
  }
}

/** Bank-detail check: a steel scanner arch; when lit, a beam fills the opening. */
function scanner(c, lit) {
  block(c, 1, 12, 3, 20, STEEL);
  block(c, 12, 12, 3, 20, STEEL);
  // the rounded head of the arch
  c.rect(2, 9, 12, 3, STEEL[2]);
  c.rect(3, 8, 10, 1, STEEL[3]);
  c.rect(2, 9, 1, 1, STEEL[3]);
  c.rect(4, 11, 8, 1, STEEL[1]);
  // emitters down the inner faces
  for (let y = 14; y < 30; y += 3) {
    c.set(3, y, lit ? GOLD[3] : "#2E2A52");
    c.set(12, y, lit ? GOLD[3] : "#2E2A52");
  }
  // status lamp
  c.rect(7, 9, 2, 1, lit ? "#3DF5A0" : "#1F7050");
  if (lit) {
    for (let y = 12; y < 31; y++)
      for (let x = 4; x < 12; x++) if ((x + y) % 2 === 0 || y % 3 === 0) c.set(x, y, y % 3 === 0 ? GOLD[3] : mixHex("#3A2A60", GOLD[2], 0.55));
    glow(c, 8, 20, 9, 0.25);
  }
}

/** Donor data access: a squat stone vault with a round door and its locking wheel. */
function vault(c, lit) {
  block(c, 0, 14, 16, 18, STONE);
  c.rect(0, 13, 16, 1, STONE[3]);
  c.rect(0, 12, 16, 1, STONE[1]);
  for (const [x, y] of [[2, 16], [13, 16], [2, 29], [13, 29]]) c.set(x, y, STONE[0]);
  // the door
  const rim = lit ? GOLD : STEEL;
  c.ellipse(8, 23, 6, 6, (x, y, u, v) => (u + v < -0.6 ? rim[3] : u + v > 0.7 ? rim[1] : rim[2]));
  c.ellipse(8, 23, 4, 4, lit ? GOLD[1] : STEEL[1]);
  // the wheel: a hub and four spokes
  const w = lit ? "#FFF6D0" : STEEL[3];
  c.rect(8, 20, 1, 7, w);
  c.rect(5, 23, 7, 1, w);
  c.rect(7, 22, 3, 3, lit ? GOLD[2] : STEEL[2]);
  c.set(8, 23, w);
  if (lit) glow(c, 8, 23, 9, 0.3);
}

/** External audit: a striped lighthouse at the end of the pier. Lit only after the year ends. */
function lighthouse(c, lit) {
  for (let y = 9; y <= B; y++) {
    const t = (y - 9) / (B - 9);
    const half = Math.round(3 + t * 2);
    const stripe = Math.floor((y - 9) / 4) % 2 === 0;
    const R = stripe ? RED : PAPER;
    for (let x = -half; x < half; x++) {
      const col = x === -half ? R[3] : x >= half - 2 ? R[1] : R[2];
      c.set(8 + x, y, col);
    }
  }
  c.rect(5, B, 6, 1, STONE[1]);
  // gallery and lantern room
  c.rect(3, 8, 10, 1, STEEL[2]);
  c.rect(3, 9, 10, 1, STEEL[0]);
  c.rect(5, 3, 6, 5, lit ? GOLD[2] : GLASS[1]);
  if (lit) {
    c.rect(6, 4, 3, 3, "#FFF6D0");
  } else c.set(5, 3, GLASS[2]);
  c.rect(5, 3, 1, 5, STEEL[1]);
  c.rect(10, 3, 1, 5, STEEL[1]);
  c.rect(4, 2, 8, 1, RED[1]);
  c.rect(5, 1, 6, 1, RED[2]);
  c.rect(7, 0, 2, 1, RED[0]);
  win(c, 7, 15, 2, 2, lit);
  win(c, 7, 23, 2, 2, lit);
  if (lit) {
    // beams out across the water, both ways
    for (let x = 0; x < 5; x++) {
      c.set(x, 5, mixHex("#3A2A60", GOLD[3], 0.3 + x * 0.12));
      c.set(15 - x, 5, mixHex("#3A2A60", GOLD[3], 0.3 + x * 0.12));
    }
    glow(c, 8, 5, 8, 0.45);
  }
}

/** The buildings, by the control each one stands for. */
const BUILDINGS = {
  "two-person-approval": gate,
  "card-statement-check": kiosk,
  "conflicts-register": office,
  "gifts-log": customs,
  "reporting-channel": bell,
  "bank-detail-check": scanner,
  "donor-data-access": vault,
  "external-audit": lighthouse,
};

function building(id, state) {
  const c = new Canvas(BUILDING.w, BUILDING.h);
  if (state === "unbuilt") {
    // the building's own outline as a dashed blueprint, with corner stakes on the plot
    const ghost = new Canvas(BUILDING.w, BUILDING.h);
    BUILDINGS[id](ghost, false);
    for (let y = 0; y < BUILDING.h; y++)
      for (let x = 0; x < BUILDING.w; x++) {
        if (!ghost.get(x, y)) continue;
        const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => !ghost.get(x + dx, y + dy));
        if (edge) c.set(x, y, (x + y) % 2 === 0 ? BLUEPRINT : BLUEPRINT_DIM);
      }
    for (const x of [0, 15]) {
      c.rect(x, B - 3, 1, 4, WOOD[3]);
      c.set(x, B - 3, WOOD[3]);
    }
    c.rect(1, B - 2, 14, 1, PAPER[1]); // a string between the stakes
    return c.px;
  }
  BUILDINGS[id](c, state === "lit");
  return c.px;
}

// ---------- the five boats (bow to the left) ----------

/** A hull from bow (left) to stern, `deep` rows high, its sheer rising at the bow. */
function hull(c, x0, x1, top, deep, [d, s, m, l], stripe) {
  for (let x = x0; x <= x1; x++) {
    const fromBow = x - x0;
    const rise = fromBow < 4 ? 4 - fromBow : 0;
    const cut = fromBow < deep ? deep - fromBow : 0; // the raked stem
    const y0 = top - Math.floor(rise / 2);
    const y1 = top + deep - 1;
    for (let y = y0; y <= y1; y++) {
      if (y > y1 - cut + Math.floor(rise / 2) && fromBow < deep) continue;
      c.set(x, y, y === y0 ? l : y >= y1 ? d : m);
    }
    if (stripe) c.set(x, top + 1, stripe);
  }
  c.rect(x1, top, 1, deep, s);
}

function cabin(c, x, y, w, h, R, windows) {
  block(c, x, y, w, h, R);
  for (let i = 0; i < windows; i++) win(c, x + 2 + i * 3, y + 2, 2, 2, false);
}

const boats = {
  /** A small white motor launch with a blue stripe and a low cabin. */
  launch(c) {
    cabin(c, 9, 10, 11, 5, PLASTER, 3);
    c.rect(8, 9, 13, 1, PLASTER[3]);
    hull(c, 2, 25, 15, 5, PAPER, HULL_BLUE[2]);
    c.rect(24, 12, 1, 3, STEEL[1]); // outboard
  },
  /** A sailing dinghy, sail up. */
  sailboat(c) {
    c.rect(12, 1, 1, 15, WOOD[1]);
    for (let y = 2; y < 15; y++) {
      const w = Math.round((y - 1) * 0.75);
      c.rect(13, y, w, 1, y % 4 === 0 ? PAPER[1] : PAPER[2]);
      c.set(13, y, PAPER[3]);
    }
    for (let y = 5; y < 15; y++) {
      const w = Math.round((y - 4) * 0.6);
      c.rect(12 - w, y, w, 1, PAPER[1]);
    }
    c.rect(6, 15, 18, 1, WOOD[1]); // boom
    hull(c, 4, 23, 16, 4, HULL_BLUE, PAPER[2]);
  },
  /** A red fishing boat with its wheelhouse aft and a short mast forward. */
  fishing(c) {
    c.rect(9, 4, 1, 12, STEEL[1]);
    c.rect(9, 4, 6, 1, STEEL[1]);
    c.line(10, 5, 14, 12, STEEL[0]);
    cabin(c, 16, 7, 8, 8, PLASTER, 2);
    pitched(c, 16, 7, 8, 2, ROOF);
    hull(c, 1, 26, 14, 6, HULL_RED, PAPER[2]);
  },
  /** A wooden rowing boat with an outboard motor: open, with a thwart and an oar shipped over the side. */
  rowing(c) {
    hull(c, 4, 23, 14, 5, WOOD, null);
    c.rect(7, 14, 15, 1, WOOD[0]); // the open inside, below the gunwale
    c.rect(7, 13, 15, 1, WOOD[3]);
    c.rect(12, 13, 2, 2, WOOD[1]); // the thwart
    c.line(16, 10, 9, 17, PAPER[1]); // the oar
    c.set(16, 10, PAPER[2]);
    c.rect(23, 9, 3, 4, STEEL[1]); // the outboard
    c.rect(23, 9, 3, 1, STEEL[3]);
    c.rect(24, 13, 1, 6, STEEL[0]);
  },
  /** A green cabin cruiser with a long cabin and a rail. */
  cruiser(c) {
    cabin(c, 6, 9, 16, 6, PLASTER, 5);
    c.rect(8, 7, 9, 2, PLASTER[2]);
    c.rect(8, 7, 9, 1, PLASTER[3]);
    win(c, 9, 8, 7, 1, false);
    c.rect(4, 13, 2, 1, STEEL[2]);
    c.rect(22, 12, 4, 1, STEEL[2]);
    hull(c, 1, 26, 15, 5, HULL_GREEN, PAPER[2]);
  },
};

function boat(name) {
  const c = new Canvas(BOAT.w, BOAT.h);
  boats[name](c);
  // the waterline: a darker band and a short bow wave
  for (let x = 0; x < BOAT.w; x++) if (c.get(x, 20)) c.set(x, 21, WATER[1]);
  return c;
}

// ---------- the backdrop ----------
const JET_X = 120;

function sky(c, w, horizon, seed = 0) {
  for (let y = 0; y < horizon; y++) for (let x = 0; x < w; x++) c.set(x, y, band(SKY, 0.05 + (y / horizon) * 0.95, x, y, 0.35));
  for (let i = 0; i < w / 6; i++) {
    const x = Math.floor(hash(i, 1, seed) * w), y = Math.floor(hash(i, 2, seed) * horizon * 0.4);
    c.set(x, y, hash(i, 3, seed) > 0.7 ? "#E9DDFF" : "#8A78D8");
  }
}

function shore(c, w, horizon, seed = 0) {
  // low hills on the far shore, the city's lights along the water
  for (let x = 0; x < w; x++) {
    const h = Math.round(3 + fbm(x * 0.05, 0.5, seed + 3) * 7 + (x > w * 0.6 ? fbm(x * 0.12, 1, seed + 5) * 5 : 0));
    for (let y = horizon - h; y < horizon; y++) c.set(x, y, band(SHORE, 1 - (y - (horizon - h)) / Math.max(h, 1), x, y, 0.3));
    c.set(x, horizon - h, SHORE[2]);
    if (hash(x, 9, seed) > 0.8) c.set(x, horizon - 1, hash(x, 10, seed) > 0.5 ? GOLD[3] : "#FFB86A");
  }
}

function jet(c, x0, horizon, top) {
  // the column: a bright core and see-through sides, then a plume blown to the right
  for (let y = top + 4; y < horizon - 1; y++) {
    c.set(x0, y, "#EEF2FF");
    c.set(x0 - 1, y, mixHex(c.get(x0 - 1, y) ?? SKY[3], "#C8D2F4", 0.5));
    c.set(x0 + 1, y, mixHex(c.get(x0 + 1, y) ?? SKY[3], "#A8B4E4", 0.45));
  }
  for (let y = top; y < top + 9; y++)
    for (let x = x0 - 2; x < x0 + 9; x++) {
      const u = (x - x0) / 9, v = (y - top) / 9;
      const d = Math.hypot(u * 1.2 - 0.25, v - 0.45 + u * 0.3);
      const n = fbm(x * 0.4, y * 0.4, 7);
      if (d < 0.45 + n * 0.25) c.set(x, y, mixHex(c.get(x, y) ?? SKY[2], "#D6DEFA", d < 0.25 ? 0.75 : 0.4));
    }
  c.set(x0, horizon - 1, "#EEF2FF");
}

function water(c, w, y0, y1, seed = 0) {
  for (let y = y0; y < y1; y++)
    for (let x = 0; x < w; x++) {
      const v = 1 - (y - y0) / (y1 - y0);
      c.set(x, y, band(WATER, 0.1 + v * 0.85, x, y, 0.3));
    }
  // dusk ripples: short warm and violet streaks, fewer and shorter further down
  for (let i = 0; i < w * 0.6; i++) {
    const y = y0 + 1 + Math.floor(hash(i, 4, seed) ** 1.6 * (y1 - y0 - 2));
    const x = Math.floor(hash(i, 5, seed) * w);
    const len = 2 + Math.floor(hash(i, 6, seed) * 4);
    const col = y - y0 < 8 ? (hash(i, 7, seed) > 0.5 ? "#B0507A" : "#7A3878") : "#4E3C90";
    c.rect(x, y, len, 1, col);
  }
}

function backdrop() {
  const c = new Canvas(STAGE_W, STAGE_H);
  sky(c, STAGE_W, HORIZON);
  shore(c, STAGE_W, HORIZON);
  jet(c, JET_X, HORIZON - 3, 10);
  water(c, STAGE_W, HORIZON, STAGE_H);
  // the jet's reflection, broken by ripples
  for (let y = HORIZON; y < HORIZON + 12; y += 2) c.set(JET_X + (y % 4 ? 0 : 1), y, "#8A96D0");
  // the stone quay on the left: the harbour
  for (let y = 58; y < STAGE_H; y++)
    for (let x = 0; x < 15 - Math.max(0, Math.floor((y - 80) / 4)); x++) {
      const course = (y - 58) % 4 === 0 || ((x + (Math.floor((y - 58) / 4) % 2) * 3) % 6 === 0);
      c.set(x, y, course ? STONE[0] : x === 0 || y === 58 ? STONE[3] : band(STONE.slice(1), 0.75 - (y - 58) / 60, x, y, 0.3));
    }
  c.rect(0, 57, 15, 1, STONE[3]);
  // a bollard and a lamp on the quay
  c.rect(4, 54, 3, 3, STONE[1]);
  c.rect(4, 54, 3, 1, STONE[2]);
  c.rect(11, 46, 1, 11, STEEL[0]);
  c.rect(10, 44, 3, 2, GOLD[2]);
  c.set(10, 44, "#FFF6D0");
  glow(c, 11, 45, 5, 0.35);
  // the pier: deck on posts, from the quay out to open water
  for (let x = 14; x < STAGE_W; x++) {
    c.set(x, DECK, WOOD[3]);
    c.set(x, DECK + 1, (x - 14) % 5 === 0 ? WOOD[1] : WOOD[2]);
    c.set(x, DECK + 2, WOOD[1]);
    c.set(x, DECK + 3, WOOD[0]);
  }
  for (let x = 18; x < STAGE_W; x += 9) {
    c.rect(x, DECK + 4, 2, 5, WOOD[0]);
    c.set(x, DECK + 4, WOOD[1]);
    c.rect(x, DECK + 10, 2, 1, "#2A1E48"); // its reflection, broken
  }
  return c.px;
}

// ---------- the page's opening picture: 320 x 96 ----------

/** A small harbour at dusk: a stone breakwater, moored boats and a harbour house with one lit window. */
function harbourOneLight() {
  const W = 320, H = 96, HZ = 46;
  const c = new Canvas(W, H);
  sky(c, W, HZ, 11);
  shore(c, W, HZ, 11);
  jet(c, 252, HZ - 4, 14);
  water(c, W, HZ, H, 11);
  // the quay along the bottom left, rising to the breakwater
  const QY = 70;
  for (let y = QY; y < H; y++)
    for (let x = 0; x < 150; x++) {
      if (x > 120 + (y - QY) * 1.2) continue;
      const course = (y - QY) % 4 === 0 || ((x + (Math.floor((y - QY) / 4) % 2) * 4) % 8 === 0);
      c.set(x, y, course ? STONE[0] : y === QY ? STONE[3] : band(STONE.slice(1), 0.8 - (y - QY) / 40 - x / 600, x, y, 0.3));
    }
  c.rect(0, QY - 1, 121, 1, STONE[3]);
  // a breakwater arm out into the lake, with a small light at its end
  for (let x = 150; x < 214; x++) {
    const top = 62 - Math.floor((x - 150) / 16);
    c.rect(x, top, 1, 3, x % 6 === 0 ? STONE[0] : STONE[2]);
    c.set(x, top, STONE[3]);
    c.rect(x, top + 3, 1, 2, STONE[0]);
  }
  c.rect(212, 50, 3, 9, PAPER[2]);
  c.rect(212, 50, 1, 9, PAPER[3]);
  c.rect(214, 50, 1, 9, PAPER[1]);
  c.rect(212, 48, 3, 2, GLASS[1]);
  // the harbour house: dark, with one lit window
  const hx = 34, hw = 40, hy = 42;
  block(c, hx, hy, hw, QY - 1 - hy, PLASTER);
  pitched(c, hx, hy, hw, 12, ROOF);
  c.rect(hx + 28, hy - 16, 4, 8, STONE[2]);
  c.rect(hx + 28, hy - 16, 4, 1, STONE[3]);
  for (const [x, y, lit] of [[hx + 5, hy + 5, false], [hx + 17, hy + 5, true], [hx + 29, hy + 5, false], [hx + 5, hy + 16, false], [hx + 29, hy + 16, false]])
    win(c, x, y, 6, 6, lit);
  c.rect(hx + 16, hy + 15, 8, 11, WOOD[1]);
  c.rect(hx + 16, hy + 15, 8, 1, WOOD[2]);
  glow(c, hx + 20, hy + 8, 14, 0.35);
  // moored boats, dark, along the breakwater
  for (const [name, x, y] of [["fishing", 128, 58], ["sailboat", 160, 48], ["cruiser", 236, 64], ["rowing", 186, 66]]) {
    const b = boat(name);
    for (let j = 0; j < b.h; j++) for (let i = 0; i < b.w; i++) {
      const p = b.px[j][i];
      if (p) c.set(x + i, y + j, mixHex(p, "#120C2E", 0.45));
    }
  }
  // bollards along the quay
  for (const x of [10, 90, 110]) {
    c.rect(x, QY - 4, 3, 3, STONE[1]);
    c.rect(x, QY - 4, 3, 1, STONE[2]);
  }
  return c.px;
}

// ---------- the fraud triangle: 96 x 84 ----------

/** Three corners joined into a triangle: a weight pressing down (pressure), an open padlock (opportunity), a thought bubble (rationalisation). */
function fraudTriangle() {
  const W = 96, H = 84;
  const c = new Canvas(W, H);
  const A = [48, 12], L = [12, 70], R = [84, 70];
  // the triangle's sides, two pixels thick, and its middle
  const inside = (x, y) => {
    const s = (p, q) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]);
    return s(A, L) <= 0 && s(L, R) <= 0 && s(R, A) <= 0;
  };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (inside(x, y)) c.set(x, y, band(DARK, 0.25 + (1 - y / H) * 0.35, x, y, 0.3));
  for (const [p, q] of [[A, L], [L, R], [R, A]]) {
    c.line(p[0], p[1], q[0], q[1], "#5A5090");
    c.line(p[0] + 1, p[1] + 1, q[0] + 1, q[1] + 1, DARK[0]);
  }
  // the centre, where all three meet: fraud, in the key's grey
  const GREY = ["#3A3666", "#5E5A86", "#8A84B4", "#C4C0E0"];
  c.ellipse(48, 52, 6, 6, (x, y, u, v) => (Math.hypot(u, v) > 0.8 ? GREY[0] : u + v < -0.5 ? GREY[3] : u + v > 0.6 ? GREY[1] : GREY[2]));
  // three corner plates in the key's colours
  const plate = (cx, cy, ramp) => {
    c.ellipse(cx, cy, 12, 12, (x, y, u, v) => (Math.hypot(u, v) > 0.86 ? ramp[0] : u + v < -0.6 ? ramp[3] : u + v > 0.8 ? ramp[1] : ramp[2]));
  };
  const AMBER = ["#6A3E1A", "#C48A3A", "#F6C46A", "#FFE6A8"];
  const BLUE = ["#1E2A5E", "#3D6AB0", "#5C92D8", "#A8CCF4"];
  const VIO = ["#2A1E58", "#5A4CA8", "#8A78D8", "#C8BCF4"];
  plate(A[0], A[1], AMBER);
  plate(L[0], L[1], BLUE);
  plate(R[0], R[1], VIO);
  // pressure: an iron weight with a ring handle, pressing down
  for (let j = 0; j < 8; j++) {
    const half = 4 + Math.floor(j / 2);
    c.rect(48 - half, 10 + j, half * 2, 1, j === 0 ? "#6A4A2A" : "#3A2014");
    c.set(48 - half, 10 + j, "#6A4A2A");
  }
  c.rect(45, 5, 6, 2, "#3A2014");
  c.rect(45, 7, 2, 3, "#3A2014");
  c.rect(49, 7, 2, 3, "#3A2014");
  c.rect(46, 12, 4, 3, AMBER[2]);
  // opportunity: an open padlock
  c.rect(7, 70, 10, 8, "#1C1440");
  c.rect(8, 71, 8, 1, BLUE[3]);
  c.set(12, 73, BLUE[3]);
  c.rect(12, 74, 1, 2, BLUE[3]);
  c.rect(8, 64, 2, 6, "#1C1440");
  c.rect(8, 63, 7, 1, "#1C1440");
  c.rect(14, 63, 2, 3, "#1C1440");
  // rationalisation: a thought bubble
  c.ellipse(85, 68, 7, 5, "#FFFDF7");
  c.ellipse(85, 68, 7, 5, (x, y, u, v) => (Math.hypot(u, v) > 0.8 ? VIO[0] : u + v < -0.5 ? "#FFFFFF" : "#E9E4FA"));
  c.rect(81, 67, 2, 1, VIO[1]);
  c.rect(84, 67, 2, 1, VIO[1]);
  c.rect(87, 67, 2, 1, VIO[1]);
  c.rect(78, 75, 2, 2, "#E9E4FA");
  c.set(76, 78, "#E9E4FA");
  return c.px;
}

// ---------- exports ----------
const sprites = { backdrop };
for (const id of Object.keys(BUILDINGS))
  for (const state of ["unbuilt", "built", "lit"]) sprites[`${id}-${state}`] = () => building(id, state);
for (const name of Object.keys(boats)) sprites[`boat-${name}`] = () => boat(name).px;

export const SPRITES = sprites;
export const FIGURES = {
  "harbour-one-light": harbourOneLight,
  "fraud-triangle-corners": fraudTriangle,
};

/** For the preview sheet: the whole stage with given buildings and a boat placed. */
export function previewStage(states, boatName, boatX) {
  const c = new Canvas(STAGE_W, STAGE_H);
  const bg = backdrop();
  for (let y = 0; y < STAGE_H; y++) for (let x = 0; x < STAGE_W; x++) c.set(x, y, bg[y][x]);
  states.forEach(([id, state, x]) => {
    const b = new Canvas(BUILDING.w, BUILDING.h);
    b.px = building(id, state);
    blit(c, b, x, DECK - BUILDING.h);
  });
  if (boatName) blit(c, boat(boatName), boatX, 70);
  return c;
}
