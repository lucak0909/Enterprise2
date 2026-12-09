// Snowboard Run: the Finance and Valuation page pictures.
//
// The game is the mountain the player rides; this file draws the page's hero, the rider,
// the lodge, the lift and the few props the ride needs. 24 x 28 riders, 16 x 16 pines,
// a 48 x 32 lodge, all in the city's sunset and snow ramps, lit from the top left.

import { Canvas, band, noise } from "../kit.mjs";

const INK = "#0B0820";
const SKY = ["#1A1648", "#2A1C5A", "#4A2A6E", "#7A3C72", "#B05A66", "#E88A5E", "#FFC87A"];
const SNOW = ["#1C2450", "#2A3A6A", "#465C9A", "#7A96CE", "#BCD4F4", "#EAF6FF"];
const PINE = ["#0E2A38", "#14503E", "#1E7A4A", "#3DB04E"];
const ROCK = ["#1A1638", "#342C5C", "#5E5A86", "#9A96BC"];
const WOOD = ["#2A1430", "#6A3440", "#A85E48", "#E09A62"];
const GOLD = ["#6A2E2A", "#C47A22", "#F2B42E", "#FFDC6E"];

/** Fills the closed polygon with one colour, or a colour from (x, y). */
function poly(c, pts, colour) {
  let y0 = Infinity;
  let y1 = -Infinity;
  for (const [, y] of pts) {
    y0 = Math.min(y0, y);
    y1 = Math.max(y1, y);
  }
  for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
    const xs = [];
    for (let i = 0; i < pts.length; i++) {
      const [ax, ay] = pts[i];
      const [bx, by] = pts[(i + 1) % pts.length];
      if (ay === by) continue;
      if ((y >= ay && y < by) || (y >= by && y < ay)) xs.push(ax + ((y - ay) / (by - ay)) * (bx - ax));
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2)
      for (let x = Math.floor(xs[k]); x <= Math.ceil(xs[k + 1]); x++) c.set(x, y, typeof colour === "function" ? colour(x, y) : colour);
  }
}

/** A pine: three tiers on a trunk. */
function pine(c, x, base, h) {
  const w = Math.max(3, Math.round(h * 0.42));
  c.rect(x - 1, base - 3, 2, 4, "#3A2036");
  for (let j = 0; j < 3; j++) {
    const top = base - h + Math.round(j * h * 0.26);
    const half = Math.round((w / 2) * (0.45 + j * 0.28));
    for (let y = top; y < top + Math.round(h * 0.42); y++) {
      const t = (y - top) / Math.round(h * 0.42);
      const hw = Math.max(1, Math.round(half * t));
      c.rect(x - hw, y, hw * 2 + 1, 1, t < 0.45 ? PINE[2] : PINE[1]);
      c.set(x - hw, y, PINE[3]);
      c.set(x + hw, y, PINE[0]);
    }
  }
  c.set(x, base - h, PINE[3]);
}

