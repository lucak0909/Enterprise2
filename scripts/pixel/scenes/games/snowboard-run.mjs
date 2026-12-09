// Snowboard Run: the Finance and Valuation page pictures.
//
// The game is the mountain the player rides; this file draws the page's hero (a founder's desk), the rider,
// the lodge, the lift and the few props the ride needs. 24 x 28 riders, 16 x 16 pines,
// a 48 x 32 lodge, all in the city's sunset and snow ramps, lit from the top left.

import { Canvas, band } from "../kit.mjs";

const INK = "#0B0820";
const SKY = ["#1A1648", "#2A1C5A", "#4A2A6E", "#7A3C72", "#B05A66", "#E88A5E", "#FFC87A"];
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

/** The page hero: a founder's desk at dusk. The whiteboard holds the topic's two pictures, the
 *  cap table (the simulator's colours) and a runway chart where falling cash meets rising profit.
 *  Drawn on 320 x 96, then cropped to 288 x 96 so the whiteboard's frame and the window's frame
 *  sit on the picture's edges and line up with the text. */
function hero() {
  const W = 320;
  const H = 96;
  const c = new Canvas(W, H, "#2A1C4E");
  const PAPER = ["#4E4A7A", "#B8B2D8", "#F4F0FF", "#FFFFFF"];
  const STEEL = ["#140E30", "#5E5A86", "#9A96BC", "#D4D2EA"];
  const DARK = ["#0B0820", "#1E1844", "#342C66", "#5A5090"];
  const box = (x, y, w, h, [dark, shade, mid, light]) => {
    c.rect(x - 1, y - 1, w + 2, h + 2, dark);
    c.rect(x, y, w, h, mid);
    c.rect(x, y, w, 1, light);
    c.rect(x, y, 1, h, light);
    c.rect(x + w - 1, y + 1, 1, h - 1, shade);
    c.rect(x + 1, y + h - 1, w - 1, 1, shade);
  };

  // Wall: darker at the ceiling.
  c.rect(0, 0, W, 4, "#1E1444");
  c.rect(0, 4, W, 2, "#241850");

  // Window on the right: the city's sunset in flat bands, the sun low, towers in front.
  box(236, 8, 70, 48, STEEL);
  for (let y = 9; y < 55; y++)
    for (let x = 237; x < 305; x++) c.set(x, y, band(SKY, ((y - 9) / 46) ** 0.8, x, y, 0.3));
  for (const [r, col] of [[9, "#E88A5E"], [6, "#FFC87A"], [3, "#FFF6D0"]]) c.ellipse(288, 40, r, r, col);
  for (const [x, w, top] of [[238, 9, 36], [248, 6, 42], [255, 10, 30], [266, 7, 40], [274, 5, 24], [280, 9, 44], [290, 8, 38], [299, 6, 46]]) {
    c.rect(x, top, w, 55 - top, "#1A1648");
    for (let y = top + 3; y < 53; y += 4) for (let i = 1; i < w - 1; i += 3) if ((x + y + i) % 7 < 3) c.set(x + i, y, "#FFC87A");
  }
  poly(c, [[274, 24], [276, 16], [278, 24]], "#1A1648");
  c.rect(270, 8, 2, 48, STEEL[1]);
  c.rect(237, 31, 68, 1, STEEL[1]);

  // Whiteboard, with a marker tray under it.
  box(20, 8, 200, 48, STEEL);
  c.rect(22, 10, 196, 44, PAPER[2]);
  c.rect(22, 10, 196, 1, PAPER[3]);
  c.rect(150, 56, 36, 2, STEEL[1]);
  c.rect(154, 54, 10, 2, "#E8483E");
  c.rect(168, 54, 10, 2, "#1FA070");

  // Cap table: founders, SAFE investors, option pool, Series A (63 / 7 / 10 / 20).
  const SLICES = [[0.63, "#FF8A5C"], [0.07, "#F2B42E"], [0.1, "#7CC0F0"], [0.2, "#B8A8F4"]];
  const cx = 62, cy = 32, R = 17.6; // a fractional radius keeps the rim free of one-pixel bumps
  c.ellipse(cx, cy, R + 1, R + 1, PAPER[0]);
  c.ellipse(cx, cy, R, R, (x, y) => {
    const a = (Math.atan2(y - cy, x - cx) / (2 * Math.PI) + 1.25) % 1;
    let edge = 0;
    for (const [share, col] of SLICES) {
      edge += share;
      if (a < edge) return col;
    }
    return SLICES[0][1];
  });
  // Paper-coloured cuts between the slices, from the centre out.
  let edge = 0;
  for (const [share] of SLICES) {
    const a = edge * 2 * Math.PI - Math.PI / 2;
    c.line(cx, cy, cx + Math.cos(a) * R, cy + Math.sin(a) * R, PAPER[2]);
    edge += share;
  }

  // Runway chart: axes, cash falling and levelling off, profit rising to meet it.
  const x0 = 104, x1 = 210, yTop = 15, yBot = 50;
  c.rect(x0, yTop, 2, yBot - yTop + 1, PAPER[0]);
  c.rect(x0, yBot, x1 - x0 + 1, 2, PAPER[0]);
  for (let x = x0 + 14; x < x1; x += 16) c.rect(x, yBot + 2, 1, 2, PAPER[1]);
  const cash = (u) => yTop + 3 + 22 * (1 - (1 - Math.min(u, 0.8) / 0.8) ** 2) - (u > 0.8 ? (u - 0.8) * 8 : 0);
  const profit = (u) => yBot - 4 - 29 * u ** 1.8;
  const span = x1 - x0 - 4;
  let cross = null;
  for (let x = x0 + 4; x < x1; x++) {
    const u = (x - x0 - 4) / span;
    for (const [f, col] of [[cash, "#E8483E"], [profit, "#1FA070"]]) {
      const y = Math.round(f(u)), yn = Math.round(f(u + 1 / span));
      for (let k = Math.min(y, yn); k <= Math.max(y, yn); k++) {
        c.set(x, k, col);
        c.set(x, k + 1, col);
      }
    }
    if (!cross && profit(u) <= cash(u)) cross = [x, Math.round(cash(u))];
  }
  if (cross) {
    c.ellipse(cross[0], cross[1], 3, 3, GOLD[1]);
    c.ellipse(cross[0], cross[1], 2, 2, GOLD[3]);
  }

  // Desk.
  c.rect(0, 70, W, 5, WOOD[2]);
  c.rect(0, 70, W, 1, WOOD[3]);
  c.rect(0, 74, W, 1, WOOD[1]);
  c.rect(0, 75, W, H - 75, "#3A2036");
  c.rect(10, 75, 300, 2, WOOD[1]);

  // Laptop, its screen showing a small bar chart.
  box(34, 54, 46, 15, DARK);
  c.rect(37, 56, 40, 11, "#1E1844");
  for (const [i, h] of [[0, 3], [1, 4], [2, 4], [3, 6], [4, 8], [5, 10]]) c.rect(40 + i * 6, 66 - h, 3, h, i > 2 ? "#3DF5A0" : "#1FA070");
  c.rect(28, 69, 58, 2, STEEL[2]);

  // Coin stacks, each taller than the last.
  const stack = (x, n) => {
    for (let i = 0; i < n; i++) {
      const y = 68 - i * 3;
      c.ellipse(x, y, 7, 2, GOLD[1]);
      c.ellipse(x, y - 1, 7, 2, GOLD[2]);
      c.rect(x - 4, y - 2, 4, 1, GOLD[3]);
    }
  };
  stack(112, 1);
  stack(130, 2);
  stack(148, 3);
  stack(166, 4);

  // Calculator.
  box(200, 59, 20, 11, STEEL);
  c.rect(203, 61, 14, 3, "#3DF5A0");
  for (let i = 0; i < 4; i++) c.rect(203 + i * 4, 66, 2, 2, DARK[2]);
  return c.px.map((row) => row.slice(19, 307));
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
