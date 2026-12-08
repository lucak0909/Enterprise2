// Town Builder: CivicCode's budget as a small lakeside town at night.
//
// The stage is 160 x 96. From the back: the night sky, the mountains, the lake, the town row on its
// street, and a cut through the ground where the money runs in pipes. The gold main (unrestricted
// money) reaches every building and the water tower; the violet pipe (the restricted grant) has a
// padlock and runs only to the community centre.
//
// Each quarter is drawn at three sizes, lit and dark, on a 36 x 40 canvas standing on its bottom
// row. The component places them; text is HTML on top. Light from the top left.

import { Canvas, hash } from "../kit.mjs";
import { GOLD, RED, BLUE } from "../slotbook.mjs";

export const STAGE_W = 160;
export const STAGE_H = 96;
export const GROUND = 82; // the street's top row: buildings stand on the row above it
export const QUARTER = { w: 36, h: 40 };
/** Where each part of town stands (left edge, in stage pixels). */
export const PLACES = { development: 2, infrastructure: 38, accessibility: 75, fundraising: 110, tower: 143 };
export const TANK = { x: 3, y: 6, w: 10, h: 14 }; // the water inside the tower sprite: 2px a month

const VIOLET = ["#2A1458", "#6A3EB0", "#C08BFF", "#E9DDFF"]; // Geneva's accent: the grant
const BRICK = ["#26122E", "#4E2A3E", "#744454", "#9A6668"];
const CONC = ["#141030", "#302C56", "#4C4878", "#706CA0"];
const PLASTER = ["#1E1A3E", "#4A4670", "#7672A0", "#A6A2CC"];
const STONE = ["#1A1638", "#46406A", "#6E6894", "#9C96C0"];
const ROOF = ["#1A0E26", "#3A1E36", "#5A2E44", "#7E4656"];
const STEELR = ["#140E30", "#3E3A66", "#6E6A98", "#A6A2CC"];
const GLASS_DARK = ["#0E0A26", "#1E1844", "#2C2558"];
const SIGN_GREEN = ["#0E3A32", "#1F7050", "#3DB07A"];
const SIGN_BLUE = ["#1E2A5E", "#3D79C4", "#7CC0F0"];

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
    c.rect(x, y, w, h, GLASS_DARK[1]);
    c.set(x, y, GLASS_DARK[2]);
    c.rect(x, y + h - 1, w, 1, GLASS_DARK[0]);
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

const B = QUARTER.h; // bottom row index + 1

// ---------- the workshop quarter (development) ----------
function shed(c, x, w, h, lit) {
  const top = B - h;
  block(c, x, top, w, h, BRICK);
  // Sawtooth roof: each tooth rises to the right with a glazed north face.
  for (let t = 0; t + 6 <= w; t += 6) {
    for (let j = 0; j < 4; j++) c.rect(x + t + j, top - j - 1, 6 - j, 1, j === 3 ? ROOF[3] : ROOF[2]);
    for (let j = 0; j < 4; j++) c.set(x + t + 5, top - j - 1, lit ? (j === 3 ? GOLD[3] : GOLD[2]) : GLASS_DARK[1]);
    c.set(x + t, top - 1, ROOF[3]);
  }
  c.rect(x, top - 1, w, 1, ROOF[1]);
  for (let t = 0; t + 6 <= w; t += 6) c.set(x + t + 5, top - 1, lit ? GOLD[2] : GLASS_DARK[1]);
  // A roller door and a row of windows.
  const dw = Math.min(6, w - 6);
  c.rect(x + 2, B - 7, dw, 6, CONC[1]);
  for (let j = B - 6; j < B - 1; j += 2) c.rect(x + 2, j, dw, 1, CONC[2]);
  for (let wx = x + dw + 4; wx + 2 < x + w - 1; wx += 4) win(c, wx, top + 3, 2, 3, lit);
}

