"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { CustomGame } from "@/lib/game/schema";
import type { DeviceProps } from "../../InteractiveView";
import type { CooksData, MoveText } from "./data";
import {
  DAYS,
  LEARNING_DAYS,
  MAX_COOKS,
  WORK,
  allowed,
  answerFor,
  done,
  ending,
  pairs,
  play,
  start,
  totalWork,
  type Ending,
  type Move,
  type State,
} from "./logic";
import s from "./too-many-cooks.module.css";

/**
 * Too Many Cooks: Peter's login-page exercise in a Zurich hotel kitchen. Five days, one move a day.
 * The kitchen shows what each move did: a ticket moves to the next release, new cooks stand about
 * while two of the team show them round, plates crack in a rush, the manager says no. A line joins
 * every pair of cooks, so Brooks's law is something you can see. The rules are in logic.ts.
 */

const ART = "/pixel/games/too-many-cooks";
const KEEP_RUNS = 4;

type Pose = "work" | "rush" | "idle" | "show";
interface Placed {
  i: number;
  pose: Pose;
  x: number;
  y: number;
}
interface Run {
  n: number;
  moves: Move[];
  ending: Ending;
  email: number;
  google: number;
  cut: boolean;
  bugs: number;
  asks: number;
  work: number;
}
type Beat = { at: "intro" } | { at: "choose"; state: State } | { at: "result"; state: State } | { at: "end"; state: State };

/** Numbers as the player reads them: at most two decimals, no trailing zeros. */
const num = (n: number) => String(Math.round(n * 100) / 100);

// Where people stand on the 160 x 128 stage (feet). The line hides legs from y 92.
const LINE_FEET = 103;
const LEFT_SLOTS: Array<[number, number]> = [
  [10, 124], [24, 124], [38, 124], [52, 124],
  [17, 110], [31, 110], [45, 110], [6, 110],
];
const head = (x: number, y: number): [number, number] => [x, y - 29];

/** Who stands where on a given day: new cooks and the team showing them round on the floor, the rest on the line. */
function kitchen(joined: number[], day: number, move: Move | null): Placed[] {
  const learning = joined.flatMap((d, i) => (d >= 0 && day - d < LEARNING_DAYS ? [i] : []));
  const ready = joined.flatMap((d, i) => (d < 0 || day - d >= LEARNING_DAYS ? [i] : []));
  const showing = ready.slice(ready.length - Math.min(learning.length, ready.length));
  const onLine = ready.filter((i) => !showing.includes(i));
  const placed: Placed[] = onLine.map((i, k) => ({
    i,
    pose: move === "rush" ? "rush" : "work",
    x: onLine.length === 1 ? 88 : Math.round(60 + (56 * (k + 0.5)) / onLine.length),
    y: LINE_FEET,
  }));
  [...learning, ...showing].forEach((i, k) => {
    const [x, y] = LEFT_SLOTS[k]!;
    placed.push({ i, pose: learning.includes(i) ? "idle" : "show", x, y });
  });
  return placed;
}

