/**
 * Too Many Cooks: the rules. A simplified model of Peter's login-page exercise, with the numbers from
 * the page brief. One week left (five working days), about three weeks of work, a team of four, and the
 * date can't move.
 *
 * - Work is in person-days: 18 for email login and 42 for Google sign-in, 60 in all.
 * - Until you cut a dish, the team splits its time evenly between the two.
 * - The team cooks every day, whatever you pick. A cut, new cooks or a rush counts from that same day.
 * - Each cook does 1 a day. A new cook does 0 for their first two days, and takes one existing cook
 *   away from their work while they learn. Above 6 pairs, every extra pair costs the team 0.1 a day.
 * - Rushing gives 1.5 times the work that day, and adds 1 to "bugs on the plate".
 */

export const DAYS = 5;
export const TEAM = 4;
export const MAX_COOKS = 8;
export const NEW_COOKS = 2;
export const LEARNING_DAYS = 2;
export const FREE_PAIRS = 6;
export const PAIR_COST = 0.1;
export const RUSH = 1.5;
export const WORK = { email: 18, google: 42 } as const;

export type Move = "cut" | "add" | "date" | "rush" | "cook";
export type Dish = keyof typeof WORK;
export type Ending = "smaller" | "unsafe" | "late";

/** n people have n(n−1)/2 possible pairs. */
export const pairs = (n: number) => (n * (n - 1)) / 2;

/** What happened on one day. */
export interface DayResult {
  day: number;
  move: Move;
  cooks: number;
  /** New cooks still learning today, and the existing cooks showing them round. */
  learning: number;
  showing: number;
  pairs: number;
  /** What the extra pairs cost the team today. */
  drag: number;
  work: number;
  toEmail: number;
  toGoogle: number;
}

export interface State {
  /** Days already cooked, 0 to 5. */
  day: number;
  /** The day each cook joined: -1 for the team you started with. */
  joined: number[];
  cut: boolean;
  email: number;
  google: number;
  bugs: number;
  /** Times you asked to move the date: each one costs a day's trust. */
  asks: number;
  log: DayResult[];
}

export const start = (): State => ({
  day: 0,
  joined: Array<number>(TEAM).fill(-1),
  cut: false,
  email: 0,
  google: 0,
  bugs: 0,
  asks: 0,
  log: [],
});

/** Two decimal places, so 0.1s add up to what the player reads. */
const round = (n: number) => Math.round(n * 100) / 100;

export const finished = (s: State) => s.day >= DAYS;
export const done = (s: State, dish: Dish) => s[dish] >= WORK[dish];

/** A move can be refused: there is only one dish to cut, and room for eight cooks. */
export function allowed(s: State, move: Move): boolean {
  if (finished(s)) return false;
  if (move === "cut") return !s.cut;
  if (move === "add") return s.joined.length + NEW_COOKS <= MAX_COOKS;
  return true;
}

/** Pick a move for today; the team then cooks the day. */
export function play(s: State, move: Move): State {
  if (!allowed(s, move)) return s;
  const day = s.day;
  const cut = s.cut || move === "cut";
  const joined = move === "add" ? [...s.joined, ...Array<number>(NEW_COOKS).fill(day)] : s.joined;

  const cooks = joined.length;
  const learning = joined.filter((d) => d >= 0 && day - d < LEARNING_DAYS).length;
  const ready = cooks - learning;
  const showing = Math.min(learning, ready);
  const p = pairs(cooks);
  const drag = round(Math.max(0, p - FREE_PAIRS) * PAIR_COST);
  const work = round(Math.max(0, ready - showing - drag) * (move === "rush" ? RUSH : 1));

  // Share the day's work: all of it to email login once Google sign-in is cut, otherwise half each,
  // with anything one dish can't use going to the other.
  let toEmail = cut ? work : work / 2;
  let toGoogle = cut ? 0 : work / 2;
  const emailRoom = WORK.email - s.email;
  const googleRoom = cut ? 0 : WORK.google - s.google;
  if (toEmail > emailRoom) [toGoogle, toEmail] = [Math.min(googleRoom, toGoogle + toEmail - emailRoom), emailRoom];
  if (toGoogle > googleRoom) [toEmail, toGoogle] = [Math.min(emailRoom, toEmail + toGoogle - googleRoom), googleRoom];
  toEmail = round(Math.max(0, toEmail));
  toGoogle = round(Math.max(0, toGoogle));

  return {
    day: day + 1,
    joined,
    cut,
    email: round(s.email + toEmail),
    google: round(s.google + toGoogle),
    bugs: s.bugs + (move === "rush" ? 1 : 0),
    asks: s.asks + (move === "date" ? 1 : 0),
    log: [...s.log, { day, move, cooks, learning, showing, pairs: p, drag, work, toEmail, toGoogle }],
  };
}

/** Play a week of moves from the start (handy for tests and for replaying a run). */
export const run = (moves: Move[]) => moves.reduce(play, start());

export const totalWork = (s: State) => round(s.log.reduce((n, d) => n + d.work, 0));

/** On Friday night: on time with a smaller menu, on time but unsafe, or late. */
export function ending(s: State): Ending | null {
  if (!finished(s)) return null;
  if (!done(s, "email")) return "late";
  return s.bugs > 0 ? "unsafe" : "smaller";
}

/** Which of Peter's answers explains this week best. */
export function answerFor(s: State): "A" | "B" | "C" {
  const e = ending(s);
  if (e === "unsafe") return "C";
  if (e === "late" && s.log.some((d) => d.move === "add")) return "A";
  return "B";
}