function workshop(size, lit) {
  const c = new Canvas(QUARTER.w, QUARTER.h);
  if (size === 0) shed(c, 10, 18, 10, lit);
  if (size === 1) {
    block(c, 26, B - 22, 3, 12, CONC); // chimney
    shed(c, 4, 24, 13, lit);
  }
  if (size === 2) {
    block(c, 30, B - 26, 3, 14, CONC);
    c.rect(30, B - 27, 3, 1, CONC[3]);
    shed(c, 0, 24, 15, lit);
    shed(c, 24, 12, 10, lit);
  }
  return c;
}

// ---------- the power station and its yard (infrastructure and security) ----------
function stack(c, x, h, lit) {
  block(c, x, B - h, 4, h, CONC);
  c.rect(x, B - h + 3, 4, 1, CONC[1]);
  c.rect(x, B - h + 6, 4, 1, RED[1]);
  c.set(x + 1, B - h - 1, lit ? RED[2] : RED[0]); // the warning light on top
  c.set(x + 2, B - h - 1, lit ? RED[3] : RED[0]);
}

function transformer(c, x, lit) {
  block(c, x, B - 7, 6, 6, STEELR);
  for (let i = 1; i < 6; i += 2) c.rect(x + i, B - 6, 1, 4, STEELR[1]);
  c.rect(x + 1, B - 9, 1, 2, STEELR[3]);
  c.rect(x + 4, B - 9, 1, 2, STEELR[3]);
  c.set(x + 2, B - 4, lit ? "#9BDC5A" : STEELR[0]); // a small status lamp
}

function fence(c, x, w) {
  for (let i = 0; i < w; i += 2) c.rect(x + i, B - 5, 1, 4, STEELR[2]);
  c.rect(x, B - 5, w, 1, STEELR[3]);
  c.rect(x, B - 3, w, 1, STEELR[1]);
}

function powerStation(size, lit) {
  const c = new Canvas(QUARTER.w, QUARTER.h);
  if (size === 0) {
    block(c, 8, B - 9, 14, 8, CONC);
    c.rect(7, B - 10, 16, 1, CONC[3]);
    win(c, 11, B - 7, 3, 3, lit);
    c.rect(17, B - 7, 3, 6, CONC[1]);
    transformer(c, 24, lit);
  }
  if (size === 1) {
    stack(c, 22, 26, lit);
    block(c, 4, B - 14, 18, 13, CONC);
    c.rect(3, B - 15, 20, 1, CONC[3]);
    for (let x = 6; x < 20; x += 4) win(c, x, B - 12, 2, 4, lit);
    c.rect(12, B - 6, 4, 5, CONC[1]);
    transformer(c, 27, lit);
  }
  if (size === 2) {
    stack(c, 16, 30, lit);
    stack(c, 22, 26, lit);
    block(c, 1, B - 16, 26, 15, CONC);
    c.rect(0, B - 17, 28, 1, CONC[3]);
    for (let x = 3; x < 25; x += 4) win(c, x, B - 14, 2, 4, lit);
    for (let x = 3; x < 25; x += 4) win(c, x, B - 8, 2, 3, lit);
    fence(c, 27, 9);
    transformer(c, 29, lit);
  }
  return c;
}

// ---------- the community centre, with ramps and signs (accessibility and localisation) ----------
function ramp(c, door, len) {
  // A gentle ramp down to the left of the door, with a handrail.
  for (let i = 0; i < len; i++) {
    const h = Math.max(1, Math.round((i / len) * 3));
    c.rect(door - len + i, B - h, 1, h, STONE[2]);
    c.set(door - len + i, B - h, STONE[3]);
    c.set(door - len + i, B - h - 3, i % 3 === 0 ? STEELR[2] : STEELR[3]);
    if (i % 3 === 0) c.rect(door - len + i, B - h - 2, 1, 2, STEELR[2]);
  }
}

function sign(c, x, y, ramp3) {
  c.rect(x, y, 7, 4, ramp3[1]);
  c.rect(x, y, 7, 1, ramp3[2]);
  c.rect(x + 1, y + 2, 4, 1, "#FFFDF7"); // the words on the sign, too small to read
  c.rect(x + 3, y + 4, 1, B - 1 - (y + 4), STEELR[2]);
}

