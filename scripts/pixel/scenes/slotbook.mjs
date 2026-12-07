// The SlotBook Simulator's pictures: 192 x 128, shown 3x on the handheld's picture screen.
//
// Each picture is drawn twice (idle frames 0 and 1: people breathe, rain falls) and written side by
// side. Rows 0-39 are only wall or sky, because the speech bubble sits there; every picture starts
// from the same colour on row 0 (PICTURE_TOP), so the screen can grow upwards for a long bubble.
// The names in PICTURES are what `picture:` in the game's YAML refers to.

import { Canvas, band, hash, noise } from "./kit.mjs";
import { person } from "./people.mjs";

export const PICTURE_W = 192;
export const PICTURE_H = 128;
export const PICTURE_TOP = "#120C2E";

const FLOOR = 100;
const WALL = {
  gym: ["#120C2E", "#1C1848", "#2A2A66", "#383E82", "#465498"],
  office: ["#120C2E", "#201444", "#34205E", "#4A2E74", "#604088"],
  meet: ["#120C2E", "#261438", "#44224A", "#62345A", "#80486A"],
  night: ["#120C2E", "#1A1648", "#28286A", "#40408A", "#6A5AA0"],
  red: ["#120C2E", "#34103A", "#6A1C3E", "#A83442", "#E8684A"],
  dawn: ["#120C2E", "#2A1C5A", "#5A3A86", "#B0608E", "#F2A07A"],
};

export function backdrop(c, ramp, y1 = FLOOR) {
  for (let y = 0; y < y1; y++)
    for (let x = 0; x < c.w; x++) c.set(x, y, y < 8 ? ramp[0] : band(ramp, (y - 6) / (y1 - 6), x, y, 0.35));
}
export function floor(c, [a, b, d], y0 = FLOOR) {
  c.rect(0, y0, c.w, c.h - y0, b);
  c.rect(0, y0, c.w, 2, a);
  c.rect(0, y0 + 11, c.w, 1, d);
  for (let i = -6; i < 14; i++) c.line(96 + (i - 4) * 18, y0 + 2, 96 + (i - 4) * 34, c.h, d);
}
export const shadow = (c, x, y, w, col) => {
  c.rect(x - w / 2, y, w, 2, col);
  c.rect(x - w / 2 + 2, y + 2, w - 4, 1, col);
};

/** A lit box: light on the top and left, shade on the right and bottom, dark edge. */
export function box(c, x, y, w, h, [dark, shade, mid, light]) {
  c.rect(x - 1, y - 1, w + 2, h + 2, dark);
  c.rect(x, y, w, h, mid);
  c.rect(x, y, w, 1, light);
  c.rect(x, y, 1, h, light);
  c.rect(x + w - 1, y + 1, 1, h - 1, shade);
  c.rect(x + 1, y + h - 1, w - 1, 1, shade);
}
export const WOOD = ["#2A1430", "#6A3440", "#A85E48", "#E09A62"];
export const STEEL = ["#140E30", "#5E5A86", "#9A96BC", "#D4D2EA"];
export const DARK = ["#0B0820", "#1E1844", "#342C66", "#5A5090"];
export const PAPER = ["#4E4A7A", "#B8B2D8", "#FFFDF7", "#FFFFFF"];
export const GOLD = ["#6A2E2A", "#C47A22", "#F2B42E", "#FFDC6E"];
export const GREEN = ["#0E4A40", "#1FA070", "#3DF5A0", "#B0FFD8"];
export const RED = ["#4E1230", "#A02838", "#FF5A4A", "#FFB09A"];
export const BLUE = ["#1E2A5E", "#3D79C4", "#7CC0F0", "#D6F0FF"];
export const DULL = ["#140E30", "#342C5C", "#5E5A86", "#9A96BC"];

