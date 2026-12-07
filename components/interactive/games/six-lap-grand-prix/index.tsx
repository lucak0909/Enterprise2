"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { KartSprite } from "@/components/KartSprite";
import { availableChoices, choose, currentScene, describeDeltas, newGame, scorecard, skip, type GameState } from "@/lib/game/engine";
import type { DecisionGame, Scene } from "@/lib/game/schema";
import type { DeviceProps } from "../../InteractiveView";
import { crates, lapOf, LAPS, placements, readPitch, SLOTS, type Crate } from "./logic";
import s from "./six-lap-grand-prix.module.css";

/**
 * Six-Lap Grand Prix: FarmLink's six-week cycle as a kart race. The cool-down is the pit garage at
 * night, the betting table is a trailer with 18 slots (one per person-week), and each lap is a short
 * drive in the player's own kart that stops for the next event. The words, rules and scores are
 * the YAML, played by lib/game/engine.ts. Nothing is timed: the drive between laps can be skipped,
 * and every decision waits for you.
 */

const ART = "/pixel/games/six-lap-grand-prix";
const DRIVE_MS = 2000;
/** Where the kart stands on the track: room behind it for smoke, room ahead for what turns up. */
const KART_X = 30;

/** What turns up on each lap (the scenes are the author's; this is only the picture). */
type Prop = "gantry" | "pitwall" | "stands" | "warning" | "flag";
const PROPS: Record<string, Prop> = {
  lights: "gantry",
  lap2: "pitwall",
  lap3: "stands",
  "lap4-late": "warning",
  "lap4-bug": "warning",
  "lap5-overrun": "warning",
  "lap6-breaker": "warning",
  "lap6-flag": "flag",
};
const PROP_NAME: Record<Prop, string> = {
  gantry: "Start lights",
  pitwall: "Pit radio",
  stands: "A call from the stands",
  warning: "Warning light",
  flag: "Chequered flag",
};
/** The four things in the garage, one per cool-down choice. */
const GARAGE_ICON: Record<string, { icon: string; name: string }> = {
  "scout-b": { icon: "icon-phone", name: "The phone" },
  "scout-a": { icon: "icon-wellies", name: "The wellies" },
  "scout-e": { icon: "icon-laptop", name: "The laptop" },
  "scout-none": { icon: "icon-door", name: "The garage door" },
};
const PODIUM: Record<string, { step: "gold" | "silver" | "bronze"; name: string }> = {
  gold: { step: "gold", name: "Gold" },
  silver: { step: "silver", name: "Silver" },
  bronze: { step: "bronze", name: "Bronze" },
};

type Beat =
  | { kind: "scene" }
  /** What the choice just made did, before moving on. `scene` is the one answered. */
  | { kind: "result"; scene: Scene }
  | { kind: "drive"; to: number }
  | { kind: "end" };

interface Play {
  engine: GameState;
  beat: Beat;
  /** Crates on the trailer, in loading order (choice ids). */
  loaded: string[];
  locked: boolean;
  /** The last lap shown (0 before the race). */
  lap: number;
  /** The latest thing to tell a screen reader. */
  said: string;
}

type Place = "garage" | "trailer" | "track" | "podium";

const isTable = (sc: Scene | null | undefined) => sc?.kind === "choice" && sc.pick > 1;

function placeOf(beat: Beat, scene: Scene | null): Place {
  if (beat.kind === "end") return "podium";
  if (beat.kind === "drive") return "track";
  const sc = beat.kind === "result" ? beat.scene : scene;
  if (lapOf(sc) !== null) return "track";
  return isTable(sc) ? "trailer" : "garage";
}

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const num = (n: number) => n.toLocaleString("en-IE");

/* ---------------- pictures ---------------- */

const px = (x: number, y: number): CSSProperties => ({ "--x": x, "--y": y }) as CSSProperties;

function Img({ name, x, y, w, h, className = "" }: { name: string; x: number; y: number; w: number; h: number; className?: string }) {
  return (
    <span
      className={`${s.img} ${className}`}
      style={{ ...px(x, y), "--w": w, "--h": h, backgroundImage: `url(${ART}/${name}.png)` } as CSSProperties}
      aria-hidden="true"
    />
  );
}

function Kart({ x, y, className = "" }: { x: number; y: number; className?: string }) {
  return (
    <span className={`${s.kart} ${className}`} style={px(x, y)}>
      <KartSprite view="side" scale={1} className={s.kartSvg} />
    </span>
  );
}