function communityCentre(size, lit) {
  const c = new Canvas(QUARTER.w, QUARTER.h);
  const hall = (x, w, h) => {
    block(c, x, B - h, w, h, PLASTER);
    pitched(c, x, B - h, w, 4, ROOF);
    for (let wx = x + 2; wx + 2 < x + w - 5; wx += 4) win(c, wx, B - h + 3, 2, 3, lit);
    const door = x + w - 6;
    win(c, door, B - 7, 4, 6, lit); // a wide glass door
    c.rect(door - 1, B - 8, 6, 1, PLASTER[3]);
    return door;
  };
  if (size === 0) {
    const door = hall(12, 18, 9);
    c.rect(door - 2, B - 1, 2, 1, STONE[2]); // a step, no ramp yet
  }
  if (size === 1) {
    const door = hall(10, 22, 11);
    ramp(c, 10, 8);
    c.rect(door, B - 1, 4, 1, STONE[3]);
    sign(c, 2, B - 15, SIGN_GREEN);
  }
  if (size === 2) {
    const door = hall(8, 28, 13);
    ramp(c, 8, 8);
    c.rect(door, B - 1, 4, 1, STONE[3]);
    sign(c, 0, B - 17, SIGN_GREEN);
    sign(c, 29, B - 17, SIGN_BLUE);
    c.rect(door - 1, B - 9, 6, 1, lit ? GOLD[3] : PLASTER[1]); // porch light
  }
  return c;
}

// ---------- the town hall (fundraising and administration) ----------
function townHall(size, lit) {
  const c = new Canvas(QUARTER.w, QUARTER.h);
  const hall = (x, w, h, cols) => {
    block(c, x, B - h, w, h, STONE);
    c.rect(x - 1, B - h - 1, w + 2, 1, STONE[3]);
    pitched(c, x, B - h - 1, w, Math.round(w / 4), STONE);
    for (let i = 0; i < cols; i++) {
      const cx = x + 2 + Math.round((i * (w - 5)) / (cols - 1));
      c.rect(cx, B - h + 2, 1, h - 3, STONE[3]);
      c.rect(cx + 1, B - h + 2, 1, h - 3, STONE[1]);
    }
    for (let i = 0; i < cols - 1; i++) {
      const cx = x + 2 + Math.round((i * (w - 5)) / (cols - 1));
      const next = x + 2 + Math.round(((i + 1) * (w - 5)) / (cols - 1));
      win(c, Math.round((cx + next) / 2), B - h + 3, 2, 4, lit);
    }
    c.rect(x - 1, B - 1, w + 2, 1, STONE[1]); // steps
  };
  const clock = (cx, cy) => {
    c.ellipse(cx, cy, 2.4, 2.4, lit ? "#FFF6D0" : STONE[1]);
    c.set(cx, cy - 1, STONE[0]);
    c.set(cx + 1, cy, STONE[0]);
    c.set(cx, cy, STONE[0]);
  };
  if (size === 0) hall(12, 14, 10, 3);
  if (size === 1) {
    hall(8, 20, 12, 4);
    clock(18, B - 16);
  }
  if (size === 2) {
    block(c, 15, B - 26, 7, 12, STONE); // clock tower
    pitched(c, 15, B - 26, 7, 4, ROOF);
    clock(18, B - 22);
    c.rect(18, B - 34, 1, 5, STEELR[3]); // flagpole and flag
    c.rect(19, B - 34, 4, 2, VIOLET[2]);
    c.rect(19, B - 33, 4, 1, VIOLET[1]);
    hall(4, 29, 14, 5);
  }
  return c;
}