/** A rider on a board. pose: carve | cheer | stop. 32 x 36. */
function rider(pose) {
  const c = new Canvas(32, 36);
  const coat = ["#8A2E2A", "#E05048", "#FF9A80"];
  const pants = ["#1E2A5E", "#3D79C4", "#7CC0F0"];
  const skin = ["#C9785E", "#F2B48E", "#FFDCC0"];
  const helmet = ["#1E3A6E", "#3D79C4", "#7CC0F0"];

  // Board: a lit top edge and a dark underside, angled with the fall line.
  for (let i = 0; i < 24; i++) {
    const y = 32 - Math.round(i * 0.12);
    c.set(4 + i, y, i < 4 ? "#FFB09A" : i > 20 ? "#A02838" : "#FF5A4A");
    c.set(4 + i, y + 1, "#4E1230");
  }
  c.rect(26, 28, 4, 3, "#4E1230");

  if (pose === "cheer") {
    // Both arms up, board flat under the feet.
    c.rect(6, 29, 22, 1, "#FF5A4A");
    c.rect(6, 30, 22, 1, "#A02838");
    c.rect(13, 19, 7, 10, pants[1]);
    c.rect(13, 19, 2, 10, pants[2]);
    c.rect(18, 19, 2, 10, pants[0]);
    c.rect(12, 10, 9, 10, coat[1]);
    c.rect(12, 10, 2, 10, coat[2]);
    c.rect(19, 10, 2, 10, coat[0]);
    c.rect(11, 5, 4, 3, skin[1]);
    c.rect(20, 5, 3, 3, skin[2]);
    c.rect(10, 3, 2, 3, coat[1]);
    c.rect(22, 3, 2, 3, coat[1]);
    c.rect(11, 0, 11, 5, helmet[1]);
    c.rect(11, 0, 11, 1, helmet[2]);
    c.rect(12, 2, 9, 2, "#FFFDF7");
    c.rect(13, 2, 3, 2, INK);
  } else if (pose === "stop") {
    // Sitting on the board, one hand in the snow.
    c.rect(4, 29, 24, 2, "#FF5A4A");
    c.rect(4, 31, 24, 1, "#A02838");
    c.rect(12, 20, 9, 9, pants[1]);
    c.rect(12, 20, 2, 9, pants[2]);
    c.rect(12, 12, 10, 9, coat[1]);
    c.rect(12, 12, 2, 9, coat[2]);
    c.rect(20, 12, 2, 9, coat[0]);
    c.rect(8, 18, 4, 2, coat[1]);
    c.rect(21, 17, 4, 2, coat[1]);
    c.rect(9, 16, 3, 3, skin[1]);
    c.rect(13, 6, 10, 6, helmet[1]);
    c.rect(13, 6, 10, 1, helmet[2]);
    c.rect(14, 8, 8, 2, "#FFFDF7");
    c.rect(15, 8, 3, 2, INK);
    c.rect(22, 9, 2, 4, helmet[1]);
  } else {
    // Carving: knees bent, one arm out for balance, goggles down.
    c.rect(13, 22, 5, 8, pants[1]);
    c.rect(13, 22, 2, 8, pants[2]);
    c.rect(18, 23, 4, 7, pants[0]);
    c.rect(11, 13, 10, 10, coat[1]);
    c.rect(11, 13, 2, 10, coat[2]);
    c.rect(19, 13, 2, 10, coat[0]);
    c.rect(7, 17, 4, 2, coat[1]);
    c.rect(8, 15, 3, 3, skin[1]);
    c.rect(21, 16, 5, 2, coat[0]);
    c.rect(25, 14, 3, 3, skin[2]);
    c.rect(12, 7, 10, 7, helmet[1]);
    c.rect(12, 7, 10, 1, helmet[2]);
    c.rect(13, 9, 9, 2, "#FFFDF7");
    c.rect(14, 9, 4, 2, INK);
    c.rect(13, 13, 4, 1, skin[1]);
    c.rect(19, 13, 3, 1, skin[0]);
  }

  // Dark outline, so it reads on snow.
  const solid = (x, y) => c.get(x, y);
  const out = [];
  for (let y = 0; y < 36; y++)
    for (let x = 0; x < 32; x++)
      if (!solid(x, y) && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) out.push([x, y]);
  for (const [x, y] of out) c.set(x, y, INK);
  return c.px;
}

