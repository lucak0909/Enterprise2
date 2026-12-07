"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { availableChoices, choose, currentScene, newGame, scorecard, type GameState } from "@/lib/game/engine";
import type { DecisionGame } from "@/lib/game/schema";
import type { DeviceProps } from "../../InteractiveView";
import {
  DESKS,
  HEIGHT,
  WIDTH,
  caught,
  dirToward,
  distanceToNearest,
  isFloor,
  move,
  newMaze,
  release,
  STEP,
  towardNearest,
  type Dir,
  type Maze,
  type Pos,
} from "./logic";
import s from "./ghost-hunt.module.css";

/**
 * Ghost Hunt: midnight in a Dublin startup's office. Walk the maze with a torch, catch the six wisps
 * haunting the screens, and decide whether each screen is a data protection problem. The story (the
 * screens, answers, feedback, score and endings) is the YAML, played by lib/game/engine.ts; the
 * maze's walls, steps and drifting wisps are in logic.ts. Nothing is timed and nothing can hurt you.
 */

const ART = "/pixel/games/ghost-hunt";

type Outcome = "trapped" | "harmless" | "slipped";

interface Logged {
  stage: string;
  title: string;
  /** The right answer, in the author's words. */
  answer: string;
  chose: string;
  right: boolean;
}

type Phase =
  | { kind: "title" }
  | { kind: "maze" }
  | { kind: "screen"; wisp: number }
  | { kind: "result"; wisp: number; outcome: Outcome; lines: string[]; slip: Dir }
  | { kind: "end" };

interface Play {
  engine: GameState;
  maze: Maze;
  phase: Phase;
  log: Logged[];
  /** Where each trapped wisp went into its trap. */
  traps: Pos[];
  walking: boolean;
  /** The latest thing to say to a screen reader about the maze. */
  said: string;
}

const VERDICT: Record<Outcome, { title: string; text: string }> = {
  trapped: { title: "Trapped", text: "It was a problem, and it goes in the trap." },
  harmless: { title: "A harmless one", text: "Nothing wrong with this screen, so the wisp drifts off." },
  slipped: { title: "It slipped away", text: "Straight through the wall. Here's what it was." },
};

const ARROWS: Record<string, Dir> = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" };

const loose = (m: Maze) => m.wisps.filter((w) => w.loose).length;

function describe(m: Maze, before: Maze): string {
  if (m.you === before.you) return "Something's in the way.";
  const n = distanceToNearest(m);
  return n === null ? "" : `${n} step${n === 1 ? "" : "s"} to the nearest ghost.`;
}

/** One step, and a catch if it puts you beside a wisp. */
function step(p: Play, dir: Dir): Play {
  const maze = move(p.maze, dir);
  const got = caught(maze);
  if (got) return { ...p, maze, walking: false, phase: { kind: "screen", wisp: got.id }, said: "" };
  return { ...p, maze, said: describe(maze, p.maze) };
}

/** Which way the wisp slips out: towards a wall beside it. */
function wallSide(at: Pos): Dir {
  const dirs = Object.keys(STEP) as Dir[];
  return dirs.find((d) => !isFloor(at[0] + STEP[d][0], at[1] + STEP[d][1])) ?? "up";
}

function start(game: DecisionGame): Play {
  const maze = newMaze();
  return { engine: newGame(game), maze, phase: { kind: "maze" }, log: [], traps: [], walking: false, said: describe(maze, { ...maze, you: [-1, -1] }) };
}

const at = (p: Pos): CSSProperties => ({ "--x": p[0], "--y": p[1] }) as CSSProperties;

function Sprite({ name, pos, className = "", label }: { name: string; pos: Pos; className?: string; label?: string }) {
  return (
    <span
      className={`${s.sprite} ${className}`}
      style={{ ...at(pos), backgroundImage: `url(${ART}/${name}.png)` }}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  );
}

function Pad({ onStep, disabled }: { onStep: (d: Dir) => void; disabled: boolean }) {
  const btn = (d: Dir, label: string) => (
    <button type="button" className={`${s.padKey} ${s[d]}`} onClick={() => onStep(d)} disabled={disabled} aria-label={label}>
      <span className={s.arrow} aria-hidden="true" />
    </button>
  );
  return (
    <div className={s.pad} role="group" aria-label="Walk">
      {btn("up", "Walk up")}
      {btn("left", "Walk left")}
      {btn("right", "Walk right")}
      {btn("down", "Walk down")}
    </div>
  );
}