// ---------- the water tower (reserves) ----------
function tower() {
  const c = new Canvas(16, 44);
  // Legs and bracing.
  for (const x of [2, 13]) c.rect(x, 20, 1, 23, STEELR[2]);
  for (const x of [5, 10]) c.rect(x, 20, 1, 23, STEELR[1]);
  for (const y of [26, 33, 40]) c.rect(2, y, 12, 1, STEELR[2]);
  c.line(2, 26, 13, 33, STEELR[1]);
  c.line(13, 26, 2, 33, STEELR[1]);
  c.rect(1, 43, 3, 1, STEELR[0]);
  c.rect(12, 43, 3, 1, STEELR[0]);
  // The tank: steel bands round a dark inside that the water fills.
  block(c, 1, 4, 14, 17, STEELR);
  c.rect(TANK.x, TANK.y, TANK.w, TANK.h, "#0C0A22");
  c.rect(TANK.x, TANK.y, 1, TANK.h, "#16123A");
  pitched(c, 1, 4, 14, 3, STEELR);
  c.rect(7, 0, 2, 1, STEELR[3]);
  // Gold marks at three and six months.
  for (const months of [3, 6]) c.rect(14, TANK.y + TANK.h - months * 2, 2, 1, GOLD[2]);
  return c;
}

function water() {
  const c = new Canvas(TANK.w, TANK.h);
  for (let y = 0; y < TANK.h; y++) c.rect(0, y, TANK.w, 1, y % 4 === 0 ? BLUE[2] : BLUE[1]);
  c.rect(0, 0, TANK.w, 1, BLUE[3]);
  c.rect(0, 0, 1, TANK.h, BLUE[2]);
  return c;
}

// ---------- street lights (infrastructure) ----------
const LAMPS = [12, 34, 56, 74, 96, 114, 134, 154];
function lights(mode) {
  const c = new Canvas(STAGE_W, 22);
  LAMPS.forEach((x, i) => {
    const on = mode === "on" || (mode === "half" && i % 2 === 0);
    c.rect(x, 5, 1, 15, STEELR[1]);
    c.rect(x - 1, 4, 3, 1, STEELR[2]);
    c.set(x, 3, STEELR[3]);
    c.rect(x - 1, 5, 3, 1, on ? GOLD[3] : STEELR[0]);
    if (on) {
      c.set(x, 6, "#FFF6D0");
      c.rect(x - 2, 19, 5, 1, "#4E466E"); // a pool of light on the pavement
      c.rect(x - 3, 20, 7, 1, "#3E3862");
    }
  });
  return c;
}

// ---------- the night (or dusk) behind the town, and the ground with the gold main ----------
const NIGHT = ["#0B0820", "#100A28", "#160F36", "#1E1646", "#281D56"];
const DUSK = ["#1E1646", "#3A2460", "#6A3A78", "#A85A78", "#E08A6A"];

