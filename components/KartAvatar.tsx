import type { CSSProperties } from "react";
import { mix, tones } from "@/lib/pixelTones";
import type { HairColour, Look, Paint, SkinTone, TeamMember } from "@/lib/team";

/*
 * The team's cartoon drivers, drawn as pixel art from the data in lib/team.ts. One light from the
 * top left and one dark outline, as in KartSprite. The kart drives left; the driver looks out at
 * you through an open-face helmet. Someone with no `look` yet gets a grey kart and a closed visor.
 */
const OUTLINE = "#0B0820";
const GLASS = "#BFE9FF";
const GREY: Paint = ["#9A98A8"];

/** [shade, base, light] */
type Ramp = readonly [string, string, string];

const HAIR: Record<HairColour, Ramp> = {
  black: ["#15121F", "#2A2438", "#4C4462"],
  brownBlack: ["#1E1219", "#372022", "#5A3A36"],
  darkBrown: ["#2C1820", "#4A2A28", "#70463A"],
  brown: ["#4A2624", "#74432E", "#A0683F"],
  lightBrown: ["#7A4E30", "#AC7A46", "#D6A767"],
  blonde: ["#C08A34", "#F0C558", "#FFE899"],
};

const SKIN: Record<SkinTone, Ramp> = {
  fair: ["#E0A084", "#FFD3B8", "#FFE8D8"],
  light: ["#D69C74", "#F8CFA4", "#FFE6C8"],
  tanned: ["#B87850", "#E3AC7C", "#F6CBA0"],
  deepTan: ["#9C6240", "#D2986A", "#EABB90"],
  brown: ["#8A5238", "#C08458", "#DCA678"],
};

type Grid = (string | null)[][];

class Pixels {
  grid: Grid;
  constructor(
    readonly w: number,
    readonly h: number,
  ) {
    this.grid = Array.from({ length: h }, () => Array<string | null>(w).fill(null));
  }
  set(x: number, y: number, c: string) {
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.grid[y]![x] = c;
  }
  rect(x: number, y: number, w: number, h: number, c: string) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, c);
  }
  /** An ellipse filled by `colour(nx, ny)`, where nx and ny run from -1 to 1 across it. */
  oval(cx: number, cy: number, rx: number, ry: number, colour: (nx: number, ny: number, x: number, y: number) => string | null) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        const c = colour(nx, ny, x, y);
        if (c) this.set(x, y, c);
      }
  }
  /** Rows of characters from (x, y); "." and unknown characters are skipped. */
  map(x: number, y: number, rows: readonly string[], colours: Record<string, string>) {
    rows.forEach((row, j) =>
      [...row].forEach((ch, i) => {
        const c = colours[ch];
        if (c) this.set(x + i, y + j, c);
      }),
    );
  }
  /** Every empty pixel beside the drawing (not diagonally, which keeps corners round). */
  outline() {
    const solid = this.grid.map((row) => row.map((c) => c !== null));
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++)
        if (!solid[y]![x] && (solid[y]![x - 1] || solid[y]![x + 1] || solid[y - 1]?.[x] || solid[y + 1]?.[x]))
          this.set(x, y, OUTLINE);
  }
}

/** One <path> per colour, made of 1px-high runs: far smaller in the page than a rect per run. */
function GridPaths({ grid }: { grid: Grid }) {
  const runs = new Map<string, string>();
  grid.forEach((row, y) => {
    for (let x = 0; x < row.length; ) {
      const c = row[x];
      let end = x + 1;
      while (end < row.length && row[end] === c) end++;
      if (c) runs.set(c, `${runs.get(c) ?? ""}M${x} ${y}h${end - x}v1H${x}z`);
      x = end;
    }
  });
  return [...runs].map(([fill, d]) => <path key={fill} fill={fill} d={d} />);
}

/** The colour of a paint job at `t` (0 to 1) across it; `stripe` marks where a second colour goes. */
function paintAt(paint: Paint, t: number, stripe: boolean): string {
  if (paint.length === 3) return paint[Math.min(2, Math.floor(t * 3))]!;
  return (stripe && paint[1]) || paint[0];
}

/* ---------- The head: 28x27 ---------- */

const HEAD_W = 28;
const HEAD_H = 27;