/** Tech debt as smoke behind the kart: one puff per point. */
function Smoke({ debt, x, y }: { debt: number; x: number; y: number }) {
  return (
    <>
      {Array.from({ length: debt }, (_, i) => (
        <Img key={i} name="puff" x={x - 8 - i * 7} y={y + 14 - i * 3} w={10} h={8} className={s.puff} />
      ))}
    </>
  );
}

function Track({ moving }: { moving: boolean }) {
  return (
    <>
      <span className={`${s.layer} ${s.far} ${moving ? s.rolling : ""}`} aria-hidden="true" />
      <span className={`${s.layer} ${s.near} ${moving ? s.rolling : ""}`} aria-hidden="true" />
    </>
  );
}

function Trailer({ table, play }: { table: Scene; play: Play }) {
  const all = table.kind === "choice" ? table.choices.map(readPitch) : [];
  const TOP = 42;
  return (
    <>
      <Track moving={false} />
      <Img name="trailer" x={0} y={TOP} w={160} h={46} />
      {placements(all, play.loaded).map((p) => (
        <Img key={p.id} name={`crate-${p.key}`} x={8 + p.slot * 8} y={TOP + 12} w={p.effort * 8 - 1} h={16} className={s.crateIn} />
      ))}
      <span className={`${s.shutter} ${play.locked ? s.shut : ""}`} style={px(8, TOP + 6)} aria-hidden="true" />
    </>
  );
}

function Stage({ game, play, scene }: { game: DecisionGame; play: Play; scene: Scene | null }) {
  const { beat, engine } = play;
  const place = placeOf(beat, scene);
  const shown = beat.kind === "result" ? beat.scene : scene;
  const prop = beat.kind === "scene" || beat.kind === "result" ? PROPS[shown?.id ?? ""] : undefined;
  const debt = engine.meters.debt ?? 0;
  const ending = engine.ending ? PODIUM[engine.ending] : undefined;
  const table = game.scenes.find(isTable);

  let label = "";
  if (place === "garage") label = "The pit garage at night. A phone and a laptop on the workbench, a pair of wellies by it, and the garage door.";
  else if (place === "trailer") label = `The trailer, ${SLOTS} slots long, with ${play.loaded.length} crate${play.loaded.length === 1 ? "" : "s"} loaded${play.locked ? " and the shutter down" : ""}.`;
  else if (place === "podium") label = `The podium. Your kart is on the ${ending?.name.toLowerCase() ?? "bronze"} step.`;
  else if (beat.kind === "drive") label = `Your kart drives lap ${beat.to} through the farmland.`;
  else label = `The circuit through the farmland: dairy cows, a milking parlour and the co-op.${prop ? ` ${PROP_NAME[prop]}.` : ""}${debt ? ` Your kart is trailing ${debt} puff${debt === 1 ? "" : "s"} of smoke.` : ""}`;

  return (
    <div className={`${s.stage} ${s[place]}`} role="img" aria-label={label}>
      {place === "garage" && <Kart x={80} y={58} />}
      {place === "trailer" && table && <Trailer table={table} play={play} />}
      {place === "track" && (
        <>
          <Track moving={beat.kind === "drive"} />
          {prop === "gantry" && <Img name={beat.kind === "result" ? "gantry-off" : "gantry-on"} x={66} y={30} w={56} h={26} />}
          {prop === "pitwall" && <Img name="pitwall" x={60} y={16} w={100} h={50} />}
          {prop === "stands" && <Img name="stands" x={78} y={16} w={80} h={50} />}
          {prop === "flag" && <Img name="flag" x={108} y={18} w={44} h={50} />}
          <Smoke debt={debt} x={KART_X} y={58} />
          <Kart x={KART_X} y={58} className={beat.kind === "drive" ? s.driving : ""} />
          {prop === "warning" && <Img name="warning" x={128} y={6} w={24} h={24} className={s.warning} />}
        </>
      )}
      {place === "podium" && (
        <Kart x={ending?.step === "gold" ? 56 : ending?.step === "silver" ? 14 : 98} y={ending?.step === "gold" ? 30 : ending?.step === "silver" ? 40 : 46} />
      )}
    </div>
  );
}

/* ---------------- the dashboard ---------------- */