function backdrop(sky = NIGHT, W = STAGE_W, off = 0) {
  const c = new Canvas(W, STAGE_H);
  const bands = [0, 10, 20, 30, 40];
  for (let y = 0; y < 52; y++) {
    let k = 0;
    for (let i = 0; i < bands.length; i++) if (y >= bands[i]) k = i;
    // A two-row dither where bands meet.
    const edge = bands[k + 1];
    const col = edge && y >= edge - 2 && (y + 0) % 2 === 0 ? sky[k + 1] : sky[k];
    c.rect(0, y, W, 1, col);
    if (edge && y >= edge - 2) for (let x = 0; x < W; x += 2) c.set(x + (y % 2), y, sky[Math.min(k + 1, sky.length - 1)]);
  }
  if (sky === NIGHT) {
    for (let i = 0; i < 40; i++) {
      const x = Math.floor(hash(i, 3) * W), y = Math.floor(hash(i, 7) * 30);
      c.set(x, y, hash(i, 11) > 0.8 ? "#FFFDF7" : "#9A96BC");
    }
    c.ellipse(off + 132, 10, 3.5, 3.5, (x, y, u, v) => (u + v < -0.6 ? "#FFFDF7" : "#E4E0F2"));
  } else {
    c.ellipse(off + 118, 44, 6, 6, "#FFDCA0"); // the sun just down behind the far shore
  }
  // Far mountains with snow, lit from the left: peaks every so often, each a steep cone.
  const PEAKS = [[-10, 26], [18, 30], [44, 20], [70, 27], [96, 17], [124, 25], [150, 21], [178, 28], [206, 19], [232, 26], [258, 22]];
  const ridge = (x) => Math.min(...PEAKS.map(([px, py]) => py + Math.abs(x - px + off) * (0.55 + 0.25 * hash(px, 41))));
  for (let x = 0; x < W; x++) {
    const top = Math.round(ridge(x));
    const lit = ridge(x + 1) < ridge(x); // the slope that rises to the right faces the light (top left)
    for (let y = Math.max(0, top); y < 52; y++) {
      const snow = y - top < 4 - Math.max(0, top - 22) / 2 && top < 30;
      c.set(x, y, snow ? (lit ? "#D4D2EA" : "#8A86B0") : lit ? "#3A3470" : "#2A2456");
    }
  }
  // Nearer hills.
  for (let x = 0; x < W; x++) {
    const top = Math.round(44 + 3 * Math.sin(x / 13) + 2 * Math.sin(x / 5.3));
    for (let y = top; y < 52; y++) c.set(x, y, y === top ? "#2A2456" : "#1A1640");
  }
  // The lake: calm, with a few slow shimmer lines and the moon's (or sun's) streak.
  for (let y = 52; y < 66; y++) c.rect(0, y, W, 1, y < 54 ? "#1C2050" : "#141A44");
  for (let i = 0; i < Math.round(W / 11); i++) {
    const y = 54 + Math.floor(hash(i, 21) * 11), x = Math.floor(hash(i, 23) * (W - 10)), w = 3 + Math.floor(hash(i, 29) * 6);
    c.rect(x, y, w, 1, "#2A3470");
  }
  const sx = off + (sky === NIGHT ? 132 : 118);
  for (const [y, w] of [[54, 2], [57, 3], [60, 4], [63, 5]]) c.rect(sx - Math.floor(w / 2), y, w, 1, sky === NIGHT ? "#5E5A86" : "#A85A78");
  // The shore and the town's ground.
  c.rect(0, 66, W, 1, "#3A3470");
  c.rect(0, 67, W, GROUND - 67, "#16122E");
  // Pine trees along the shore, far behind the buildings.
  for (let i = 0; i < Math.round(W / 9); i++) {
    const x = Math.floor(hash(i, 31) * (W - 2)), h = 5 + Math.floor(hash(i, 37) * 5);
    for (let j = 0; j < h; j++) c.rect(x - Math.floor(j / 3), 67 - h + j + 1, 1 + 2 * Math.floor(j / 3), 1, j === 0 ? "#2E4A58" : "#1E3440");
  }
  // The street and kerb.
  c.rect(0, GROUND, W, 1, "#5A5090");
  c.rect(0, GROUND + 1, W, 4, "#2A2650");
  for (let x = 4; x < W; x += 12) c.rect(x, GROUND + 3, 5, 1, "#4A4670");
  // The cut through the ground, where the money runs.
  c.rect(0, GROUND + 5, W, STAGE_H - GROUND - 5, "#1A1028");
  c.rect(0, GROUND + 5, W, 1, "#2A1A3A");
  // The gold main: unrestricted money, with a riser to every building and the tower.
  const y = 93;
  c.rect(0, y, W, 2, GOLD[2]);
  c.rect(0, y, W, 1, GOLD[3]);
  c.rect(0, y + 2, W, 1, GOLD[1]);
  for (const x of [PLACES.development + 18, PLACES.infrastructure + 14, PLACES.accessibility + 25, PLACES.fundraising + 18, PLACES.tower + 7].map((x) => x + off)) {
    c.rect(x, GROUND + 5, 2, y - GROUND - 5, GOLD[2]);
    c.rect(x, GROUND + 5, 1, y - GROUND - 5, GOLD[3]);
  }
  return c;
}