/** Fringes, 16 wide, laid across the forehead under the helmet's brim. h light, H base, s shade. */
const FRINGE: Record<Look["hair"], readonly string[]> = {
  pigtails: ["hhHHHHHHHHHHHHHs", "hHHHHHsssHHHHHHs", "hHHHs.....sHHHHs", "hHs.........sHHs", "Hs............ss"],
  long: ["hhHHHHHHsHHHHHHs", "hHHHHHHs.sHHHHHs", "hHHHHs.....sHHHs", "hHHs.........sHs", "HHs...........ss"],
  swept: ["hhhHHHHHHHHHHHHs", "hhHHHHHHHHHHHHss", "HHHHHHHHHHHss.Hs", ".sHHHHHss.....ss", "...sss.........s"],
  spiky: ["hHhHHHHHHHHHHHHs", "HHhHHHhHHHHHHHss", "HsHHHsHHHsHHHsHs", "H..Hs..Hs..Hs.Hs", "s..............s"],
  straight: ["hhhhHHHHHHHHHHHs", "hhHHHHHHHHHHHHHs", "hHHHHHHHHHHHHHHs", "HsHHsHHHsHHHsHHs", "Hs............ss"],
  wavy: ["hhHHhhHHHHhHHHHs", "hHHHHHHHHHHHHHHs", "HHHsHHHHsHHHHsHs", "HHs..sHs..sHs.Hs", "Hs.............s"],
};

/** Draws the head with its top left at (ox, oy). */
function drawHead(p: Pixels, ox: number, oy: number, look?: Look) {
  const cx = ox + 13.5;
  const helmet = look?.helmet ?? GREY;
  const helmetColour = (nx: number, ny: number, x: number) => {
    const t = tones(paintAt(helmet, (nx + 1) / 2, Math.abs(x - cx) < 3));
    const light = -nx * 0.7 - ny;
    const edge = nx * nx + ny * ny;
    if (light > 0.75 && edge > 0.4 && edge < 0.72 && nx < -0.1) return t.top;
    if (light > 0.45) return t.lit;
    return nx > 0.62 || light < -0.6 ? t.dark : t.base;
  };

  // Hair that hangs outside the helmet goes behind it.
  if (look) {
    const [s, H, h] = HAIR[look.hairColour];
    if (look.hair === "long") {
      for (const side of [-1, 1]) {
        const x = side < 0 ? ox + 2 : ox + 20;
        p.rect(x, oy + 13, 6, 12, H);
        p.rect(side < 0 ? x : x + 1, oy + 14, 1, 10, side < 0 ? h : s);
        p.rect(x + 3, oy + 15, 1, 11, s);
        p.rect(x + (side < 0 ? 1 : 2), oy + 25, 3, 1, side < 0 ? H : s);
      }
    } else if (look.hair === "pigtails") {
      for (const side of [-1, 1]) {
        const x = side < 0 ? ox + 3 : ox + 24;
        p.oval(x, oy + 21, 2.9, 4.6, (nx, ny) => (nx < -0.3 && ny < 0.5 ? h : nx > 0.4 || ny > 0.7 ? s : H));
        p.rect(x - 1, oy + 16, 3, 2, tones(look.helmet[0]).top); // hair tie
      }
    } else {
      // Short hair shows at the nape, either side of the jaw.
      p.rect(ox + 5, oy + 18, 3, 3, H);
      p.rect(ox + 20, oy + 18, 3, 3, s);
    }
  }

  p.oval(cx, oy + 11.5, 12, 11, (nx, ny, x, y) => (y <= oy + 19 ? helmetColour(nx, ny, x) : null));

  if (!look) {
    // No look yet: the visor is down.
    p.oval(cx, oy + 14, 9.5, 8, (nx, ny, x) => helmetColour(nx * 0.6, ny * 0.6, x));
    p.rect(ox + 4, oy + 10, 20, 7, "#2B2350");
    p.rect(ox + 5, oy + 9, 18, 1, "#2B2350");
    p.rect(ox + 5, oy + 17, 18, 1, "#2B2350");
    p.rect(ox + 6, oy + 10, 9, 2, "#5A4F9A");
    p.rect(ox + 6, oy + 12, 4, 1, "#5A4F9A");
    p.rect(ox + 11, oy + 19, 6, 1, "#646275");
    return;
  }

  // The face, then the fringe over it.
  const [s0, s1, s2] = SKIN[look.skin];
  const [h0, h1, h2] = HAIR[look.hairColour];
  p.rect(ox + 6, oy + 9, 16, 9, s1);
  p.oval(cx, oy + 15, 8.2, 8, (nx, ny, _x, y) => (y < oy + 9 ? null : ny > 0.82 || nx > 0.86 ? s0 : s1));
  p.rect(ox + 7, oy + 14, 1, 3, s2);
  p.map(ox + 6, oy + 8, FRINGE[look.hair], { s: h0, H: h1, h: h2 });

  // Eyes look a little left, the way the kart is going.
  const ink = "#1C1433";
  for (const x of [ox + 8, ox + 16]) {
    p.rect(x, oy + 14, 3, 4, ink);
    p.rect(x, oy + 14, 1, 2, "#FFFFFF");
    p.set(x + 2, oy + 17, "#5A4F9A");
  }
  if (look.lashes) {
    p.set(ox + 7, oy + 13, ink);
    p.set(ox + 19, oy + 13, ink);
  }
  const blush = mix(s1, "#FF5A78", 0.35);
  p.rect(ox + 6, oy + 18, 2, 1, blush);
  p.rect(ox + 19, oy + 18, 2, 1, blush);
  // An open smile
  p.rect(ox + 11, oy + 19, 5, 1, "#7A2438");
  p.rect(ox + 12, oy + 19, 3, 1, "#FFFFFF");
  p.rect(ox + 12, oy + 20, 3, 1, "#7A2438");

  // The visor, pushed up, over the brim
  p.rect(ox + 5, oy + 5, 18, 2, GLASS);
  p.rect(ox + 6, oy + 4, 16, 1, mix(GLASS, "#FFFFFF", 0.6));
  p.rect(ox + 15, oy + 5, 8, 2, mix(GLASS, "#5FB6FF", 0.45));
  p.rect(ox + 5, oy + 7, 18, 1, tones(look.helmet[0]).deep);
}