function Dash({ game, meters }: { game: DecisionGame; meters: Record<string, number> }) {
  const m = (id: string) => game.meters.find((x) => x.id === id);
  const value = m("value"), cap = m("capacity"), runway = m("runway"), debt = m("debt");
  const cells = (n: number, of: number, cls?: string) => (
    <span className={`${s.cells} ${cls}`} style={{ "--n": of } as CSSProperties} aria-hidden="true">
      {Array.from({ length: of }, (_, i) => (
        <span key={i} className={i < n ? s.on : undefined} />
      ))}
    </span>
  );
  const v = (id: string) => meters[id] ?? 0;
  return (
    <dl className={s.dash}>
      {value && (
        <div className={s.gauge}>
          <dt>{value.label}</dt>
          <dd className={s.big}>{num(v("value"))}</dd>
        </div>
      )}
      {cap && (
        <div className={s.gauge}>
          <dt>{cap.label}</dt>
          <dd>
            <span className={s.reading}>
              {num(v("capacity"))} of {num(cap.max ?? SLOTS)}
            </span>
            {cells(v("capacity"), cap.max ?? SLOTS, s.fuel)}
          </dd>
        </div>
      )}
      {runway && (
        <div className={s.gauge}>
          <dt>{runway.label}</dt>
          <dd>
            <span className={s.reading}>{num(v("runway"))}</span>
            {cells(Math.round(v("runway") / 2), Math.round((runway.max ?? 30) / 2), s.runway)}
          </dd>
        </div>
      )}
      {debt && (
        <div className={s.gauge}>
          <dt>{debt.label}</dt>
          <dd>
            <span className={s.reading}>
              {num(v("debt"))} of {num(debt.max ?? 4)}
            </span>
            {cells(v("debt"), debt.max ?? 4, s.debt)}
          </dd>
        </div>
      )}
    </dl>
  );
}

function Laps({ lap }: { lap: number }) {
  return (
    <ol className={s.laps} aria-hidden="true">
      {Array.from({ length: LAPS }, (_, i) => (
        <li key={i} className={i + 1 < lap ? s.done : i + 1 === lap ? s.now : undefined} />
      ))}
    </ol>
  );
}

/* ---------------- words ---------------- */

const paras = (t: string | string[] | undefined) => (Array.isArray(t) ? t : t ? [t] : []);

function SceneWords({ scene }: { scene: Scene }) {
  return (
    <>
      {paras(scene.body).map((p) => (
        <p key={p}>{p}</p>
      ))}
      {scene.quote && (
        <blockquote className={s.quote}>
          <p>“{scene.quote.text}”</p>
          <footer>{scene.quote.who}</footer>
        </blockquote>
      )}
    </>
  );
}

function Outcome({ game, last }: { game: DecisionGame; last: GameState["last"] }) {
  if (!last) return null;
  const deltas = describeDeltas(game, last.deltas);
  return (
    <div className={s.outcome}>
      <p className={s.you}>
        <span className={s.tag}>You</span> {last.title}
      </p>
      {last.say && (
        <blockquote className={s.quote}>
          <p>“{last.say}”</p>
        </blockquote>
      )}
      {deltas && (
        <p className={s.deltas}>
          {/* The pixel font has no U+2212, so it would draw the minus low, like "_5". */}
          <span aria-hidden="true">{deltas.replace(/\u2212/g, "-")}</span>
          <span className="sr-only">{deltas}</span>
        </p>
      )}
      {last.lines.map((l) => (
        <p key={l}>{l}</p>
      ))}
    </div>
  );
}

function CrateButton({ crate, onLoad }: { crate: Crate; onLoad: (c: Crate) => void }) {
  const off = crate.reason !== "";
  return (
    <li>
      <button type="button" className={`${s.crate} ${off ? s.off : ""}`} aria-disabled={off} onClick={() => onLoad(crate)}>
        <span className={s.crateArt} style={{ "--w": crate.effort * 8 - 1, backgroundImage: `url(${ART}/crate-${crate.key}.png)` } as CSSProperties} aria-hidden="true" />
        <span className={s.crateName}>{crate.name}</span>
        <span className={s.crateNums}>
          {crate.effortText} · {crate.riceText}
        </span>
        {off && <span className={s.reason}>{crate.reason}</span>}
      </button>
    </li>
  );
}

/* ---------------- the game ---------------- */

function start(game: DecisionGame): Play {
  return { engine: newGame(game), beat: { kind: "scene" }, loaded: [], locked: false, lap: 0, said: "" };
}