// ---------- the grant's own pipe and its padlock ----------
const GRANT_Y = 89;
const GRANT_END = PLACES.accessibility + 20;
function grantPipe() {
  const c = new Canvas(STAGE_W, STAGE_H - GROUND);
  const y = GRANT_Y - GROUND;
  c.rect(0, y, GRANT_END + 2, 2, VIOLET[2]);
  c.rect(0, y, GRANT_END + 2, 1, VIOLET[3]);
  c.rect(0, y + 2, GRANT_END + 2, 1, VIOLET[1]);
  c.rect(GRANT_END, 5, 2, y - 5, VIOLET[2]);
  c.rect(GRANT_END, 5, 1, y - 5, VIOLET[3]);
  // Blank flanges where it might have branched to the workshop and the power station: capped off.
  for (const x of [PLACES.development + 26, PLACES.infrastructure + 22]) {
    c.rect(x, y - 2, 2, 2, VIOLET[1]);
    c.rect(x - 1, y - 3, 4, 1, STEELR[3]);
  }
  return c;
}

function padlock(glow) {
  const c = new Canvas(9, 11);
  c.rect(2, 0, 5, 1, STEELR[3]);
  c.rect(1, 1, 1, 4, STEELR[3]);
  c.rect(7, 1, 1, 4, STEELR[1]);
  c.rect(0, 4, 9, 7, GOLD[2]);
  c.rect(0, 4, 9, 1, GOLD[3]);
  c.rect(0, 4, 1, 7, GOLD[3]);
  c.rect(8, 5, 1, 6, GOLD[1]);
  c.rect(0, 10, 9, 1, GOLD[0]);
  c.rect(4, 6, 1, 3, "#1C1440");
  if (glow) {
    // A thin ring round the lock when someone tries to move the grant.
    const g = new Canvas(13, 15);
    for (let y = 0; y < 15; y++) for (let x = 0; x < 13; x++) {
      const inside = (sx, sy) => sx >= 0 && sy >= 0 && sx < 9 && sy < 11 && c.px[sy][sx];
      if (!inside(x - 2, y - 2) && [-1, 0, 1].some((dx) => [-1, 0, 1].some((dy) => inside(x - 2 + dx, y - 2 + dy)))) g.set(x, y, RED[3]);
    }
    blit(g, c, 2, 2);
    return g;
  }
  return c;
}

// ---------- the year's events, each a thing in the town ----------
function jar() {
  // Donations: the collection jar on the town hall steps, nearly empty.
  const c = new Canvas(10, 13);
  c.rect(2, 0, 6, 2, STEELR[2]);
  c.rect(4, 0, 2, 1, "#1C1440");
  c.rect(1, 2, 8, 11, "#3E4A86");
  c.rect(1, 2, 1, 11, "#7CC0F0");
  c.rect(8, 2, 1, 11, "#1E2A5E");
  c.rect(1, 12, 8, 1, "#1E2A5E");
  c.rect(3, 10, 3, 2, GOLD[2]);
  c.rect(3, 10, 3, 1, GOLD[3]);
  return c;
}

function priceTag() {
  // Hosting: a price tag on the power station, with an arrow pointing up.
  const c = new Canvas(12, 12);
  c.line(0, 0, 3, 3, STEELR[3]);
  c.rect(3, 3, 9, 9, "#FFFDF7");
  c.rect(3, 3, 9, 1, "#FFFFFF");
  c.rect(11, 4, 1, 8, "#B8B2D8");
  c.rect(3, 11, 9, 1, "#B8B2D8");
  c.set(4, 4, "#4E4A7A");
  c.rect(7, 5, 1, 6, RED[2]);
  c.rect(6, 6, 3, 1, RED[2]);
  c.rect(5, 7, 5, 1, RED[2]);
  return c;
}

function hookedMail() {
  // The security incident: an envelope on a fishing hook (phishing), dropped into town.
  const c = new Canvas(12, 14);
  c.rect(6, 0, 1, 5, STEELR[3]);
  c.rect(6, 4, 3, 1, STEELR[3]);
  c.rect(8, 2, 1, 3, STEELR[3]);
  c.rect(0, 5, 12, 9, "#FFFDF7");
  c.rect(0, 13, 12, 1, "#B8B2D8");
  c.rect(11, 5, 1, 9, "#B8B2D8");
  c.line(0, 5, 5, 9, "#4E4A7A");
  c.line(11, 5, 6, 9, "#4E4A7A");
  c.rect(5, 10, 2, 2, RED[2]);
  return c;
}

