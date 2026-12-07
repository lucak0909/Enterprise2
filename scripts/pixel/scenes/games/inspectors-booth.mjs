import { Canvas } from "../kit.mjs";
import { person } from "../people.mjs";
import { box, DARK, DULL, GOLD, GREEN, PAPER, RED, STEEL, WOOD, BLUE } from "../slotbook.mjs";

function office(visitor, prop = "paper") {
  const c = new Canvas(192, 128, "#120C2E");
  c.rect(0, 0, 192, 73, "#201444");
  c.rect(0, 0, 192, 5, "#120C2E");
  // Warm light in the booth window.
  box(c, 17, 8, 158, 62, DARK);
  c.rect(21, 12, 150, 54, "#322858");
  c.rect(23, 14, 146, 12, "#4E4C78");
  c.rect(23, 27, 146, 1, "#8A80A8");
  c.rect(23, 46, 146, 1, "#71678F");
  c.rect(23, 14, 1, 52, "#B8B2D8");
  c.rect(168, 14, 1, 52, "#342858");
  for (let i = 0; i < 7; i++) {
    c.rect(142 + (i % 4) * 6, 18 + Math.floor(i / 4) * 6, 4, 3, i < 3 ? GREEN[2] : GOLD[2]);
  }
  // A quiet wall gauge and a framed notice board.
  box(c, 143, 48, 25, 12, STEEL);
  for (let i = 0; i < 7; i++) c.rect(146 + i * 3, 53, 2, 4, DULL[2]);
  c.rect(0, 70, 192, 3, "#120C2E");

  // The visitors are ordinary people; their expressions stay calm and open.
  person(c, visitor, 97, 96, { arms: "hold", face: "ok", look: 0 });

  // Counter, clipped clipboard and a small lockable drawer.
  c.rect(14, 90, 164, 4, WOOD[3]);
  c.rect(11, 94, 170, 2, WOOD[0]);
  c.rect(19, 96, 154, 17, WOOD[2]);
  c.rect(20, 97, 152, 2, WOOD[3]);
  c.rect(26, 113, 5, 12, WOOD[0]);
  c.rect(161, 113, 5, 12, WOOD[0]);
  c.rect(31, 116, 130, 2, "#2A1430");

  // Paperwork sits in the same place in every turn.
  box(c, 40, 81, 37, 19, PAPER);
  c.rect(46, 86, 24, 1, "#9A96BC");
  c.rect(46, 90, 20, 1, "#9A96BC");
  c.rect(46, 94, 16, 1, "#9A96BC");
  c.rect(73, 83, 3, 3, GOLD[2]);

  if (prop === "chocolate") {
    box(c, 112, 84, 22, 14, WOOD);
    c.rect(116, 80, 14, 5, "#6E375B");
    for (const [x, y] of [[118, 86], [125, 87], [121, 93], [130, 92]]) c.rect(x, y, 3, 3, "#6A2E3A");
  }
  if (prop === "hamper") {
    box(c, 109, 84, 29, 15, WOOD);
    c.rect(111, 81, 25, 4, "#5E3A66");
    c.rect(120, 79, 7, 3, GOLD[2]);
    c.rect(118, 82, 2, 3, GOLD[1]);
    c.rect(127, 82, 2, 3, GOLD[1]);
    c.rect(113, 87, 4, 4, "#6A2E3A");
    c.rect(121, 88, 4, 4, "#6A2E3A");
    c.rect(130, 86, 4, 4, "#6A2E3A");
  }
  return c.px;
}