// ---------- props ----------
/** Spin bike: flywheel, frame, saddle, bars. y is the floor. */
function bike(c, x, y, accent = GOLD) {
  c.ellipse(x + 5, y - 7, 6.4, 6.4, "#140E30");
  c.ellipse(x + 5, y - 7, 5.4, 5.4, (px, py, u, v) => (u + v < -0.5 ? "#D4D2EA" : u + v < 0.5 ? "#9A96BC" : "#5E5A86"));
  c.ellipse(x + 5, y - 7, 2.2, 2.2, accent[2]);
  for (const o of [0, 1]) {
    c.line(x + 6, y - 9 + o, x + 19, y - 9 + o, accent[o ? 1 : 3]);
    c.line(x + 17 + o, y - 9, x + 19 + o, y - 20, o ? STEEL[1] : STEEL[3]);
    c.line(x + 5 + o, y - 12, x + 3 + o, y - 22, o ? STEEL[1] : STEEL[3]);
  }
  c.rect(x + 15, y - 22, 9, 3, "#140E30");
  c.rect(x + 16, y - 22, 6, 1, "#5E5A86");
  c.rect(x - 1, y - 24, 7, 2, "#140E30");
  c.rect(x - 1, y - 24, 4, 1, "#9A96BC");
  c.rect(x - 1, y - 1, 24, 2, "#140E30");
  c.rect(x, y - 1, 21, 1, "#5E5A86");
}
function rack(c, x, y) {
  for (const dy of [-26, -13, 0]) {
    c.rect(x, y + dy, 40, 2, STEEL[1]);
    c.rect(x, y + dy, 40, 1, STEEL[3]);
    if (dy === -26) continue;
    for (let i = 0; i < 4; i++) {
      const cols = [RED, GOLD, GREEN, BLUE][i], dx = x + 2 + i * 10;
      c.rect(dx + 2, y + dy - 4, 3, 1, STEEL[3]);
      box(c, dx, y + dy - 6, 2, 5, cols);
      box(c, dx + 5, y + dy - 6, 2, 5, cols);
    }
  }
  c.rect(x, y - 26, 2, 28, STEEL[2]);
  c.rect(x + 38, y - 26, 2, 28, STEEL[1]);
}
function desk(c, x, y, w, h = 18) {
  box(c, x, y, w, 4, WOOD);
  box(c, x + 3, y + 5, w - 6, h - 5, ["#2A1430", "#4A2438", "#7A4240", "#A85E48"]);
}
/** A laptop seen from behind. */
function laptop(c, x, y) {
  box(c, x, y - 10, 16, 9, STEEL);
  c.rect(x + 7, y - 6, 2, 2, "#3DF5A0");
  box(c, x - 1, y - 1, 18, 1, STEEL);
}
function monitor(c, x, y, w, h) {
  box(c, x, y, w, h, DARK);
  c.rect(x + 3, y + 3, w - 6, h - 6, "#0B1030");
  c.rect(x + w / 2 - 4, y + h + 1, 8, 5, STEEL[1]);
  c.rect(x + w / 2 - 4, y + h + 1, 2, 5, STEEL[2]);
  box(c, x + w / 2 - 10, y + h + 6, 20, 1, STEEL);
}
function plant(c, x, y) {
  box(c, x - 4, y - 8, 9, 7, RED);
  for (const [dx, dy, r] of [[0, -16, 5], [-5, -13, 3.6], [5, -13, 3.6], [1, -21, 3.4]])
    c.ellipse(x + dx, y + dy, r, r, (px, py, u, v) => (u + v < -0.4 ? "#9BDC5A" : u + v < 0.5 ? "#3DB04E" : "#1E7A4A"));
}
function envelope(c, x, y) {
  box(c, x, y, 16, 11, PAPER);
  c.line(x, y, x + 8, y + 5, "#9A96BC");
  c.line(x + 15, y, x + 8, y + 5, "#9A96BC");
}
function badge(c, x, y, n) {
  c.ellipse(x, y, 5, 5, RED[0]);
  c.ellipse(x, y, 4, 4, RED[2]);
  c.text(x - 1, y - 2, n, "#FFFDF7");
}
/** A window on to rainy Dublin, with the Poolbeg chimneys. */
function windowView(c, x, y, w, h, f) {
  box(c, x - 2, y - 2, w + 4, h + 4, STEEL);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) c.set(x + i, y + j, band(["#1A1648", "#28286A", "#40408A", "#7A62A4"], j / h, x + i, y + j, 0.4));
  for (const o of [0, 7]) for (let j = 8; j < h; j++) c.rect(x + w - 15 + o, y + j, 3, 1, Math.floor(j / 4) % 2 ? "#E8E4F4" : "#E0504A");
  for (let i = 0; i < w; i += 7) {
    const t = 6 + Math.floor(hash(i, w) * h * 0.35);
    c.rect(x + i, y + h - t, Math.min(6, w - i), t, "#161238");
    for (let j = 2; j < t - 1; j += 3) if (hash(i, j, 4) > 0.45) c.set(x + i + 2, y + h - t + j, "#F6C46A");
  }
  for (let i = 0; i < w * h * 0.012; i++) {
    const rx = Math.floor(hash(i, 1) * w), ry = Math.floor((hash(i, 2) * h + f * 5) % (h - 1));
    c.rect(x + rx, y + ry, 1, 2, "#8FA9DE");
  }
  c.rect(x + w / 2 - 1, y, 2, h, STEEL[2]);
}
function whiteboard(c, x, y, w, h) {
  box(c, x, y, w, h, STEEL);
  c.rect(x + 2, y + 2, w - 4, h - 4, "#F4F0FF");
  c.rect(x + 2, y + h - 4, w - 4, 2, "#D8D2EE");
  c.rect(x + 8, y + h + 1, w - 16, 2, STEEL[1]);
  c.rect(x + 12, y + h, 6, 1, RED[2]);
  c.rect(x + 20, y + h, 6, 1, BLUE[1]);
}
function coinProp(c, x, y, r = 8) {
  c.ellipse(x, y, r + 1, r + 1, GOLD[0]);
  c.ellipse(x, y, r, r, (px, py, u, v) => (u + v < -0.7 ? "#FFF6D0" : u + v < 0.3 ? GOLD[3] : u + v < 0.8 ? GOLD[2] : GOLD[1]));
  c.text(x - 3, y - 5, "€", GOLD[0], 2);
}
/** A text message. */
function sms(c, x, y, cols = GREEN) {
  box(c, x, y, 15, 9, cols);
  c.rect(x + 3, y + 9, 2, 2, cols[2]);
  c.rect(x + 3, y + 3, 9, 1, cols[0]);
  c.rect(x + 3, y + 5, 6, 1, cols[0]);
}
/** The comic-book cross of an annoyed person. */
function anger(c, x, y) {
  for (const [a, b, w, h] of [[0, 2, 3, 1], [2, 0, 1, 3], [4, 0, 1, 3], [4, 2, 3, 1], [0, 4, 3, 1], [2, 4, 1, 3], [4, 4, 3, 1], [4, 4, 1, 3]])
    c.rect(x + a, y + b, w, h, "#FF5A4A");
}
function star(c, x, y, col = "#FFF6D0") {
  c.rect(x - 1, y, 3, 1, col);
  c.rect(x, y - 1, 1, 3, col);
}
/** Bars standing on y. `cols` is one ramp, or one per bar. */
function bars(c, x, y, heights, cols, w = 6, gap = 3) {
  heights.forEach((h, i) => {
    const k = Array.isArray(cols[0]) ? cols[i] : cols, bx = x + i * (w + gap);
    c.rect(bx, y - h, w, h, k[2]);
    c.rect(bx, y - h, w, 1, k[3]);
    c.rect(bx + w - 1, y - h, 1, h, k[1]);
  });
}
/** A stick person in a queue diagram. */
function token(c, x, y, col) {
  c.ellipse(x + 2.5, y, 2.4, 2.4, col);
  c.rect(x, y + 4, 6, 8, col);
}
function tag(c, x, y, word, cols) {
  box(c, x, y, word.length * 8 + 7, 14, cols);
  c.text(x + 4, y + 2, word, cols[0], 2);
}
function arrow(c, x, y, w, col) {
  c.rect(x, y, w, 2, col);
  for (let i = 0; i < 4; i++) c.rect(x + w - 1 + i, y - 3 + i, 1, 8 - i * 2, col);
}
function gymFront(c, x, y, { flag = false } = {}) {
  if (flag) {
    c.rect(x + 10, y - 30, 1, 13, STEEL[3]);
    c.rect(x + 11, y - 30, 9, 6, GREEN[2]);
    c.rect(x + 11, y - 30, 9, 1, GREEN[3]);
  }
  box(c, x, y - 17, 22, 17, ["#140E30", "#5A3A66", "#7E5278", "#B0789A"]);
  c.rect(x + 1, y - 16, 20, 7, GOLD[2]);
  c.text(x + 4, y - 15, "GYM", GOLD[0]);
  c.rect(x + 3, y - 7, 5, 7, "#140E30");
  c.rect(x + 11, y - 7, 8, 4, "#FFE9AE");
}
function flame(c, x, y, h, f) {
  for (let j = 0; j < h; j++) {
    const w = Math.max(1, Math.round((h - j) * 0.36 + noise(j * 0.5 + f * 2, x) * 2));
    const o = Math.round((noise(j * 0.3 + f, x + 9) - 0.5) * 6 * (j / h));
    c.rect(x - w + o, y - j, w * 2, 1, "#FF5A4A");
    if (j < h * 0.65) c.rect(x - Math.round(w / 2) + o, y - j, w, 1, "#FFB02E");
    if (j < h * 0.3) c.rect(x - Math.round(w / 4) + o, y - j, Math.max(1, Math.round(w / 2)), 1, "#FFF6D0");
  }
}

