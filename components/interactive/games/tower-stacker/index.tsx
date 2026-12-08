"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { advance, check, choose, currentScene, evaluateOutcomes, newGame, type GameState } from "@/lib/game/engine";
import type { DecisionGame as Game } from "@/lib/game/schema";
import type { DeviceProps } from "../../InteractiveView";
import { builtWith, crackedBy, eventsScene, floorsOf, roomsOf, sharesOf, strengthOf, testedFloors, type Floor, type Strength } from "./logic";
import s from "./tower-stacker.module.css";

const ART = "/pixel/games/tower-stacker";
/** Stage geometry, in art pixels (see scripts/pixel/scenes/games/tower-stacker.mjs). */
const TERRACE = 148, FLOOR_H = 16, HOOK_TOP = 15, HOOK_H = 8;

const STRENGTH: Record<Strength, string> = {
  solid: "Solid and braced",
  part: "Partly braced",
  hollow: "Hollow, on thin props",
  ground: "Ground floor",
};

type Mood = "calm" | "worried" | "shock" | "cheer" | "sad";

interface View {
  state: GameState;
  /** The floor the crane has just lowered, shown for one beat before the next clause. */
  placed: string | null;
  /** How many of the three years' events have played. */
  shown: number;
}

const px = (n: number) => ({ "--y": n }) as CSSProperties;
const floorTop = (i: number) => TERRACE - FLOOR_H * (i + 1);

/**
 * Tower Stacker: the founders' agreement as a tower on a San Francisco hillside. Each clause is a
 * floor the crane lowers into place (solid when the clause will hold, hollow when it won't), then
 * three years of events shake it one at a time. The story engine decides everything; this only
 * draws it. All words come from the game's YAML except the buttons and the strength labels above.
 */