function cashBox() {
  const c = new Canvas(320, 96, "#201444");
  c.rect(0, 0, 320, 59, "#2A1C4E");
  box(c, 28, 8, 264, 52, DARK);
  c.rect(34, 15, 252, 1, "#8B73B0");
  c.rect(33, 22, 254, 1, "#342858");
  // Desk surface and shadow.
  c.rect(0, 63, 320, 5, WOOD[0]);
  c.rect(0, 63, 320, 2, WOOD[3]);
  c.rect(15, 68, 290, 28, "#3A2036");
  c.rect(18, 68, 284, 2, WOOD[2]);
  // Locked cash box.
  box(c, 127, 24, 66, 39, WOOD);
  c.rect(133, 31, 54, 24, "#4A2938");
  c.rect(137, 34, 46, 17, "#78434A");
  c.rect(152, 40, 16, 16, STEEL[0]);
  c.rect(155, 43, 10, 10, STEEL[2]);
  c.rect(159, 45, 3, 5, GOLD[2]);
  c.rect(157, 48, 7, 2, GOLD[3]);
  // Two keys, separate and clearly visible on the desk.
  c.ellipse(86, 81, 7, 7, GOLD[0]);
  c.ellipse(86, 81, 3, 3, "#201444");
  c.line(93, 81, 117, 81, GOLD[2]);
  c.rect(109, 81, 2, 8, GOLD[1]);
  c.rect(116, 81, 2, 5, GOLD[1]);
  c.ellipse(236, 81, 7, 7, STEEL[0]);
  c.ellipse(236, 81, 3, 3, "#201444");
  c.line(243, 81, 267, 81, STEEL[3]);
  c.rect(259, 81, 2, 8, STEEL[2]);
  c.rect(266, 81, 2, 5, STEEL[2]);
  return c.px;
}

function ftxFlow() {
  const c = new Canvas(192, 96, "#1C1440");
  // Customer deposits enter the exchange, then move to a related trading firm.
  box(c, 7, 30, 48, 34, BLUE);
  for (const [x, y] of [[18, 40], [28, 48], [39, 39], [27, 56]]) {
    c.ellipse(x, y, 4, 4, GOLD[2]);
    c.ellipse(x, y, 2, 2, GOLD[3]);
  }
  c.line(57, 47, 75, 47, GOLD[2]);
  c.line(71, 43, 75, 47, GOLD[2]);
  c.line(71, 51, 75, 47, GOLD[2]);
  box(c, 78, 26, 54, 42, ["#4E1230", "#A02838", "#C4444A", "#FF9A80"]);
  c.rect(87, 35, 12, 23, RED[0]);
  c.rect(103, 42, 12, 16, RED[1]);
  c.rect(119, 31, 7, 27, RED[2]);
  c.line(134, 47, 153, 47, RED[2]);
  c.line(149, 43, 153, 47, RED[2]);
  c.line(149, 51, 153, 47, RED[2]);
  // Missing customer funds shown as an empty vault outline.
  box(c, 157, 30, 28, 34, ["#342C5C", "#5E5A86", "#4A426E", "#9A96BC"]);
  c.rect(166, 38, 10, 18, "#1C1440");
  c.rect(169, 41, 4, 12, "#342C5C");
  for (let i = 0; i < 4; i++) c.rect(11 + i * 12, 76, 5, 3, i < 2 ? BLUE[2] : DULL[2]);
  for (let i = 0; i < 4; i++) c.rect(91 + i * 9, 76, 4, 3, RED[2]);
  return c.px;
}

function stamp(palette) {
  const c = new Canvas(68, 32, null);
  box(c, 4, 3, 60, 25, palette);
  c.rect(12, 10, 44, 2, palette[3]);
  c.rect(12, 19, 44, 2, palette[0]);
  return c.px;
}

export const SPRITES = {
  "case-procurement": () => office("m1"),
  "case-chocolate": () => office("aoife", "chocolate"),
  "look-tender": () => office("aoife", "chocolate"),
  "look-hamper": () => office("aoife", "hamper"),
  "case-board-adviser": () => office("m2"),
  "case-users": () => office("ceo"),
  "case-rent": () => office("m3"),
  "case-bank": () => office("cto"),
  "case-speed-up": () => office("m4"),
  "stamp-fine": () => stamp(GREEN),
  "stamp-disclose": () => stamp(GOLD),
  "stamp-red-flag": () => stamp(RED),
};

export const FIGURES = {
  "cash-box": cashBox,
  "ftx-flow": ftxFlow,
};