function contract() {
  // The council's contract: a document with a seal and ribbon, offered at the workshop door.
  const c = new Canvas(11, 14);
  c.rect(0, 0, 10, 13, "#FFFDF7");
  c.rect(10, 1, 1, 13, "#B8B2D8");
  c.rect(1, 13, 10, 1, "#B8B2D8");
  for (const y of [2, 4, 6, 8]) c.rect(2, y, y === 8 ? 3 : 6, 1, "#9A96BC");
  c.ellipse(7, 10, 2, 2, VIOLET[2]);
  c.set(6, 9, VIOLET[3]);
  c.rect(6, 12, 1, 2, VIOLET[1]);
  c.rect(8, 12, 1, 2, VIOLET[1]);
  return c;
}

// ---------- the page figure: the town at dusk, half its lights on ----------
function figureTown() {
  const W = 240, H = STAGE_H;
  const c = new Canvas(W, H);
  const off = 40; // the stage sits in the middle; the sides are more shore and hills
  blit(c, backdrop(DUSK, W, off), 0, 0);
  const at = (canvas, x, y) => blit(c, canvas, off + x, y);
  at(grantPipe(), 0, GROUND);
  c.rect(0, GRANT_Y, off, 2, VIOLET[2]);
  c.rect(0, GRANT_Y, off, 1, VIOLET[3]);
  c.rect(0, GRANT_Y + 2, off, 1, VIOLET[1]);
  at(workshop(1, true), PLACES.development, GROUND - QUARTER.h);
  at(powerStation(2, false), PLACES.infrastructure, GROUND - QUARTER.h);
  at(communityCentre(2, true), PLACES.accessibility, GROUND - QUARTER.h);
  at(townHall(1, false), PLACES.fundraising, GROUND - QUARTER.h);
  const t = tower();
  at(t, PLACES.tower, GROUND - t.h);
  const w = water();
  const level = 7;
  for (let y = TANK.h - level; y < TANK.h; y++) for (let x = 0; x < TANK.w; x++) c.set(off + PLACES.tower + TANK.x + x, GROUND - t.h + TANK.y + y, w.px[y - (TANK.h - level)][x]);
  at(lights("half"), 0, GROUND - 20);
  blit(c, padlock(false), 10, GRANT_Y - 9);
  // Houses on the shore either side, some lit.
  for (const [x, lit] of [[4, true], [18, false], [200, true], [214, false], [226, true]]) {
    block(c, x, GROUND - 9, 10, 9, PLASTER);
    pitched(c, x, GROUND - 9, 10, 3, ROOF);
    win(c, x + 2, GROUND - 6, 2, 2, lit);
    win(c, x + 6, GROUND - 6, 2, 2, !lit && x > 100);
  }
  return c;
}

// ---------- exports ----------
const SIZES = [0, 1, 2];
const quarters = { workshop, power: powerStation, centre: communityCentre, hall: townHall };

export const SPRITES = {
  backdrop: () => backdrop().px,
  tower: () => tower().px,
  water: () => water().px,
  "grant-pipe": () => grantPipe().px,
  padlock: () => padlock(false).px,
  "padlock-refused": () => padlock(true).px,
  "lights-on": () => lights("on").px,
  "lights-half": () => lights("half").px,
  "lights-off": () => lights("off").px,
  jar: () => jar().px,
  "price-tag": () => priceTag().px,
  "hooked-mail": () => hookedMail().px,
  contract: () => contract().px,
};
for (const [name, draw] of Object.entries(quarters))
  for (const s of SIZES) for (const lit of [true, false]) SPRITES[`${name}-${s}-${lit ? "lit" : "dark"}`] = () => draw(s, lit).px;

export const FIGURES = {
  "lakeside-town": () => figureTown().px,
};