/** The page hero: a rider at the top of a long run, looking down at sunrise. 320 x 112. */
function hero() {
  const W = 320;
  const H = 112;
  const c = new Canvas(W, H, "#1A1648");

  // Sky, then a low sun with two flat rings.
  for (let y = 0; y < 58; y++)
    for (let x = 0; x < W; x++) c.set(x, y, band(SKY, (y / 58) ** 0.7, x, y, 0.32));
  for (const [r, col] of [[15, "#8A4A66"], [12, "#E88A5E"], [9, "#FFC87A"], [6, "#FFF6D0"]]) c.ellipse(252, 22, r, r, col);

  // Far ridge, then the nearer one, each with snow on the lit top.
  const ridge = (base, amp, seed, ramp) => {
    for (let x = 0; x < W; x++) {
      const top = Math.round(base - amp * (0.55 + 0.45 * noise(x / 26, seed, seed)) - amp * 0.5 * noise(x / 9, seed + 2, seed));
      for (let y = top; y < 62; y++) c.set(x, y, band(ramp, (y - top) / 26, x, y, 0.35));
      for (let y = top; y < top + 2; y++) c.set(x, y, "#D6F0FF");
    }
  };
  ridge(43, 15, 1, ["#3A2A6A", "#4A3A86", "#6A5AA8", "#8A7EDC"]);
  ridge(50, 10, 5, ["#1E2454", "#2E3A74", "#465C9A", "#7A96CE"]);

  // The long run: lit at the ridge, deepening into shadow at the bottom.
  for (let y = 54; y < H; y++)
    for (let x = 0; x < W; x++) {
      const near = Math.max(0, 1 - Math.abs(x - 90) / 190);
      c.set(x, y, band(SNOW, 0.72 - (y - 54) / 130 + 0.06 * near, x, y, 0.3));
    }
  // Wind-packed lines down the fall line.
  for (let i = 0; i < 9; i++) {
    const x0 = 18 + i * 36;
    for (let y = 58; y < H; y++) if ((y + i) % 3 === 0) c.set(x0 + Math.round((y - 58) * 0.35), y, SNOW[2]);
  }

  pine(c, 14, 82, 30);
  pine(c, 34, 74, 20);
  pine(c, 300, 88, 28);
  pine(c, 286, 78, 16);

  // The line the rider has already carved, curving down towards the lodge.
  for (let i = 0; i < 14; i++) {
    const x = 92 + Math.round(i * 5.4);
    const y = 96 + Math.round(i * 0.9 + Math.sin(i / 3) * 1.5);
    c.rect(x, y, 3, 1, "#EAF6FF");
  }

  // The lift: two towers, a cable and two chairs, climbing the right of the run.
  const cable = (x) => 40 + (x - 201) * (8 / 92);
  for (const [x, top, base] of [[200, 38, 106], [292, 46, 100]]) {
    c.rect(x, top, 2, base - top, "#5E5A86");
    c.rect(x, top, 1, base - top, "#9A96BC");
    c.rect(x - 3, top, 8, 1, "#9A96BC");
    c.rect(x - 3, top + 1, 8, 1, "#5E5A86");
  }
  for (let x = 201; x <= 293; x++) c.set(x, Math.round(cable(x)), "#9A96BC");
  for (const x of [226, 262]) {
    const hang = Math.round(cable(x));
    c.rect(x, hang + 1, 1, 7, "#5E5A86");
    c.rect(x - 3, hang + 8, 7, 4, "#E05048");
    c.rect(x - 3, hang + 8, 7, 1, "#FF9A80");
  }

  // The lodge: warm walls, a snow-capped roof and a door onto the snow.
  c.rect(226, 74, 56, 22, WOOD[2]);
  c.rect(226, 74, 56, 2, WOOD[3]);
  c.rect(226, 92, 56, 4, WOOD[1]);
  poly(c, [[224, 76], [254, 60], [284, 76]], WOOD[1]);
  poly(c, [[224, 73], [254, 57], [284, 73]], "#EAF6FF");
  c.rect(250, 54, 4, 6, "#3A2036");
  c.rect(248, 52, 8, 2, "#BCD4F4");
  for (const x of [231, 236, 266, 271]) {
    c.rect(x, 79, 4, 5, "#FFDC6E");
    c.rect(x, 79, 4, 1, "#FFF6D0");
  }
  c.rect(248, 83, 10, 13, "#2A1430");
  c.rect(250, 86, 2, 1, "#FFDC6E");

  // Rocks at the bottom, where the money runs out.
  for (const [x, y, w] of [[40, 104, 14], [58, 106, 9], [96, 105, 12], [280, 103, 10]]) {
    c.ellipse(x, y, w / 2, 4, ROCK[1]);
    c.ellipse(x - 1, y - 1, w / 2 - 2, 2, ROCK[3]);
    c.rect(x - 2, y - 3, 4, 1, "#EAF6FF");
  }

  // The rider at the top, looking down the run.
  const r = rider("carve");
  for (let y = 0; y < r.length; y++) for (let x = 0; x < r[0].length; x++) if (r[y][x]) c.set(66 + x, 58 + y, r[y][x]);
  return c.px;
}