// ---------- rooms ----------
function gym(c) {
  backdrop(c, WALL.gym);
  c.rect(0, 88, c.w, 2, "#F6C46A");
  c.rect(0, 90, c.w, 1, "#B8662A");
  floor(c, ["#5A4A80", "#2C2450", "#221A42"]);
}
function gymSign(c, x = 72, y = 46) {
  box(c, x, y, 49, 10, ["#140E30", "#1C1848", "#241C48", "#5A4A80"]);
  c.text(x + 4, y + 2, "POWERHOUSE", "#F6C46A");
}
function office(c, f) {
  backdrop(c, WALL.office);
  windowView(c, 10, 46, 46, 34, f);
  floor(c, ["#7A4E7E", "#3A2454", "#2E1C46"]);
}
/** You at your desk, with a big monitor (64 x 40 of screen) that `draw(x, y)` fills. */
function atDesk(c, f, draw, { face = "ok", look = 1, cto = false } = {}) {
  office(c, f);
  plant(c, 180, FLOOR + 2);
  person(c, "you", 66, 102, { seated: true, arms: "type", face, look, f });
  monitor(c, 90, 44, 70, 46);
  draw(93, 47);
  desk(c, 34, 99, 136, 22);
  box(c, 42, 92, 6, 6, RED);
  c.rect(49, 93, 2, 3, RED[1]);
  c.set(f ? 44 : 46, f ? 88 : 89, "#B8B2D8");
  if (cto) person(c, "cto", 18, 119, { arms: "hips", look: 1, f: 1 - f });
}
/** The whiteboard (92 x 36 of it for `draw`), with your CTO on the left and you on the right. */
function board(c, f, draw, { cto = "ok", you = "ok" } = {}) {
  backdrop(c, WALL.office);
  floor(c, ["#7A4E7E", "#3A2454", "#2E1C46"]);
  whiteboard(c, 46, 42, 100, 46);
  draw(50, 46);
  shadow(c, 26, 116, 18, "#221438");
  shadow(c, 168, 116, 18, "#221438");
  person(c, "cto", 26, 117, { face: cto, look: 1, f });
  person(c, "you", 168, 117, { look: -1, arms: "pointL", face: you, f: 1 - f });
}
/** The pitch: you by the wall screen, the CEO and CTO at the table. */
function meeting(c, f, o = {}) {
  backdrop(c, WALL.meet);
  floor(c, ["#9A5A72", "#4A2444", "#3A1C38"]);
  box(c, 8, 42, 62, 40, DARK);
  c.rect(11, 45, 56, 34, "#0B1030");
  const chart = o.chart ?? "up";
  if (chart === "up") bars(c, 18, 74, [6, 11, 17, 24], GREEN, 8, 4);
  if (chart === "flat") bars(c, 18, 74, [8, 8, 9, 8], RED, 8, 4);
  if (chart === "code")
    for (let i = 0; i < 9; i++) c.rect(14 + (i % 3) * 4, 48 + i * 3, 12 + Math.floor(hash(i, 3) * 26), 1, ["#7CC0F0", "#3DF5A0", "#F6C46A"][i % 3]);
  if (chart === "queue") for (let i = 0; i < 5; i++) token(c, 16 + i * 10, 58, i < 2 ? GREEN[2] : "#6A6496");
  if (!o.empty) {
    shadow(c, 92, 115, 18, "#2E1630");
    person(c, "you", 92, 116, { arms: o.arms ?? "pointL", face: o.you ?? "ok", look: 1, f });
    person(c, "ceo", 132, 98, { seated: true, arms: o.ceoArms ?? "type", face: o.ceo ?? "ok", look: -1, f });
    person(c, "cto", 168, 98, { seated: true, arms: o.ctoArms ?? "type", face: o.cto ?? "ok", look: -1, f: 1 - f });
  }
  box(c, 112, 95, 78, 5, WOOD);
  box(c, 116, 101, 72, 18, ["#2A1430", "#4A2438", "#6A3440", "#8E4C44"]);
  box(c, 146, 92, 8, 2, PAPER);
}
function street(c, ramp, f, rain = false) {
  backdrop(c, ramp);
  for (let i = 0; i < c.w; i += 12) {
    const t = 14 + Math.floor(hash(i, 8) * 26);
    c.rect(i, FLOOR - t, 11, t, "#1A1440");
    for (let j = 3; j < t - 3; j += 4) for (const k of [2, 6]) if (hash(i + k, j, 2) > 0.5) c.rect(i + k, FLOOR - t + j, 2, 2, "#5A4A80");
  }
  c.rect(0, FLOOR, c.w, 28, "#2A2648");
  c.rect(0, FLOOR, c.w, 2, "#7A74A0");
  if (rain)
    for (let i = 0; i < 90; i++) {
      const y = Math.floor((hash(i, 22) * 128 + f * 7) % 124);
      if (y > 10) c.rect(Math.floor(hash(i, 21) * c.w), y, 1, 3, "#8FA9DE");
    }
}
const aoifeInGym = (pose, extra) => (c, f) => {
  gym(c);
  gymSign(c);
  rack(c, 12, 98);
  bike(c, 146, 102);
  shadow(c, 96, 116, 20, "#1A1438");
  person(c, "aoife", 96, 117, { f, ...pose });
  extra?.(c, f);
};
const MEMBERS = ["m1", "m2", "m3", "m4"];