export default function GhostHunt({ game: g, onComplete }: DeviceProps) {
  const game = g as DecisionGame;
  const [play, setPlay] = useState<Play | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const mazeRef = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement>(null);
  const statusId = useId();

  const phase: Phase = play?.phase ?? { kind: "title" };
  const scene = play ? currentScene(game, play.engine) : null;
  const ending = play?.engine.ending ? game.endings.find((e) => e.id === play.engine.ending) : undefined;
  const score = game.meters.find((m) => !m.hidden);
  const lights = phase.kind === "end";
  const turn = play ? `${phase.kind}:${play.log.length}` : "";

  // Each new beat: the maze takes focus while you hunt, the heading otherwise; and the game comes back into view.
  useEffect(() => {
    if (!turn) return;
    if (turn.startsWith("maze")) mazeRef.current?.focus({ preventScroll: true });
    else heading.current?.focus({ preventScroll: true });
    const top = root.current?.getBoundingClientRect().top ?? 0;
    if (top < 0 || top > window.innerHeight * 0.6) root.current?.scrollIntoView({ block: "start" });
  }, [turn]);

  // "Go to the nearest ghost": one step at a time, so you can see the way. The wisps drift as you go.
  const walking = play?.walking ?? false;
  useEffect(() => {
    if (!walking) return;
    const id = window.setInterval(() => {
      setPlay((p) => {
        if (!p?.walking || p.phase.kind !== "maze") return p && { ...p, walking: false };
        const dir = towardNearest(p.maze);
        return dir ? step(p, dir) : { ...p, walking: false };
      });
    }, 110);
    return () => window.clearInterval(id);
  }, [walking]);

  const hunting = phase.kind === "maze" && !walking;

  const walk = (d: Dir) => setPlay((p) => (p && p.phase.kind === "maze" && !p.walking ? step(p, d) : p));

  const goNearest = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPlay((p) => {
        let q = p;
        for (let i = 0; q && q.phase.kind === "maze" && i < 200; i++) {
          const dir = towardNearest(q.maze);
          if (!dir) break;
          q = step(q, dir);
        }
        return q;
      });
    } else setPlay((p) => p && { ...p, walking: true });
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const d = ARROWS[e.key];
    if (!d) return;
    e.preventDefault();
    if (hunting) walk(d);
  };

  const onTap = (e: MouseEvent<HTMLDivElement>) => {
    if (!play || !hunting) return;
    const r = e.currentTarget.getBoundingClientRect();
    const tile: Pos = [Math.floor(((e.clientX - r.left) / r.width) * WIDTH), Math.floor(((e.clientY - r.top) / r.height) * HEIGHT)];
    const d = dirToward(play.maze.you, tile);
    if (d) walk(d);
  };

  const answer = (choiceId: string) => {
    if (!play || phase.kind !== "screen" || !scene || scene.kind !== "choice") return;
    const picked = scene.choices.find((c) => c.id === choiceId);
    const right = scene.choices.find((c) => Object.values(c.effects).some((v) => v > 0));
    if (!picked) return;
    const next = choose(game, play.engine, choiceId);
    const correct = picked.id === right?.id;
    const outcome: Outcome = !correct ? "slipped" : /problem/i.test(picked.label) ? "trapped" : "harmless";
    const wisp = play.maze.wisps[phase.wisp];
    setPlay({
      ...play,
      engine: next,
      phase: { kind: "result", wisp: phase.wisp, outcome, lines: next.last?.lines ?? [], slip: wallSide(wisp?.at ?? [0, 0]) },
      log: [...play.log, { stage: scene.stage ?? "", title: scene.title, answer: right?.label ?? "", chose: picked.label, right: correct }],
      traps: outcome === "trapped" && wisp ? [...play.traps, wisp.at] : play.traps,
    });
    if (next.ending) onComplete();
  };

  const onward = () => {
    if (!play || phase.kind !== "result") return;
    const maze = release(play.maze, phase.wisp);
    setPlay({ ...play, maze, phase: play.engine.ending ? { kind: "end" } : { kind: "maze" }, said: describe(maze, { ...maze, you: [-1, -1] }) });
  };

  // ---------- the office ----------
  const maze = play?.maze ?? newMaze();
  const shown = phase.kind === "screen" || phase.kind === "result" ? phase.wisp : -1;
  const office = (
    <div
      ref={mazeRef}
      className={`${s.office}${lights ? ` ${s.lit}` : ""}`}
      tabIndex={play && phase.kind === "maze" ? 0 : -1}
      role="application"
      aria-roledescription="maze"
      aria-label="The office at midnight. Arrow keys walk you one tile."
      aria-describedby={statusId}
      onKeyDown={onKeyDown}
      onClick={onTap}
    >
      <span className={s.floorLit} aria-hidden="true" />
      {[...maze.dots].map((k) => {
        const [x, y] = k.split(",").map(Number) as [number, number];
        return <Sprite key={k} name="dot" pos={[x, y]} />;
      })}
      <span className={s.dark} style={at(maze.you)} aria-hidden="true" />
      {maze.wisps.map((w) => (w.loose ? <Sprite key={`glow${w.id}`} name="glow" pos={DESKS[w.id] ?? w.at} className={s.glow} /> : null))}
      {play?.traps.map((t) => <Sprite key={`trap${t.join()}`} name="trap-shut" pos={t} className={s.trap} />)}
      {maze.wisps.map((w) => {
        if (!w.loose) return null;
        const result = phase.kind === "result" && w.id === shown ? phase : null;
        const cls = result ? `${s.wisp} ${s[result.outcome]} ${s[`slip-${result.slip}`] ?? ""}` : `${s.wisp}${w.id === shown ? ` ${s.held}` : ""}`;
        return <Sprite key={`w${w.id}`} name={`wisp-${w.id}`} pos={w.at} className={cls} />;
      })}
      <Sprite name={`you-${maze.facing}`} pos={maze.you} className={s.you} />
    </div>
  );

  // ---------- the console ----------
  let console_: ReactNode;
  if (!play) {
    console_ = (
      <>
        <h4 className={s.heading}>{game.title}</h4>
        {game.intro.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <ul className={s.how}>
          <li>Walk with the arrow keys, the pad, or a tap on the maze.</li>
          <li>Step next to a ghost to catch it and see its screen.</li>
          <li>Nothing is timed, and the ghosts can&apos;t hurt you.</li>
        </ul>
        <button type="button" className={`${s.btn} ${s.primary}`} onClick={() => setPlay(start(game))}>
          {game.startLabel}
        </button>
      </>
    );
  } else if (phase.kind === "maze") {
    const left = loose(play.maze);
    console_ = (
      <>
        <p className={s.stage}>
          {left} of {play.maze.wisps.length} ghosts loose
        </p>
        <h4 ref={heading} tabIndex={-1} className={s.heading}>
          Find the next ghost
        </h4>
        <p id={statusId} className={s.status} aria-live="polite">
          {play.said}
        </p>
        <button type="button" className={`${s.btn} ${s.primary}`} onClick={goNearest} disabled={walking}>
          {walking ? "Walking…" : "Go to the nearest ghost"}
        </button>
        <Pad onStep={walk} disabled={walking} />
      </>
    );
  } else if (phase.kind === "screen" && scene && scene.kind === "choice") {
    console_ = (
      <>
        <p className={s.stage}>{scene.stage}</p>
        <h4 ref={heading} tabIndex={-1} className={s.heading}>
          {scene.title}
        </h4>
        <div className={s.monitor}>
          <pre className={s.code}>
            <code>{scene.code}</code>
          </pre>
        </div>
        <ul className={s.choices} role="list">
          {availableChoices(game, play.engine).map((c) => (
            <li key={c.id}>
              <button type="button" className={`${s.btn} ${s.choice}`} onClick={() => answer(c.id)}>
                {c.label}
              </button>
            </li>
          ))}
        </ul>
      </>
    );
  } else if (phase.kind === "result") {
    const v = VERDICT[phase.outcome];
    const last = play.log[play.log.length - 1];
    console_ = (
      <>
        <p className={s.stage}>{last?.stage}</p>
        <h4 ref={heading} tabIndex={-1} className={`${s.heading} ${phase.outcome === "slipped" ? s.bad : s.good}`}>
          <img className="pixelated" src={`/pixel/symbols/${phase.outcome === "slipped" ? "cross" : "tick"}.svg`} width={24} height={24} alt={phase.outcome === "slipped" ? "Wrong:" : "Right:"} /> {v.title}
        </h4>
        <p className={s.verdict}>{v.text}</p>
        {phase.lines.map((l) => (
          <p key={l}>{l}</p>
        ))}
        <button type="button" className={`${s.btn} ${s.primary}`} onClick={onward}>
          {play.engine.ending ? "Turn the lights on" : "Back to the hunt"}
        </button>
      </>
    );
  } else if (phase.kind === "end" && ending) {
    const right = play.log.filter((l) => l.right).length;
    console_ = (
      <>
        <p className={s.stage}>
          {score?.label ?? "Correct"}: {score ? (play.engine.meters[score.id] ?? 0) : right} of {play.log.length}
        </p>
        <h4 ref={heading} tabIndex={-1} className={s.heading}>
          {ending.title}
        </h4>
        {ending.text.map((t) => (
          <p key={t}>{t}</p>
        ))}
        <ol className={s.report} aria-label="The six screens">
          {play.log.map((l) => (
            <li key={l.stage}>
              <img className="pixelated" src={`/pixel/symbols/${l.right ? "tick" : "cross"}.svg`} width={24} height={24} alt={l.right ? "You got it:" : "You missed it:"} />
              <span>
                <strong>{l.title}</strong> <span className={s.small}>{l.stage}</span>
                <span className={s.was}>
                  It was: {l.answer}.{l.right ? "" : ` You said: ${l.chose}.`}
                </span>
              </span>
            </li>
          ))}
        </ol>
        {scorecard(game, play.engine).map((c) => (
          <p key={c.skill}>
            <strong>{c.skill}</strong> {c.text}
          </p>
        ))}
        <button type="button" className={`${s.btn} ${s.primary}`} onClick={() => setPlay(start(game))}>
          Play again
        </button>
      </>
    );
  }

  return (
    <section ref={root} className={s.game} aria-label={game.title}>
      <h3 className="sr-only">{game.title}</h3>
      <div className={s.stageArea}>{office}</div>
      <div className={s.console}>{console_}</div>
    </section>
  );
}