function headGrid(look?: Look): Grid {
  const p = new Pixels(HEAD_W, HEAD_H);
  drawHead(p, 0, 0, look);
  p.outline();
  return p.grid;
}

/* ---------- The kart: 66x50, facing left ---------- */

const KART_W = 66;
const KART_H = 50;
const GROUND = 47;
/** [centre x, radius] of each tyre. */
const FRONT = [12, 6] as const;
const BACK = [48, 7] as const;

/** Where the top of the bodywork is at column x: a low nose rising to the cockpit, then a rear pod. */
function bodyTop(x: number): number {
  if (x < 5) return 39;
  if (x < 20) return Math.round(38 - (x - 5) * 0.33);
  if (x < 40) return 32;
  return 34;
}

function kartGrid(look?: Look): Grid {
  const p = new Pixels(KART_W, KART_H);
  const paint = look?.kart ?? GREY;
  const suit = tones(mix(paint[0], "#3A3170", 0.6));

  // Seat back and engine, then the driver.
  p.rect(43, 25, 4, 12, "#3B3946");
  p.rect(43, 25, 1, 12, "#646275");
  p.rect(48, 29, 8, 6, "#7D7A8C");
  p.rect(48, 29, 8, 1, "#E4E2EE");
  p.rect(50, 31, 5, 1, "#3B3946");
  p.rect(50, 33, 5, 1, "#3B3946");
  p.rect(56, 31, 5, 2, "#9A98A8");
  p.rect(60, 31, 1, 2, OUTLINE);
  p.rect(28, 25, 15, 9, suit.base);
  p.rect(28, 25, 2, 9, suit.lit);
  p.rect(41, 25, 2, 9, suit.dark);
  // The arm, a white glove and the steering wheel
  p.rect(22, 28, 9, 3, suit.lit);
  p.rect(22, 30, 9, 1, suit.dark);
  p.rect(18, 25, 2, 8, "#3B3946");
  p.rect(19, 27, 4, 4, "#FFFDF7");
  p.rect(19, 30, 4, 1, "#D6CFE6");
  drawHead(p, 21, 1, look);

  // Bodywork
  for (let x = 2; x < 60; x++) {
    const top = bodyTop(x);
    for (let y = top; y < 44; y++) {
      const t = tones(paintAt(paint, (x - 2) / 58, y >= 37 && y <= 39));
      const d = y - top;
      p.set(x, y, d === 0 ? t.top : d === 1 ? t.lit : y > 42 ? t.deep : y > 40 ? t.dark : t.base);
    }
  }
  // Nose bumper and floor rail
  p.rect(0, 40, 3, 4, "#E4E2EE");
  p.rect(0, 43, 3, 1, "#7D7A8C");
  p.rect(18, 43, 24, 1, "#9A98A8");
  p.outline();
  return p.grid;
}

