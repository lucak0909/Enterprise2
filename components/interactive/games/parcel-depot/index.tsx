"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { choose, currentScene, evaluateEnding, getScene, newGame, type GameState } from "@/lib/game/engine";
import type { Choice, DecisionGame, Meter, Scene } from "@/lib/game/schema";
import type { DeviceProps } from "../../InteractiveView";
import s from "./parcel-depot.module.css";

/**
 * Parcel Depot: the dispatch bench of a small charity in Geneva. Each request comes down the conveyor
 * as a parcel and opens on the bench. Pull one of three levers: Ship it (into the van), Block it (onto
 * the shelf, which fills up with work people needed) or Fix it (through the repair bench, sealed, then
 * into the van). The morning after, the van leaves and the front page comes off the press with the
 * ending as its headline. All the rules are in lib/game/engine; the lever a choice belongs to comes
 * from the end of its id (-ship, -block, -fix), and the levers are always in that order.
 */

const ART = "/pixel/games/parcel-depot";
type Kind = "ship" | "block" | "fix";
type Phase = "intro" | "bench" | "result" | "leaving" | "morning";
const KINDS: Kind[] = ["ship", "block", "fix"];

/** Where a parcel sprite (20 x 16) stands in the depot, in its pixels. See scenes/games/parcel-depot.mjs. */
const SPOTS = {
  belt: [-20, 46],
  bench: [52, 48],
  repair: [82, 70],
  van: [108, 50],
  shelf: [
    [6, 14],
    [20, 14],
    [34, 14],
    [6, 32],
    [20, 32],
  ],
} as const;

const WENT: Record<Kind, string> = {
  ship: "Shipped: into the van",
  block: "Blocked: onto the shelf",
  fix: "Fixed: through the repair bench, sealed, into the van",
};

function kindOf(id: string): Kind | null {
  const k = id.slice(id.lastIndexOf("-") + 1);
  return (KINDS as string[]).includes(k) ? (k as Kind) : null;
}

/** The three levers in the same order every time, whatever order the YAML lists them in. */
function levers(scene: Scene | null): Array<{ kind: Kind; choice: Choice }> {
  if (!scene || scene.kind !== "choice") return [];
  return KINDS.flatMap((kind) => {
    const choice = scene.choices.find((c) => kindOf(c.id) === kind);
    return choice ? [{ kind, choice }] : [];
  });
}

const signed = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : "0");

function at([x, y]: readonly [number, number] | readonly number[], name: string): Record<string, number> {
  return { [`--${name}x`]: x ?? 0, [`--${name}y`]: y ?? 0 };
}

/** Public trust, -5 to 5, with zero in the middle: a row of cells filled from zero towards the value. */
function Gauge({ meter, value, change }: { meter: Meter; value: number; change?: number }) {
  const min = meter.min ?? -5;
  const max = meter.max ?? 5;
  const cells = Array.from({ length: max - min + 1 }, (_, i) => min + i);
  return (
    <div className={s.gauge}>
      <p className={s.gaugeHead}>
        <span>{meter.label}</span>
        <strong className={s.gaugeValue} data-sign={Math.sign(value)}>
          {signed(value)}
        </strong>
        {change ? <span className={s.gaugeChange}>({signed(change)})</span> : null}
      </p>
      <div
        className={s.cells}
        role="img"
        aria-label={`${meter.label}: ${signed(value)}, on a scale from ${signed(min)} to ${signed(max)}`}
      >
        {cells.map((n) => (
          <span
            key={n}
            className={s.cell}
            data-zero={n === 0 || undefined}
            data-on={(value > 0 && n > 0 && n <= value) || (value < 0 && n < 0 && n >= value) || undefined}
            data-neg={n < 0 || undefined}
          />
        ))}
      </div>
      <p className={s.gaugeEnds} aria-hidden="true">
        <span>{signed(min)}</span>
        <span>0</span>
        <span>{signed(max)}</span>
      </p>
    </div>
  );
}

function Lever({ kind, pulled }: { kind: Kind; pulled: boolean }) {
  return (
    <span className={s.lever} data-pulled={pulled || undefined}>
      <img className={`pixelated ${s.leverUp}`} src={`${ART}/lever-${kind}.png`} alt="" />
      <img className={`pixelated ${s.leverDown}`} src={`${ART}/lever-${kind}-pulled.png`} alt="" />
    </span>
  );
}

function Ticket({ scene }: { scene: Scene }) {
  return (
    <>
      {scene.body.map((t) => (
        <p key={t} className={s.body}>
          {t}
        </p>
      ))}
      {scene.code ? (
        <pre className={s.code}>
          <code>{scene.code.replace(/\n$/, "")}</code>
        </pre>
      ) : null}
    </>
  );
}