export default function TooManyCooks({ game, onComplete }: DeviceProps) {
  const g = game as CustomGame;
  const data = g.data as unknown as CooksData;
  const [beat, setBeat] = useState<Beat>({ at: "intro" });
  const [runs, setRuns] = useState<Run[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);
  const root = useRef<HTMLElement>(null);

  const key = beat.at === "intro" ? "intro" : `${beat.at}:${beat.state.day}:${runs.length}`;
  useEffect(() => {
    if (beat.at === "intro") return;
    heading.current?.focus({ preventScroll: true });
    const top = root.current?.getBoundingClientRect().top ?? 0;
    if (top < -40 || top > window.innerHeight * 0.6) root.current?.scrollIntoView({ block: "start" });
  }, [key]);

  const moveText = (id: Move) => data.moves.find((m) => m.id === id)!;
  const begin = () => setBeat({ at: "choose", state: start() });
  const choose = (m: Move) => beat.at === "choose" && setBeat({ at: "result", state: play(beat.state, m) });
  const next = () => {
    if (beat.at !== "result") return;
    const st = beat.state;
    const e = ending(st);
    if (!e) return setBeat({ at: "choose", state: st });
    const run: Run = {
      n: (runs.at(-1)?.n ?? 0) + 1,
      moves: st.log.map((d) => d.move),
      ending: e,
      email: st.email,
      google: st.google,
      cut: st.cut,
      bugs: st.bugs,
      asks: st.asks,
      work: totalWork(st),
    };
    setRuns((r) => [...r, run].slice(-KEEP_RUNS));
    setBeat({ at: "end", state: st });
    onComplete();
  };
  const reset = () => {
    setRuns([]);
    begin();
  };

  // ---------- the kitchen, derived from the beat ----------
  const st = beat.at === "intro" ? start() : beat.state;
  const last = beat.at === "result" || beat.at === "end" ? st.log.at(-1) : undefined;
  const day = last ? last.day : st.day;
  const joined = last ? st.joined.filter((_, i) => i < last.cooks) : st.joined;
  const shownMove = beat.at === "result" ? (last?.move ?? null) : null;
  const people = kitchen(joined, day, shownMove);
  const heads = people.map((p) => head(p.x, p.y));
  const lines: Array<{ id: string; a: [number, number]; b: [number, number] }> = [];
  for (let a = 0; a < people.length; a++)
    for (let b = a + 1; b < people.length; b++) {
      const [p, q] = [people[a]!.i, people[b]!.i].sort((x, y) => x - y);
      lines.push({ id: `${p}-${q}`, a: heads[a]!, b: heads[b]! });
    }
  const crossed = st.day;
  const todayAt = beat.at === "choose" ? st.day : beat.at === "intro" ? 0 : -1;
  const managerNo = shownMove === "date";

  // ---------- the panel ----------
  let panel;
  if (beat.at === "intro") {
    panel = (
      <>
        <h4 className={s.heading}>{g.title}</h4>
        <blockquote className={s.ticket}>
          <p>{data.exercise}</p>
          <p className={s.ask}>{data.question}</p>
        </blockquote>
        {data.intro.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <p className={s.small}>{data.model}</p>
        <button type="button" className={s.go} onClick={begin}>
          {data.start}
        </button>
      </>
    );
  } else if (beat.at === "choose") {
    const n = st.joined.length;
    panel = (
      <>
        <p className={s.stage}>
          Day {st.day + 1} of {DAYS}
        </p>
        <h4 ref={heading} tabIndex={-1} className={s.heading}>
          {data.days[st.day]}: pick one move
        </h4>
        <ul className={s.moves} role="list">
          {data.moves.map((m) => {
            const ok = allowed(st, m.id);
            const why = ok ? null : m.id === "cut" ? `${data.dishes.google} is already cut` : `The kitchen holds ${MAX_COOKS} cooks`;
            return (
              <li key={m.id}>
                <button type="button" className={s.move} data-move={m.id} disabled={!ok} aria-describedby={why ? `why-${m.id}` : undefined} onClick={() => choose(m.id)}>
                  {m.label}
                  {m.id === "add" && ok && <span className={s.hint}> ({n + 2} cooks, {pairs(n + 2)} pairs)</span>}
                </button>
                {why && (
                  <p id={`why-${m.id}`} className={s.why}>
                    {why}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </>
    );
  } else if (beat.at === "result" && last) {
    const m = moveText(last.move);
    panel = (
      <>
        <p className={s.stage}>
          Day {last.day + 1} of {DAYS}
        </p>
        <h4 ref={heading} tabIndex={-1} className={s.heading}>
          {data.days[last.day]}: {m.label}
        </h4>
        <p>{m.see}</p>
        {last.move === "date" && <p className={s.bubble}>{data.manager}</p>}
        <div className={s.cost}>
          <p className={s.costHead}>What it costs</p>
          <p>{m.cost}</p>
        </div>
        <DayNumbers data={data} st={st} />
        {(last.learning > 0 || last.drag > 0) && <BrooksNote data={data} cooks={last.cooks} learning={last.learning} showing={last.showing} drag={last.drag} />}
        <button type="button" className={s.go} onClick={next}>
          {st.day >= DAYS ? "Friday night: see how it went" : `On to ${data.days[st.day]}`}
        </button>
      </>
    );
  } else if (beat.at === "end") {
    const e = ending(st)!;
    const letter = answerFor(st);
    panel = (
      <>
        <p className={s.stage}>Friday night</p>
        <h4 ref={heading} tabIndex={-1} className={s.heading}>
          <span className={s.verdict} data-ending={e}>
            <span className={s.mark} aria-hidden="true" />
            {data.endings[e]}
          </span>
        </h4>
        <Served data={data} st={st} />
        <div className={s.answer}>
          <p className={s.costHead}>Peter&apos;s answer</p>
          <p className={s.option}>{data.options[letter]}</p>
          <p>{data.answers[letter]}</p>
        </div>
        <p>{data.again}</p>
        <div className={s.buttons}>
          <button type="button" className={s.go} onClick={begin}>
            Try another way
          </button>
          <button type="button" className={s.ghost} onClick={reset}>
            Play again
          </button>
        </div>
      </>
    );
  }

  const live =
    beat.at === "result" && last
      ? `${data.days[last.day]}: ${moveText(last.move).label}. The team did ${num(last.work)} person-days.`
      : beat.at === "end"
        ? data.endings[ending(st)!]
        : "";

  return (
    <section ref={root} className={s.game} aria-label={g.title}>
      <h3 className="sr-only">{g.title}</h3>
      <div className={s.inner}>
        <div className={s.left}>
          <div className={s.screen} aria-hidden="true">
            <img className={`pixelated ${s.layer}`} src={`${ART}/room.png`} alt="" />
            {Array.from({ length: crossed }, (_, i) => (
              <img key={i} className={`pixelated ${s.sprite}`} src={`${ART}/cross.png`} alt="" style={at(8 + i * 7, 13, 6, 10)} />
            ))}
            {todayAt >= 0 && todayAt < DAYS && <img className={`pixelated ${s.sprite}`} src={`${ART}/today.png`} alt="" style={at(7 + todayAt * 7, 12, 8, 12)} />}
            <img className={`pixelated ${s.sprite}`} src={`${ART}/ticket-email.png`} alt="" style={at(100, 9, 12, 16)} />
            <img className={`pixelated ${s.sprite} ${s.moving}`} src={`${ART}/ticket-google.png`} alt="" style={{ ...at(112, 9, 12, 16), transform: st.cut ? "translate(calc(22px * var(--s)), calc(29px * var(--s)))" : undefined }} />
            {people
              .filter((p) => p.y === LINE_FEET)
              .map((p) => (
                <img key={p.i} className={`pixelated ${s.sprite}`} src={`${ART}/cook-${p.i}-${p.pose}.png`} alt="" style={at(p.x - 22, p.y - 60, 44, 60)} />
              ))}
            <img className={`pixelated ${s.layer}`} src={`${ART}/line.png`} alt="" />
            {people
              .filter((p) => p.y !== LINE_FEET)
              .sort((a, b) => a.y - b.y)
              .map((p) => (
                <img key={p.i} className={`pixelated ${s.sprite} ${p.pose === "idle" ? s.arrive : ""}`} src={`${ART}/cook-${p.i}-${p.pose}.png`} alt="" style={at(p.x - 22, p.y - 60, 44, 60)} />
              ))}
            <img className={`pixelated ${s.sprite}`} src={`${ART}/manager-${managerNo ? "no" : "wait"}.png`} alt="" style={at(122, 35, 44, 60)} />
            <img className={`pixelated ${s.layer}`} src={`${ART}/pass.png`} alt="" />
            {st.log.map((d, k) => (
              <img key={k} className={`pixelated ${s.sprite}`} src={`${ART}/${d.move === "rush" ? "plate-cracked" : "plate"}.png`} alt="" style={at(126 + k * 7, 80, 10, 5)} />
            ))}
            <svg className={s.pairs} viewBox="0 0 160 128" preserveAspectRatio="none">
              {lines.map((l) => (
                <line key={l.id} x1={l.a[0]} y1={l.a[1]} x2={l.b[0]} y2={l.b[1]} />
              ))}
            </svg>
            {managerNo && <p className={s.no}>No.</p>}
          </div>
          {beat.at !== "intro" && <Status data={data} st={st} cooks={people.length} />}
        </div>
        <div className={s.panel}>{panel}</div>
      </div>
      {runs.length > 0 && beat.at === "end" && <Runs data={data} runs={runs} />}
      <p className="sr-only" aria-live="polite">
        {live}
      </p>
    </section>
  );
}

/** A sprite's box on the stage, in art pixels. */
function at(x: number, y: number, w: number, h: number): CSSProperties {
  return { "--x": x, "--y": y, "--w": w, "--h": h } as CSSProperties;
}

/** The tickets, the pairs and the bugs: the same facts as the picture, in words. */
function Status({ data, st, cooks }: { data: CooksData; st: State; cooks: number }) {
  return (
    <dl className={s.status}>
      <Dish label={data.dishes.email} have={st.email} need={WORK.email} />
      {st.cut ? (
        <div className={s.dish} data-cut>
          <dt>{data.dishes.google}</dt>
          <dd>Next release</dd>
        </div>
      ) : (
        <Dish label={data.dishes.google} have={st.google} need={WORK.google} />
      )}
      <div className={s.fact}>
        <dt>Pairs</dt>
        <dd>
          {cooks}×{cooks - 1}/2 = {pairs(cooks)}
        </dd>
      </div>
      <div className={s.fact} data-bad={st.bugs > 0 || undefined}>
        <dt>Bugs on the plate</dt>
        <dd>{st.bugs}</dd>
      </div>
      <div className={s.fact} data-bad={st.asks > 0 || undefined}>
        <dt>Trust spent</dt>
        <dd>
          {st.asks} {st.asks === 1 ? "day" : "days"}
        </dd>
      </div>
    </dl>
  );
}

function Dish({ label, have, need }: { label: string; have: number; need: number }) {
  const pct = Math.min(100, (have / need) * 100);
  return (
    <div className={s.dish} data-done={have >= need || undefined}>
      <dt>{label}</dt>
      <dd>
        {num(have)} of {need} person-days{have >= need ? ", done" : ""}
        <span className={s.bar} aria-hidden="true">
          <span style={{ transform: `scaleX(${pct / 100})` }} />
        </span>
      </dd>
    </div>
  );
}

/** What the team cooked today, and where it went. */
function DayNumbers({ data, st }: { data: CooksData; st: State }) {
  const d = st.log.at(-1)!;
  return (
    <p className={s.numbers}>
      The team did <strong>{num(d.work)}</strong> person-days: {num(d.toEmail)} on {data.dishes.email.toLowerCase()}
      {st.cut ? "" : `, ${num(d.toGoogle)} on ${data.dishes.google}`}.
      {d.move === "rush" ? " One more bug on the plate." : ""}
    </p>
  );
}

/** Brooks's law, counted: who's learning, who's showing them, and what the extra pairs cost. */
function BrooksNote({ data, cooks, learning, showing, drag }: { data: CooksData; cooks: number; learning: number; showing: number; drag: number }) {
  return (
    <div className={s.brooks}>
      <p>{data.brooks.law}</p>
      <p>{data.brooks.pairs}</p>
      <ul role="list">
        {learning > 0 && (
          <li>
            {learning} new cooks learning: they do nothing yet, and {showing} of the team stop to show them round.
          </li>
        )}
        <li>
          {cooks} cooks: {cooks}×{cooks - 1}/2 = {pairs(cooks)} pairs{drag > 0 ? `, ${num(drag)} person-days lost to the extra ${pairs(cooks) - 6}.` : "."}
        </li>
      </ul>
    </div>
  );
}

/** What went out of the pass on Friday. */
function Served({ data, st }: { data: CooksData; st: State }) {
  const email = done(st, "email");
  return (
    <ul className={s.served} role="list">
      <li data-ok={email || undefined}>
        {data.dishes.email}: {email ? "served" : `not ready (${num(st.email)} of ${WORK.email})`}
      </li>
      <li>
        {data.dishes.google}: {st.cut ? "next release" : `not ready (${num(st.google)} of ${WORK.google})`}
      </li>
      <li data-bad={st.bugs > 0 || undefined}>Bugs on the plate: {st.bugs}</li>
      {st.asks > 0 && <li data-bad>Days of trust spent asking: {st.asks}</li>}
    </ul>
  );
}

/** Each week you've played, side by side. */
function Runs({ data, runs }: { data: CooksData; runs: Run[] }) {
  const label = (m: Move): string => (data.moves.find((x) => x.id === m) as MoveText).label;
  return (
    <section className={s.runs} aria-labelledby="tmc-runs">
      <h4 id="tmc-runs" className={s.runsTitle}>
        Your weeks
      </h4>
      <ol className={s.runList} role="list">
        {runs.map((r) => (
          <li key={r.n} className={s.run} data-ending={r.ending}>
            <h5 className={s.runHead}>
              Week {r.n}: {data.endings[r.ending]}
            </h5>
            <ol className={s.runDays} role="list">
              {r.moves.map((m, i) => (
                <li key={i}>
                  <span className={s.runDay}>{data.days[i]!.slice(0, 3)}</span> {label(m)}
                </li>
              ))}
            </ol>
            <p className={s.runSum}>
              {data.dishes.email}: {num(r.email)}/{WORK.email}. {data.dishes.google}: {r.cut ? "next release" : `${num(r.google)}/${WORK.google}`}. Bugs: {r.bugs}. Work: {num(r.work)} person-days.
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