export default function SixLapGrandPrix({ game: g, onComplete }: DeviceProps) {
  const game = g as DecisionGame;
  const [play, setPlay] = useState<Play | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const root = useRef<HTMLElement>(null);
  const titleId = useId();

  const scene = play ? currentScene(game, play.engine) : null;
  const beat = play?.beat;
  const turn = play ? `${beat?.kind}:${play.engine.scene}:${play.engine.ending}:${play.lap}:${play.engine.history.length === 0}` : "";

  // Each new beat: the heading takes focus, and the game comes back into view.
  useEffect(() => {
    if (!turn) return;
    heading.current?.focus({ preventScroll: true });
    const top = root.current?.getBoundingClientRect().top ?? 0;
    if (top < 0 || top > window.innerHeight * 0.6) root.current?.scrollIntoView({ block: "start" });
  }, [turn]);

  // The drive between laps: two seconds, then the kart stops for the next event.
  const driving = beat?.kind === "drive" ? beat.to : 0;
  useEffect(() => {
    if (!driving) return;
    const id = window.setTimeout(() => setPlay((p) => (p && p.beat.kind === "drive" ? { ...p, beat: { kind: "scene" }, lap: p.beat.to } : p)), DRIVE_MS);
    return () => window.clearTimeout(id);
  }, [driving]);

  const ended = beat?.kind === "end";
  useEffect(() => {
    if (ended) onComplete();
  }, [ended, onComplete]);

  const pick = (id: string) =>
    setPlay((p) => {
      if (!p) return p;
      const sc = currentScene(game, p.engine);
      if (!sc) return p;
      const engine = choose(game, p.engine, id);
      if (isTable(sc)) {
        const loaded = [...p.loaded, id];
        const left = engine.meters.capacity ?? 0;
        const name = sc.kind === "choice" ? readPitch(sc.choices.find((c) => c.id === id)!).name : "";
        const said = `Loaded: ${name}. ${left} person-week${left === 1 ? "" : "s"} left.`;
        if (engine.scene === sc.id) return { ...p, engine, loaded, said };
        return { ...p, engine, loaded, locked: true, beat: { kind: "result", scene: sc }, said: "The trailer is full: the shutter comes down." };
      }
      return { ...p, engine, beat: { kind: "result", scene: sc }, said: "" };
    });

  const lockPlan = () =>
    setPlay((p) => {
      const sc = p && currentScene(game, p.engine);
      return p && sc ? { ...p, engine: skip(game, p.engine), locked: true, beat: { kind: "result", scene: sc }, said: "" } : p;
    });

  const refuse = (c: Crate) => setPlay((p) => p && { ...p, said: `${c.name}: ${c.reason}.` });

  const next = () =>
    setPlay((p) => {
      if (!p) return p;
      if (p.engine.ending) return { ...p, beat: { kind: "end" }, said: "" };
      const lap = lapOf(currentScene(game, p.engine));
      if (lap !== null && p.lap >= 1 && lap > p.lap && !reduced()) return { ...p, beat: { kind: "drive", to: lap }, said: `Driving lap ${lap} of ${LAPS}.` };
      return { ...p, beat: { kind: "scene" }, lap: lap ?? p.lap, said: "" };
    });

  const skipDrive = () => setPlay((p) => (p && p.beat.kind === "drive" ? { ...p, beat: { kind: "scene" }, lap: p.beat.to } : p));

  /* ---------- title ---------- */
  if (!play || !beat) {
    return (
      <section className={s.game} ref={root} aria-labelledby={titleId}>
        <div className={s.stageArea}>
          <div className={`${s.stage} ${s.track}`} role="img" aria-label="Your kart on the grid, under the start lights.">
            <Track moving={false} />
            <Img name="gantry-on" x={66} y={30} w={56} h={26} />
            <Kart x={KART_X} y={58} />
          </div>
        </div>
        <div className={s.panel}>
          <h3 id={titleId} className={s.heading}>
            {game.title}
          </h3>
          {paras(game.intro).map((p) => (
            <p key={p}>{p}</p>
          ))}
          <button type="button" className={`${s.btn} ${s.primary}`} onClick={() => setPlay(start(game))}>
            {game.startLabel}
          </button>
        </div>
      </section>
    );
  }

  const shown = beat.kind === "result" ? beat.scene : scene;
  const lap = beat.kind === "drive" ? beat.to : lapOf(shown);
  const prop = shown ? PROPS[shown.id] : undefined;
  const endingData = play.engine.ending ? game.endings.find((e) => e.id === play.engine.ending) : undefined;
  const nextLap = lapOf(scene);
  const continueLabel = play.engine.ending
    ? "To the podium"
    : nextLap !== null && play.lap >= 1 && nextLap > play.lap
      ? `Drive lap ${nextLap}`
      : nextLap === 1
        ? "Line up on the grid"
        : "Continue";

  return (
    <section className={s.game} ref={root} aria-labelledby={titleId}>
      <div className={s.stageArea}>
        <Stage game={game} play={play} scene={scene} />
        {play.lap >= 1 || lap ? <Laps lap={lap ?? play.lap} /> : null}
      </div>

      {beat.kind !== "end" && play.engine.history.length > 0 && <Dash game={game} meters={play.engine.meters} />}

      <div className={s.panel}>
        {beat.kind === "drive" ? (
          <>
            <p className={s.stageName}>
              Lap {beat.to} of {LAPS}
            </p>
            <h3 id={titleId} ref={heading} tabIndex={-1} className={s.heading}>
              Driving lap {beat.to}
            </h3>
            <button type="button" className={`${s.btn} ${s.secondary}`} onClick={skipDrive}>
              Skip the drive
            </button>
          </>
        ) : beat.kind === "end" && endingData ? (
          <>
            <p className={s.stageName}>Podium</p>
            <h3 id={titleId} ref={heading} tabIndex={-1} className={`${s.heading} ${s[PODIUM[endingData.id]?.step ?? "bronze"]}`}>
              {endingData.title}
            </h3>
            {paras(endingData.text).map((p) => (
              <p key={p}>{p}</p>
            ))}
            {game.scorecard.length > 0 && (
              <table className={s.scorecard}>
                <caption>Your scorecard</caption>
                <thead>
                  <tr>
                    <th scope="col">Key Concept</th>
                    <th scope="col">Grade</th>
                    <th scope="col">Why</th>
                  </tr>
                </thead>
                <tbody>
                  {scorecard(game, play.engine).map((gr) => (
                    <tr key={gr.skill}>
                      <th scope="row">{gr.skill}</th>
                      <td className={`${s.grade} ${s[`g${gr.grade}`] ?? ""}`}>{gr.grade}</td>
                      <td>{gr.text}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {game.closing && <p className={s.closing}>{game.closing}</p>}
            <button type="button" className={`${s.btn} ${s.primary}`} onClick={() => setPlay(start(game))}>
              Play again
            </button>
          </>
        ) : shown ? (
          <>
            <p className={s.stageName}>
              {shown.stage}
              {prop && !shown.stage?.includes(PROP_NAME[prop]) ? <span className={s.event}>{PROP_NAME[prop]}</span> : null}
            </p>
            <h3 id={titleId} ref={heading} tabIndex={-1} className={s.heading}>
              {shown.title}
            </h3>

            {beat.kind === "scene" ? (
              <>
                <SceneWords scene={shown} />
                {isTable(shown) ? (
                  <>
                    <Outcome game={game} last={shown.id === play.engine.scene && play.loaded.length ? play.engine.last : null} />
                    <ul className={s.yard} aria-label="Pitches">
                      {crates(shown, play.engine, play.loaded).map((c) => (
                        <CrateButton key={c.key} crate={c} onLoad={(cr) => (cr.reason ? refuse(cr) : pick(cr.id))} />
                      ))}
                    </ul>
                    {shown.kind === "choice" && shown.skip && (
                      <button type="button" className={`${s.btn} ${s.primary}`} onClick={lockPlan}>
                        {shown.skip.label}
                      </button>
                    )}
                  </>
                ) : (
                  <ul className={`${s.choices} ${shown.id === "cooldown" ? s.garageChoices : ""}`}>
                    {availableChoices(game, play.engine).map((c) => {
                          const thing = GARAGE_ICON[c.id];
                          return (
                            <li key={c.id}>
                              <button type="button" className={`${s.btn} ${s.choice}`} onClick={() => pick(c.id)}>
                                {thing && <span className={s.icon} style={{ backgroundImage: `url(${ART}/${thing.icon}.png)` }} role="img" aria-label={`${thing.name}:`} />}
                                <span>{c.label}</span>
                              </button>
                            </li>
                          );
                    })}
                  </ul>
                )}
              </>
            ) : (
              <>
                <Outcome game={game} last={play.engine.last} />
                <button type="button" className={`${s.btn} ${s.primary}`} onClick={next}>
                  {continueLabel}
                </button>
              </>
            )}
          </>
        ) : null}
        <p className="sr-only" aria-live="polite">
          {play.said}
        </p>
      </div>
    </section>
  );
}