// ---------- the pictures ----------
export const PICTURES = {
  title: (c, f) =>
    atDesk(c, f, (x, y) => {
      c.text(x + 10, y + 4, "SLOT", "#3DF5A0", 3);
      c.text(x + 10, y + 22, "BOOK", "#F6C46A", 3);
    }, { face: "happy" }),

  // Aoife and her gym
  "gym-ticket": (c, f) => {
    gym(c);
    gymSign(c, 18, 46);
    rack(c, 142, 98);
    person(c, "aoife", 92, 104, { seated: true, arms: "phone", face: "sad", f });
    desk(c, 58, 101, 72, 22);
    laptop(c, 64, 101);
    envelope(c, 108, 89);
    badge(c, 125, 88, "1");
  },
  "gym-aoife": aoifeInGym({ arms: "hips" }),
  "gym-yes": aoifeInGym({ arms: "up", face: "happy" }, (c) => {
    star(c, 72, 78);
    star(c, 122, 74);
    star(c, 128, 88, "#F6C46A");
  }),
  "gym-pay": aoifeInGym({ arms: "hold", face: "happy" }, (c) => {
    box(c, 101, 73, 22, 11, ["#7A3A1E", "#D07A3A", "#F6B06A", "#FFE0AE"]);
    c.text(106, 76, "€50", "#7A3A1E");
  }),
  "gym-awkward": aoifeInGym({ face: "sweat", look: -1 }),
  "gym-bikes": (c, f) => {
    // Four empty bikes, and eight people behind the rope
    gym(c);
    gymSign(c, 10, 46);
    for (let i = 0; i < 4; i++) bike(c, 6 + i * 27, 112, i % 2 ? GREEN : GOLD);
    [...MEMBERS].reverse().forEach((m, i) => person(c, m, 136 + i * 16, 103, { face: i % 2 ? "angry" : "flat", look: -1, f: (f + i) % 2 }));
    MEMBERS.forEach((m, i) => person(c, m, 130 + i * 17, 121, { face: i % 2 ? "flat" : "angry", look: -1, f: (f + i + 1) % 2 }));
    c.rect(114, 98, 2, 26, GOLD[3]);
    c.rect(116, 98, 1, 26, GOLD[1]);
    c.rect(112, 124, 7, 2, GOLD[1]);
    c.ellipse(115, 97, 2, 2, GOLD[3]);
  },
  "gym-phone": (c, f) => {
    // Ringing every no-show on the list
    gym(c);
    gymSign(c, 18, 46);
    box(c, 136, 46, 36, 44, PAPER);
    for (let i = 0; i < 5; i++) {
      c.rect(149, 51 + i * 8, 18, 2, "#9A96BC");
      for (let k = 0; k < 5; k++) {
        c.set(140 + k, 50 + i * 8 + k, RED[2]);
        c.set(144 - k, 50 + i * 8 + k, RED[2]);
      }
    }
    person(c, "aoife", 92, 104, { seated: true, arms: "phone", face: "flat", look: 1, f });
    desk(c, 58, 101, 72, 22);
    box(c, 64, 94, 14, 6, RED);
    c.rect(66, 92, 10, 2, RED[3]);
    envelope(c, 108, 89);
  },
  "gym-queue": (c, f) => {
    // Locked out of a full class
    gym(c);
    box(c, 6, 44, 46, 56, STEEL);
    c.rect(9, 47, 19, 52, "#1C1848");
    c.rect(30, 47, 19, 52, "#1C1848");
    c.text(14, 54, "FULL", RED[2], 2);
    person(c, "aoife", 56, 118, { arms: "up", face: "shock", look: 1, f });
    MEMBERS.forEach((m, i) => {
      const x = 94 + i * 27, y = 116 + (i % 2) * 4;
      person(c, m, x, y, { arms: i % 2 ? "up" : "hips", face: "angry", look: -1, f: (f + i) % 2 });
      if ((i + f) % 2) anger(c, x + 8, y - 44);
    });
  },

  // Your desk
  "desk-ship": (c, f) => {
    atDesk(c, f, (x, y) => {
      for (let i = 0; i < 9; i++) c.rect(x + 4 + (i % 3) * 4, y + 3 + i * 4, 14 + Math.floor(hash(i, 7) * 30), 2, ["#7CC0F0", "#3DF5A0", "#F6C46A"][i % 3]);
    }, { face: "happy" });
    sms(c, 166, 62 - f);
    sms(c, 172, 46 + f, BLUE);
  },
  "desk-backlog": (c, f) =>
    atDesk(c, f, (x, y) => {
      c.rect(x + 5, y + 5, 46, 4, DULL[2]);
      for (let i = 0; i < 4; i++) {
        c.rect(x + 5, y + 13 + i * 6, 54, 4, "#2A2450");
        c.rect(x + 8, y + 14 + i * 6, 24 + i * 5, 2, DULL[2]);
      }
      // A cobweb in the corner
      for (const [dx, dy] of [[0, 16], [8, 13], [14, 7], [17, 0]]) c.line(x + 63, y, x + 63 - dx, y + dy, "#9A96BC");
      for (const r of [0.45, 0.85]) {
        const p = [[0, 16], [8, 13], [14, 7], [17, 0]].map(([dx, dy]) => [x + 63 - dx * r, y + dy * r]);
        for (let i = 0; i < 3; i++) c.line(...p[i], ...p[i + 1], "#9A96BC");
      }
    }, { face: "flat", look: -1 }),
  "desk-data": (c, f) => atDesk(c, f, (x, y) => bars(c, x + 6, y + 37, [10, 26, 14, 12, 29, 9], [BLUE, GOLD, BLUE, BLUE, GOLD, BLUE]), { cto: true }),
  "data-noshow": (c, f) =>
    atDesk(c, f, (x, y) => {
      c.text(x + 20, y + 3, "18%", GOLD[3], 2);
      bars(c, x + 6, y + 38, [7, 20, 9, 8, 19, 6], [BLUE, RED, BLUE, BLUE, RED, BLUE]);
    }),
  "data-waitlist": (c, f) =>
    atDesk(c, f, (x, y) => {
      c.text(x + 20, y + 4, "70%", GOLD[3], 2);
      for (let i = 0; i < 10; i++) {
        c.rect(x + 4 + i * 6, y + 20, 3, 3, i < 7 ? GOLD[3] : "#3A3466");
        c.rect(x + 3 + i * 6, y + 24, 5, 9, i < 7 ? GOLD[2] : "#3A3466");
      }
    }, { face: "shock" }),
  "data-cancel": (c, f) =>
    atDesk(c, f, (x, y) => {
      for (let i = 0; i < 5; i++) {
        const k = i < 3 ? RED : DULL;
        const gx = x + 3 + i * 12;
        for (let j = 0; j < 5; j++) c.rect(gx + 4 - j, y + 14 + j, 1 + j * 2, 1, k[j ? 2 : 3]); // roof
        c.rect(gx + 1, y + 19, 7, 13, k[1]);
        c.rect(gx + 3, y + 21, 3, 3, i < 3 ? k[0] : "#FFE9AE");
        c.rect(gx + 3, y + 27, 3, 5, k[0]);
        if (i < 3) c.text(gx + 3, y + 5, "X", RED[2]);
      }
    }, { face: "shock" }),
  "data-compete": (c, f) =>
    atDesk(c, f, (x, y) => {
      for (const [dx, k, n] of [[5, BLUE, 2], [35, GOLD, 4]]) {
        box(c, x + dx, y + 5, 24, 30, k);
        coinProp(c, x + dx + 12, y + 14, 6);
        for (let i = 0; i < n; i++) c.rect(x + dx + 4, y + 25 + i * 2, 16, 1, k[0]);
      }
    }),
  "desk-inbox": (c, f) =>
    atDesk(c, f, (x, y) => {
      envelope(c, x + 10, y + 9);
      envelope(c, x + 34, y + 19);
      badge(c, x + 53, y + 11, "2");
      c.text(x + 14, y + 25, "X", RED[2], 2);
    }, { face: "shock", cto: true }),
  "desk-sums": (c, f) =>
    atDesk(c, f, (x, y) => {
      c.text(x + 14, y + 10, "€", GOLD[3], 4);
      c.text(x + 36, y + 10, "?", "#3DF5A0", 4);
    }, { look: -1, cto: true }),

  // The whiteboard
  board: (c, f) =>
    board(c, f, (x, y) => {
      sms(c, x + 6, y + 4);
      coinProp(c, x + 40, y + 9, 7);
      for (let i = 0; i < 2; i++) token(c, x + 60 + i * 8, y + 4, "#3D79C4");
      arrow(c, x + 78, y + 8, 6, "#3D79C4");
      for (const dx of [10, 37, 68]) c.text(x + dx, y + 23, "?", RED[2], 2);
    }),
  "build-sms": (c, f) =>
    board(c, f, (x, y) => {
      box(c, x + 37, y - 1, 18, 34, DARK);
      c.rect(x + 39, y + 2, 14, 26, "#F4F0FF");
      sms(c, x + 60, y + 2);
      sms(c, x + 16, y + 10, BLUE);
      sms(c, x + 64, y + 18);
    }),
  "build-deposit": (c, f) =>
    board(c, f, (x, y) => {
      coinProp(c, x + 22, y + 16, 11);
      arrow(c, x + 38, y + 15, 14, DULL[2]);
      bike(c, x + 64, y + 30);
    }, { cto: "flat" }),
  "build-waitlist": (c, f) =>
    board(c, f, (x, y) => {
      for (let i = 0; i < 4; i++) token(c, x + 4 + i * 9, y + 11, "#3D79C4");
      arrow(c, x + 43, y + 15, 12, RED[2]);
      bike(c, x + 64, y + 30);
    }, { cto: "happy", you: "happy" }),
  "build-both": (c, f) =>
    board(c, f, (x, y) => {
      sms(c, x + 4, y + 11);
      c.text(x + 23, y + 11, "+", DULL[2], 2);
      for (let i = 0; i < 2; i++) token(c, x + 36 + i * 9, y + 11, "#3D79C4");
      bike(c, x + 64, y + 30);
    }, { cto: "sweat" }),
  price: (c, f) =>
    board(c, f, (x, y) => {
      tag(c, x + 8, y + 1, "€0", GREEN);
      tag(c, x + 46, y + 1, "€10", GOLD);
      tag(c, x + 4, y + 18, "€25", BLUE);
      tag(c, x + 46, y + 18, "+€5", RED);
    }),
  priced: (c, f) => board(c, f, (x, y) => bars(c, x + 12, y + 33, [8, 12, 17, 22, 28], GREEN, 10, 4), { cto: "happy" }),

  // Tests
  "test-choose": (c, f) => board(c, f, (x, y) => [GREEN, GOLD, BLUE, RED].forEach((k, i) => box(c, x + 5 + i * 21, y + 24 - i * 7, 19, 10 + i * 7, k))),
  "test-door": (c, f) =>
    atDesk(c, f, (x, y) => {
      box(c, x + 7, y + 5, 50, 13, GREEN);
      c.text(x + 11, y + 9, "COMING SOON", GREEN[0]);
      c.text(x + 24, y + 25, "41", GOLD[3], 2);
      for (let i = 0; i < 7; i++) c.rect(x + 46, y + 15 + i, i + 1 - (i > 5 ? 3 : 0), 1, "#FFFDF7");
    }, { face: "happy" }),
  "test-wizard": (c, f) => {
    office(c, f);
    plant(c, 180, FLOOR + 2);
    shadow(c, 100, 116, 22, "#221438");
    person(c, "you", 100, 117, { arms: "hold", face: "happy", hat: "wizard", f });
    box(c, 109, 77, 7, 11, DARK);
    c.rect(110, 79, 5, 7, "#3DF5A0");
    sms(c, 124, 74 + f);
    sms(c, 142, 60 - f, BLUE);
    sms(c, 138, 88 - f, GOLD);
    for (const [x, y] of [[74, 78], [80, 94], [66, 96], [126, 60]]) star(c, x, y + f, "#FFDC6E");
  },
  "test-flag": (c, f) => {
    street(c, WALL.night, f);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) gymFront(c, 12 + i * 36, 90 + r * 34, { flag: true });
  },
  "test-launch": (c, f) => {
    street(c, WALL.dawn, f);
    for (let i = 0; i < 7; i++) if (i !== 3) gymFront(c, 4 + i * 27, 116);
    const x = 96, y = 52 - f;
    for (let j = 0; j < 22 + f * 5; j++) {
      const w = Math.max(2, 10 - Math.floor(j * 0.4));
      c.rect(x - Math.floor(w / 2), y + 24 + j, w, 1, j < 7 ? "#FFF6D0" : j < 14 ? "#FFB02E" : "#FF5A4A");
    }
    box(c, x - 12, y + 14, 5, 10, RED);
    box(c, x + 8, y + 14, 5, 10, RED);
    c.ellipse(x, y + 8, 8, 18, "#140E30");
    c.ellipse(x, y + 8, 7, 17, (a, b, u, v) => (v < -0.55 ? (u < 0 ? RED[2] : RED[1]) : u < -0.3 ? "#FFFFFF" : u < 0.4 ? "#E4E0F2" : "#9A96BC"));
    c.ellipse(x, y + 7, 3.4, 3.4, "#140E30");
    c.ellipse(x, y + 7, 2.4, 2.4, BLUE[2]);
  },
  burned: (c, f) => {
    street(c, WALL.red, f);
    box(c, 60, 52, 72, 50, ["#140E30", "#4A2444", "#6A3458", "#9A5274"]);
    gymSign(c, 72, 57);
    c.rect(88, 78, 16, 24, "#140E30");
    flame(c, 70, 99, 26, f);
    flame(c, 122, 99, 30, f + 3);
    ["m1", "m2", "aoife", "m3", "m4"].forEach((m, i) => {
      const x = 22 + i * 37;
      person(c, m, x, 122, { arms: "up", face: "angry", f: (f + i) % 2 });
      if ((i + f) % 2) anger(c, x + 9, 73);
    });
  },

  // The pitch
  pitch: (c, f) => meeting(c, f),
  "pitch-code": (c, f) => meeting(c, f, { chart: "code", ceo: "flat", cto: "sweat", you: "happy" }),
  "pitch-good": (c, f) => {
    meeting(c, f, { ceo: "happy", cto: "happy", you: "happy" });
    star(c, 114, 64);
    star(c, 150, 58);
    star(c, 186, 62, "#F6C46A");
  },
  "pitch-queue": (c, f) => meeting(c, f, { chart: "queue", ceo: "shock" }),
  "pitch-meh": (c, f) => meeting(c, f, { chart: "flat", ceo: "flat", you: "sweat" }),
  "pitch-bad": (c, f) => {
    meeting(c, f, { chart: "flat", ceo: "angry", cto: "flat", you: "sweat" });
    if (f) anger(c, 141, 54);
  },
  "ceo-asks": (c, f) => meeting(c, f, { ceoArms: "hold", arms: "down" }),

  // Endings
  "end-approved": (c, f) => {
    meeting(c, f, { arms: "up", ceo: "happy", cto: "happy", you: "happy", ceoArms: "up", ctoArms: "up" });
    for (let i = 0; i < 54; i++)
      c.rect(Math.floor(hash(i, 31) * 190), 42 + Math.floor((hash(i, 32) * 74 + f * 3) % 74), 2, hash(i, 33) > 0.5 ? 1 : 2, ["#3DF5A0", "#F6C46A", "#FF5A4A", "#7CC0F0"][i % 4]);
  },
  "end-removed": (c, f) => {
    street(c, WALL.night, f, true);
    shadow(c, 96, 119, 22, "#1E1A38");
    person(c, "you", 96, 120, { arms: "type", face: "sad", f });
    c.rect(88, 98, 5, 5, "#3DB04E");
    c.rect(98, 97, 5, 6, PAPER[2]);
    box(c, 85, 102, 22, 10, WOOD);
  },
  "end-paralysis": (c, f) => {
    // The meeting room, empty, and piles of research
    meeting(c, f, { empty: true });
    for (const [x, n] of [[78, 10], [98, 15], [20, 7]]) for (let i = 0; i < n; i++) box(c, x + (i % 3) - 1, 118 - i * 4, 16, 2, PAPER);
    c.ellipse(152, 58, 13, 13, "#140E30");
    c.ellipse(152, 58, 11.5, 11.5, "#F4F0FF");
    c.rect(152, 49, 1, 10, "#140E30");
    c.rect(152, 58, 7, 1, "#FF5A4A");
  },
  "end-wrong": (c, f) =>
    atDesk(c, f, (x, y) => {
      bars(c, x + 6, y + 37, [9, 10, 9, 10, 9, 10], RED);
      c.line(x + 4, y + 20, x + 59, y + 20, "#FFFDF7");
    }, { face: "sad" }),
};

/** Both idle frames of one picture, side by side, and where each person stands (% across). */
export function drawPicture(name) {
  let people = {};
  const strip = new Canvas(PICTURE_W * 2, PICTURE_H, PICTURE_TOP);
  for (const f of [0, 1]) {
    const c = new Canvas(PICTURE_W, PICTURE_H, PICTURE_TOP);
    PICTURES[name](c, f);
    people = Object.fromEntries(Object.entries(c.people ?? {}).map(([who, x]) => [who, Math.round((x / PICTURE_W) * 100)]));
    c.px.forEach((row, y) => row.forEach((v, x) => strip.set(x + f * PICTURE_W, y, v)));
  }
  return { strip: strip.px, people };
}