export default function TowerStacker({ game: g, onComplete }: DeviceProps) {
  const game = g as Game;
  const [view, setView] = useState<View | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const root = useRef<HTMLElement>(null);

  const floors = floorsOf(game);
  const events = eventsScene(game);
  const state = view?.state ?? null;
  const scene = state ? currentScene(game, state) : null;
  const ending = state?.ending ? game.endings.find((e) => e.id === state.ending) : undefined;
  const results = state && scene?.kind === "outcomes" ? evaluateOutcomes(game, state) : [];
  const shown = view?.shown ?? 0;
  const placed = view?.placed ? floors.find((f) => f.scene.id === view.placed) : undefined;
  const beat = !state ? "intro" : placed ? `placed:${placed.scene.id}` : ending ? "end" : scene?.id ?? "";

  // Each new beat: focus its heading, and bring the game back into view if it has scrolled away.
  useEffect(() => {
    if (beat === "intro") return;
    heading.current?.focus({ preventScroll: true });
    const top = root.current?.getBoundingClientRect().top ?? 0;
    if (top < -40 || top > window.innerHeight * 0.6) root.current?.scrollIntoView({ block: "start" });
  }, [beat]);

  const endingId = ending?.id;
  useEffect(() => {
    if (endingId) onComplete();
  }, [endingId]);

  const start = () => setView({ state: newGame(game), placed: null, shown: 0 });
  const pick = (choiceId: string) => {
    if (!state || !scene) return;
    setView({ state: choose(game, state, choiceId), placed: scene.id, shown: 0 });
  };

  // ---------- what the tower looks like now ----------
  const built = state ? floors.filter((f) => builtWith(f, state)) : [];
  const playedResults = results.slice(0, shown);
  const items = events?.items ?? [];
  const current = scene?.kind === "outcomes" && shown > 0 ? items[shown - 1] : undefined;
  const lit = current ? testedFloors(floors, current.when).map((f) => f.scene.id) : [];
  const cracked = new Set(
    state ? items.slice(0, ending ? items.length : scene?.kind === "outcomes" ? shown : 0).flatMap((i) => crackedBy(game, state, i.when).map((f) => f.scene.id)) : [],
  );
  const onRoof = !placed && (!!ending || scene?.kind === "outcomes");
  const strengthFor = (f: Floor) => {
    const c = state && builtWith(f, state);
    return c ? strengthOf(game, f, c) : null;
  };

  let mood: Mood = "calm";
  if (ending) mood = ending.id === game.endings[0]?.id ? "cheer" : ending.id === game.endings.at(-1)?.id ? "sad" : "worried";
  else if (current) mood = results[shown - 1]?.passed ? "calm" : "shock";
  else if (placed) mood = strengthFor(placed) === "hollow" ? "worried" : "calm";

  const survived = events?.scoreMeter ? (state?.meters[events.scoreMeter] ?? 0) : 0;
  const meter = game.meters.find((m) => m.id === events?.scoreMeter);

  // ---------- the panel ----------
  let panel;
  if (!state) {
    panel = (
      <>
        <h4 className={s.heading}>{game.title}</h4>
        {game.intro.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <button type="button" className={s.go} onClick={start}>
          {game.startLabel}
        </button>
      </>
    );
  } else if (placed) {
    const choice = builtWith(placed, state);
    const strength = strengthFor(placed) ?? "ground";
    const rooms = roomsOf(placed.scene.title);
    const shares = choice ? sharesOf(choice.label) : [];
    const last = scene?.kind === "outcomes" || !!ending;
    panel = (
      <>
        <p className={s.stage}>{placed.scene.stage}</p>
        <h4 ref={heading} tabIndex={-1} className={s.heading}>
          {placed.name}: {choice?.label}
        </h4>
        <p className={s.verdict} data-strength={strength}>
          <span className={s.mark} aria-hidden="true" />
          {STRENGTH[strength]}
        </p>
        {strength === "ground" && rooms.length === shares.length && (
          <ul className={s.rooms} role="list" aria-label="The ground floor's rooms">
            {rooms.map((r, i) => (
              <li key={r} data-room={i}>
                {r} <strong>{Math.round(shares[i] ?? 0)}%</strong>
              </li>
            ))}
          </ul>
        )}
        {state.last?.lines.map((l) => (
          <p key={l}>{l}</p>
        ))}
        <button type="button" className={s.go} onClick={() => setView({ state, placed: null, shown: 0 })}>
          {last ? "Fast-forward three years" : "Next clause"}
        </button>
      </>
    );
  } else if (ending) {
    const broken = floors.filter((f) => cracked.has(f.scene.id));
    panel = (
      <>
        <p className={s.stage}>{events?.stage}</p>
        {/* Every event's verdict stays in view: the endings point back at the EXPOSED ones */}
        <ol className={s.events} role="list" aria-label={events?.title}>
          {items.map((i) => {
            const passed = check(i.when, state);
            return (
              <li key={i.title} className={s.event} data-passed={passed}>
                <p className={s.eventTitle}>{i.title}</p>
                <p className={s.badge}>
                  <span className={s.mark} aria-hidden="true" />
                  {passed ? events?.passLabel : events?.failLabel}
                </p>
              </li>
            );
          })}
        </ol>
        <h4 ref={heading} tabIndex={-1} className={s.heading}>
          {ending.title}
        </h4>
        {ending.text.map((t) => (
          <p key={t}>{t}</p>
        ))}
        <dl className={s.score}>
          <div>
            <dt>{meter?.label ?? "Survived"}</dt>
            <dd>
              {survived} of {items.length}
            </dd>
          </div>
          <div>
            <dt>Cracked floors</dt>
            <dd>{broken.length ? broken.map((f) => f.name).join(", ") : "None"}</dd>
          </div>
        </dl>
        {game.closing && <p className={s.closing}>{game.closing}</p>}
        <button type="button" className={s.go} onClick={start}>
          Play again
        </button>
      </>
    );
  } else if (scene?.kind === "outcomes") {
    const done = shown >= items.length;
    panel = (
      <>
        <p className={s.stage}>{scene.stage}</p>
        <h4 ref={heading} tabIndex={-1} className={s.heading}>
          {scene.title}
        </h4>
        <ol className={s.events} role="list">
          {playedResults.map((r, i) => {
            const tested = testedFloors(floors, items[i]!.when).map((f) => f.name);
            return (
              <li key={r.title} className={s.event} data-passed={r.passed} data-now={i === shown - 1 || undefined}>
                <p className={s.eventTitle}>{r.title}</p>
                <p className={s.badge}>
                  <span className={s.mark} aria-hidden="true" />
                  {r.passed ? scene.passLabel : scene.failLabel}
                </p>
                {i === shown - 1 && (
                  <>
                    <p className={s.tested}>Floor tested: {tested.join(" and ")}</p>
                    <p>{r.text}</p>
                  </>
                )}
              </li>
            );
          })}
        </ol>
        <p className="sr-only" aria-live="polite">
          {shown > 0 && `${results[shown - 1]?.title}: ${results[shown - 1]?.passed ? scene.passLabel : scene.failLabel}. ${results[shown - 1]?.text}`}
        </p>
        {done ? (
          <button type="button" className={s.go} onClick={() => setView({ state: advance(game, state), placed: null, shown })}>
            {scene.continueLabel}
          </button>
        ) : (
          <button type="button" className={s.go} onClick={() => setView({ state, placed: null, shown: shown + 1 })}>
            Next event ({shown + 1} of {items.length})
          </button>
        )}
      </>
    );
  } else if (scene?.kind === "choice") {
    panel = (
      <>
        <p className={s.stage}>{scene.stage}</p>
        <h4 ref={heading} tabIndex={-1} className={s.heading}>
          {scene.title}
        </h4>
        {scene.body.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <ul className={s.choices} role="list">
          {scene.choices.map((c) => (
            <li key={c.id}>
              <button type="button" className={s.choice} onClick={() => pick(c.id)}>
                {c.label}
              </button>
            </li>
          ))}
        </ul>
      </>
    );
  }

  // ---------- the stage ----------
  const towerTop = floorTop(built.length - 1);
  const dropping = placed && built.at(-1)?.scene.id === placed.scene.id ? placed : undefined;
  const standing = dropping ? built.slice(0, -1) : built;
  const sprite = (f: Floor) => {
    const st = strengthFor(f);
    return st === "ground" || !st ? "floor-split" : `floor-${f.scene.id}-${st}`;
  };
  const splitChoice = floors[0] && state ? builtWith(floors[0], state) : undefined;
  const shares = splitChoice ? sharesOf(splitChoice.label) : [];

  /** One floor at `y` art pixels down (0 inside the crane's load). */
  const floorArt = (f: Floor, y: number) => (
    <div key={f.scene.id} className={s.floor} style={px(y)} data-lit={lit.includes(f.scene.id) || undefined}>
      <img className="pixelated" src={`${ART}/${sprite(f)}.png`} alt="" />
      {f.scene.id === floors[0]?.scene.id && shares.length > 0 && (
        <div className={s.roomsArt}>
          {shares.map((w, j) => (
            <span key={j} data-room={j} style={{ width: `${w}%` }} />
          ))}
        </div>
      )}
      {cracked.has(f.scene.id) && <img className={`pixelated ${s.crack}`} src={`${ART}/crack.png`} alt="" />}
    </div>
  );

  return (
    <section ref={root} className={s.game} aria-label={game.title}>
      <h3 className="sr-only">{game.title}</h3>
      <div className={s.inner}>
        <div className={s.stageCol}>
          <div className={s.screen} aria-hidden="true">
            <img className={`pixelated ${s.backdrop}`} src={`${ART}/backdrop.png`} alt="" />
            <div key={current ? `shake-${shown}` : "still"} className={`${s.tower}${current ? ` ${s.shake}` : ""}`}>
              {standing.map((f) => floorArt(f, floorTop(floors.indexOf(f))))}
              {onRoof && built.length > 0 && (
                <>
                  <img className={`pixelated ${s.roof}`} src={`${ART}/roof.png`} alt="" style={px(towerTop - 4)} />
                  <img className={`pixelated ${s.founders}`} src={`${ART}/founders-${mood}.png`} alt="" style={px(towerTop - 44)} />
                </>
              )}
            </div>
            {!onRoof && <img className={`pixelated ${s.foundersGround}`} src={`${ART}/founders-${mood}.png`} alt="" />}
            <div className={s.rig}>
              {dropping ? (
                <div key={dropping.scene.id} className={`${s.load} ${s.drop}`} style={{ ...px(floorTop(floors.indexOf(dropping))), "--from": floorTop(floors.indexOf(dropping)) - HOOK_TOP - HOOK_H } as CSSProperties}>
                  <span className={s.cable} />
                  <img className={`pixelated ${s.hook}`} src={`${ART}/hook.png`} alt="" />
                  {floorArt(dropping, 0)}
                </div>
              ) : (
                <div className={s.load} style={px(HOOK_TOP + HOOK_H)}>
                  <span className={s.cable} />
                  <img className={`pixelated ${s.hook}`} src={`${ART}/hook.png`} alt="" />
                </div>
              )}
            </div>
          </div>

        </div>

        <div className={s.panel}>{panel}</div>
        {/* The tower in words, top floor first, so the picture is never the only way to read it */}
        <ol className={s.plan} role="list" aria-label="Your tower, top floor first">
          {[...floors].reverse().map((f) => {
            const c = state && builtWith(f, state);
            const st = strengthFor(f);
            return (
              <li key={f.scene.id} data-built={!!c || undefined} data-cracked={cracked.has(f.scene.id) || undefined} data-lit={lit.includes(f.scene.id) || undefined}>
                <span className={s.planName}>{f.name}</span>
                <span className={s.planState}>
                  {!c ? "Not built yet" : cracked.has(f.scene.id) ? "Cracked" : st ? STRENGTH[st] : ""}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