/** The lift, as a game prop: 48 x 44. */
function lift() {
  const c = new Canvas(48, 44);
  for (const x of [8, 40]) {
    c.rect(x, 2, 2, 42, "#5E5A86");
    c.rect(x, 2, 1, 42, "#9A96BC");
    c.rect(x - 3, 2, 8, 2, "#9A96BC");
  }
  c.line(9, 4, 41, 4, "#9A96BC");
  c.line(9, 5, 41, 5, "#5E5A86");
  for (const x of [22, 30]) {
    c.rect(x, 5, 1, 8, "#5E5A86");
    c.rect(x - 3, 13, 7, 5, "#E05048");
    c.rect(x - 3, 13, 7, 1, "#FF9A80");
  }
  return c.px;
}

/** A rocky outcrop with a snow cap: 16 x 12. */
function rock() {
  const c = new Canvas(16, 12);
  c.ellipse(8, 8, 7, 4, ROCK[1]);
  c.ellipse(6, 7, 4, 2, ROCK[2]);
  c.rect(3, 9, 10, 1, ROCK[0]);
  c.rect(4, 5, 6, 1, "#EAF6FF");
  c.set(10, 5, "#BCD4F4");
  return c.px;
}

/** A run flag: pole and a triangular pennant, 12 x 22. */
function flag() {
  const c = new Canvas(12, 22);
  c.rect(2, 1, 2, 21, "#9A96BC");
  c.rect(2, 1, 1, 21, "#D4D2EA");
  for (let j = 0; j < 10; j++) c.rect(4, 2 + j, 8 - Math.floor(j / 2), 1, j < 4 ? "#FF5A4A" : "#FFB09A");
  c.rect(4, 2, 6, 1, "#FFDC6E");
  return c.px;
}

export const SPRITES = {
  "rider-carve": () => rider("carve"),
  "rider-cheer": () => rider("cheer"),
  "rider-stop": () => rider("stop"),
  lodge: () => {
    const c = new Canvas(52, 34);
    poly(c, [[2, 18], [26, 2], [50, 18]], (x, y) => (y < 5 ? "#E09A62" : "#6A3440"));
    c.rect(4, 17, 44, 16, WOOD[2]);
    c.rect(4, 17, 44, 1, "#E09A62");
    c.rect(4, 30, 44, 3, WOOD[1]);
    for (const x of [8, 16, 30, 38]) {
      c.rect(x, 22, 6, 6, "#FFDC6E");
      c.rect(x, 22, 6, 1, "#FFF6D0");
      c.rect(x + 2, 22, 2, 6, "#C47A22");
    }
    c.rect(22, 24, 7, 9, "#2A1430");
    c.rect(24, 26, 3, 1, "#FFDC6E");
    c.rect(26, 18, 2, 5, GOLD[1]);
    return c.px;
  },
  lift: () => lift(),
  rock: () => rock(),
  flag: () => flag(),
  pine: () => {
    const c = new Canvas(20, 30);
    pine(c, 10, 29, 28);
    return c.px;
  },
};

export const FIGURES = {
  "finance-hero": () => hero(),
};