export default function ParcelDepot({ game: raw, onComplete }: DeviceProps) {
  const game = raw as DecisionGame;
  const [view, setView] = useState<{ state: GameState; phase: Phase }>(() => ({ state: newGame(game), phase: "intro" }));
  const { state, phase } = view;

  const trust = game.meters.find((m) => !m.hidden);
  const trustValue = trust ? (state.meters[trust.id] ?? trust.start) : 0;
  const last = state.history.at(-1);
  const showing = phase === "result" || phase === "leaving";
  const scene = showing && last ? getScene(game, last.scene) : phase === "bench" ? currentScene(game, state) : null;
  const pickedKind = showing && last ? kindOf(last.choice) : null;
  const change = showing && trust ? (state.last?.deltas[trust.id] ?? 0) : 0;
  const ending = phase === "morning" ? evaluateEnding(game, state) : null;

  // Every parcel so far, with where it went.
  const done = state.history.map((h) => ({ ...h, kind: kindOf(h.choice), scene: getScene(game, h.scene) }));
  // Blocked parcels sit on the shelf; the one just blocked is still on its way there.
  const moving = phase === "result" ? done.length - 1 : -1;
  const shelved = done.filter((d, i) => d.kind === "block" && i !== moving);
  const blockedCount = done.filter((d) => d.kind === "block").length;
  const total = game.scenes.length;

  const heading = useRef<HTMLHeadingElement>(null);
  const step = `${phase === "leaving" ? "result" : phase}-${state.history.length}`;
  // Move focus to the new heading when the turn changes, but not on load (React may run this twice).
  const shown = useRef(step);
  useEffect(() => {
    if (shown.current === step) return;
    shown.current = step;
    heading.current?.focus();
  }, [step]);

  const finish = () => {
    onComplete();
    setView((v) => ({ ...v, phase: "morning" }));
  };
  const pull = (id: string) => setView({ state: choose(game, state, id), phase: "result" });
  const go = () => {
    if (phase === "intro") return setView({ state, phase: "bench" });
    if (phase === "result" && state.ending) {
      // The van drives off; under reduced motion it is simply gone.
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return finish();
      return setView({ state, phase: "leaving" });
    }
    if (phase === "result") return setView({ state, phase: "bench" });
    setView({ state: newGame(game), phase: "intro" });
  };
  const goLabel =
    phase === "intro" ? game.startLabel : phase === "morning" ? "Play again" : state.ending ? "Send the van" : "Next parcel";

  // The parcel in play and the path it takes.
  let parcel: { key: string; path: string; style: CSSProperties } | null = null;
  if (phase === "bench") {
    parcel = { key: `in-${state.history.length}`, path: "arrive", style: { ...at(SPOTS.belt, "f"), ...at(SPOTS.bench, "t") } as CSSProperties };
  } else if (phase === "result" && pickedKind) {
    const to = pickedKind === "block" ? (SPOTS.shelf[blockedCount - 1] ?? SPOTS.shelf[4]) : SPOTS.van;
    parcel = {
      key: `out-${state.history.length}`,
      path: pickedKind,
      style: { ...at(SPOTS.bench, "f"), ...at(SPOTS.repair, "m"), ...at(to, "t") } as CSSProperties,
    };
  }

  const status =
    phase === "result" && pickedKind
      ? `${WENT[pickedKind]}. ${trust ? `${trust.label} ${change ? signed(change) : "unchanged"}, now ${signed(trustValue)}.` : ""}`
      : "";

  return (
    <section className={s.game} aria-label={game.title}>
      <div className={s.layout}>
        <div className={s.stageWrap}>
          {phase === "morning" ? (
            <div
              className={s.stage}
              role="img"
              aria-label="The press room the morning after. The front page comes off the press, with the lake through the window."
            >
              <img className={`pixelated ${s.full}`} src={`${ART}/press.png`} alt="" />
            </div>
          ) : (
            <div
              className={s.stage}
              role="img"
              aria-label={`The dispatch bench. ${
                phase === "bench" ? "A parcel has come down the conveyor and is open on the bench. " : ""
              }${blockedCount} ${blockedCount === 1 ? "parcel" : "parcels"} on the shelf. The van waits at the loading door, with the lake behind it.`}
            >
              <img className={`pixelated ${s.full}`} src={`${ART}/depot.png`} alt="" />
              <div className={s.door}>
                <img
                  className={`pixelated ${s.van}`}
                  data-leaving={phase === "leaving" || undefined}
                  onAnimationEnd={phase === "leaving" ? finish : undefined}
                  src={`${ART}/van.png`}
                  alt=""
                />
              </div>
              {shelved.map((d, i) => (
                <img
                  key={d.scene.id}
                  className={`pixelated ${s.parcel}`}
                  style={at(SPOTS.shelf[i] ?? SPOTS.shelf[4], "t") as CSSProperties}
                  src={`${ART}/parcel-plain.png`}
                  alt=""
                />
              ))}
              {phase === "intro" ? (
                <img className={`pixelated ${s.parcel}`} style={at([12, 46], "t") as CSSProperties} src={`${ART}/parcel-plain.png`} alt="" />
              ) : null}
              {parcel ? (
                <span key={parcel.key} className={s.mover} data-path={parcel.path} style={parcel.style}>
                  <img className={`pixelated ${s.closed}`} src={`${ART}/parcel-plain.png`} alt="" />
                  <img className={`pixelated ${s.open}`} src={`${ART}/parcel-open.png`} alt="" />
                  <img className={`pixelated ${s.sealed}`} src={`${ART}/parcel-sealed.png`} alt="" />
                </span>
              ) : null}
            </div>
          )}
        </div>

        <div className={s.card}>
          {phase === "morning" && ending ? (
            <>
              <p className={s.meta}>
                <span className={s.counter}>The morning after</span>
              </p>
              <div className={s.paper}>
                <img className={`pixelated ${s.masthead}`} src={`${ART}/front-top.png`} alt="" />
                <h3 className={s.headline} ref={heading} tabIndex={-1}>
                  {ending.title}
                </h3>
                {ending.text.map((t) => (
                  <p key={t} className={s.standfirst}>
                    {t}
                  </p>
                ))}
                <img className={`pixelated ${s.columns}`} src={`${ART}/front-body.png`} alt="" />
              </div>
              {trust ? <Gauge meter={trust} value={trustValue} /> : null}
              <h4 className={s.listHead}>Where each parcel went</h4>
              <ol className={s.manifest}>
                {done.map((d) => (
                  <li key={d.scene.id} data-kind={d.kind ?? undefined}>
                    <img
                      className="pixelated"
                      src={`${ART}/parcel-${d.kind === "fix" ? "sealed" : "plain"}.png`}
                      alt=""
                    />
                    <div>
                      <p className={s.manifestStage}>{d.scene.stage}</p>
                      <p className={s.manifestTitle}>{d.scene.title}</p>
                      <p>
                        <strong>{d.kind ? WENT[d.kind] : d.label}.</strong> {d.label}
                      </p>
                      {d.scene.kind === "choice" ? (
                        <p className={s.why}>{d.scene.choices.find((c) => c.id === d.choice)?.feedback}</p>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ol>
              {game.closing ? <p className={s.closing}>{game.closing}</p> : null}
            </>
          ) : (
            <>
              <p className={s.meta}>
                <span className={s.counter}>{phase === "intro" ? game.title : scene?.stage}</span>
              </p>
              <h3 className={s.heading} ref={heading} tabIndex={-1}>
                {phase === "intro" ? game.intro[0] : scene?.title}
              </h3>
              {phase === "intro"
                ? game.intro.slice(1).map((t) => (
                    <p key={t} className={s.body}>
                      {t}
                    </p>
                  ))
                : null}
              {scene ? <Ticket scene={scene} /> : null}

              {scene ? (
                <ul className={s.levers} aria-label="Levers">
                  {levers(scene).map(({ kind, choice }) => {
                    const isPicked = showing && last?.choice === choice.id;
                    return (
                      <li key={choice.id}>
                        {phase === "bench" ? (
                          <button type="button" className={s.choice} data-kind={kind} onClick={() => pull(choice.id)}>
                            <Lever kind={kind} pulled={false} />
                            <span className={s.label}>{choice.label}</span>
                          </button>
                        ) : (
                          <div className={s.choice} data-kind={kind} data-picked={isPicked || undefined} data-dim={!isPicked || undefined}>
                            <Lever kind={kind} pulled={isPicked} />
                            <span className={s.label}>
                              {choice.label}
                              {isPicked ? <span className="sr-only"> (you pulled this lever)</span> : null}
                            </span>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              ) : null}

              {showing && pickedKind && state.last ? (
                <div className={s.feedback} data-change={Math.sign(change)}>
                  <p className={s.went}>
                    {WENT[pickedKind]}.
                    {pickedKind === "block" ? (
                      <span className={s.shelfCount}>
                        {" "}
                        {blockedCount} of {total} requests on the shelf.
                      </span>
                    ) : null}
                  </p>
                  {state.last.lines.map((l) => (
                    <p key={l}>{l}</p>
                  ))}
                </div>
              ) : null}

              {trust ? <Gauge meter={trust} value={trustValue} change={showing ? change : undefined} /> : null}
            </>
          )}

          {phase !== "bench" ? (
            <button type="button" className={s.go} onClick={go} disabled={phase === "leaving"}>
              {goLabel}
            </button>
          ) : null}
          <p className="sr-only" role="status">
            {status}
          </p>
        </div>
      </div>
    </section>
  );
}