/** The still part of a tyre, lit on its top-left rim. */
function tyreGrid(): Grid {
  const p = new Pixels(KART_W, KART_H);
  for (const [cx, r] of [FRONT, BACK]) {
    const cy = GROUND - r;
    p.oval(cx - 0.5, cy - 0.5, r, r, (nx, ny) => {
      const d = Math.hypot(nx, ny);
      if (d > 0.8 && -nx - ny > 0.7) return "#858296";
      return d > 0.8 ? "#34313F" : "#1E1C26";
    });
  }
  p.outline();
  return p.grid;
}

/** The hub turns a quarter at a time, so its pixels stay on the grid. */
function Hub({ cx, r }: { cx: number; r: number }) {
  const cy = GROUND - r;
  return (
    <g className="ka-spin">
      <path fill="#B9B6C8" d={`M${cx - 2} ${cy - 3}h4v1h1v4h-1v1h-4v-1h-1v-4h1z`} />
      <path fill="#FFFDF7" d={`M${cx - 2} ${cy - 3}h2v3h-3v-2h1z`} />
      <path fill="#3B3946" d={`M${cx - 1} ${cy - 1}h2v2h-2zM${cx + 1} ${cy + 1}h1v1h-1z`} />
    </g>
  );
}

/** Speed lines and dust thrown up behind the back tyre. */
function Trail() {
  return (
    <g className="ka-trail" fill="#FFFDF7">
      <path opacity="0.5" d="M54 16h9v1h-9zM57 22h8v1h-8z" />
      <path opacity="0.55" d="M57 43h3v3h-3zM61 41h2v2h-2zM62 45h2v1h-2z" />
      <path opacity="0.3" d="M58 46h6v1h-6zM64 42h2v2h-2z" />
    </g>
  );
}

/**
 * A person from lib/team.ts in their kart, or (`variant="head"`) just their helmet, for small
 * sizes. `scale` is CSS pixels per art pixel: keep it whole so edges stay sharp, or size the
 * picture in CSS through `className`. `decorative` is for when their name is in text beside it.
 */
export function KartAvatar({
  person,
  variant = "kart",
  scale = 1,
  className = "",
  decorative = false,
}: {
  person: Pick<TeamMember, "id" | "nick" | "title" | "look">;
  variant?: "kart" | "head";
  scale?: number;
  className?: string;
  decorative?: boolean;
}) {
  const [w, h] = variant === "head" ? [HEAD_W, HEAD_H] : [KART_W, KART_H];
  const a11y = decorative
    ? ({ "aria-hidden": true } as const)
    : ({ role: "img", "aria-label": `${person.nick}, ${person.title}` } as const);
  // Each kart bobs out of step with the others.
  const offset = [...person.id].reduce((n, ch) => n + ch.charCodeAt(0), 0) % 10;
  return (
    <svg
      className={`kart-avatar ${className}`}
      style={{ "--ka-delay": `${-offset * 70}ms` } as CSSProperties}
      viewBox={`0 0 ${w} ${h}`}
      width={w * scale}
      height={h * scale}
      shapeRendering="crispEdges"
      focusable="false"
      {...a11y}
    >
      {variant === "head" ? (
        <GridPaths grid={headGrid(person.look)} />
      ) : (
        <>
          <path fill="#000" opacity="0.35" d="M3 47h56v1H3zM1 48h59v1H1zM6 49h48v1H6z" />
          <Trail />
          <g className="ka-bob">
            <GridPaths grid={kartGrid(person.look)} />
          </g>
          <GridPaths grid={tyreGrid()} />
          <Hub cx={FRONT[0]} r={FRONT[1]} />
          <Hub cx={BACK[0]} r={BACK[1]} />
        </>
      )}
    </svg>
  );
}
