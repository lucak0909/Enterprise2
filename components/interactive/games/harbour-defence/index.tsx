"use client";

// Harbour Tower Defence: Protect the Charity as a harbour at dusk. Harbour Light is the charity, so the
// player defends the harbour: spend 10 points on controls, built as buildings on the pier, then bring
// in the year's five incidents as boats, one at a time. Every word and rule comes from
// components/interactive/protectTheCharity.data.ts; this file only draws them and keeps the year in order.

import { useEffect, useId, useRef, useState } from "react";
import type { CustomGame } from "@/lib/game/schema";
import type { DeviceProps } from "../../InteractiveView";
import {
  AUDIT_NOTE,
  BOATS,
  BUDGET,
  BUILD_HINT,
  BUILDINGS,
  CONTROLS,
  INCIDENTS,
  INTRO,
  LIGHTHOUSE_ON,
  NO_LIGHTHOUSE,
  PIER,
  SLIPPED,
  canAfford,
  cantAfford,
  cheapestLine,
  cost,
  incidentLine,
  isPerfect,
  lowerFirst,
  playYear,
  pointsLeft,
  pointsWord,
  scoreMessage,
  type ControlId,
} from "../../protectTheCharity.data";
import s from "./harbour-defence.module.css";

const ART = "/pixel/games/harbour-defence";
/** Stage layout, in art pixels (the scene file draws to the same numbers). */
const DECK = 66;
const BUILDING = { w: 16, h: 32 };
const BOAT = { w: 28, h: 22, y: 70 };
const plotX = (i: number) => 18 + i * 17;
/** Where a boat waits out in open water, and where one that slips past ends up. */
const AT_SEA = 164;
const IN_HARBOUR = -10;
/** How long a boat takes to sail in; the CSS transition matches. */
const SAIL_MS = 1100;

type Step = "enter" | "sail" | "done";
type Phase = { kind: "build" } | { kind: "year"; boat: number; step: Step } | { kind: "end" };

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function Sprite({ name, x, y, w, h, className }: { name: string; x: number; y: number; w: number; h: number; className?: string }) {
  return (
    <span
      className={`${s.sprite} ${className ?? ""}`}
      style={{ left: `calc(${x} * var(--px))`, top: `calc(${y} * var(--px))`, width: `calc(${w} * var(--px))`, height: `calc(${h} * var(--px))`, backgroundImage: `url(${ART}/${name}.png)` }}
    />
  );
}

export default function HarbourDefence({ game, onComplete }: DeviceProps<CustomGame>) {
  const [picks, setPicks] = useState<ControlId[]>([]);
  const [phase, setPhase] = useState<Phase>({ kind: "build" });
  const headingRef = useRef<HTMLHeadingElement>(null);
  const timers = useRef<number[]>([]);
  const ids = useId();

  const results = playYear(picks);
  const left = pointsLeft(picks);
  const current = phase.kind === "year" ? results[phase.boat]! : null;
  const arrived = phase.kind === "year" && phase.step === "done";
  const lighthouseBuilt = picks.includes("external-audit");

  // Each new turn: move focus to its heading (never on first load).
  const turn = phase.kind === "year" ? `year:${phase.boat}` : phase.kind;
  const shownTurn = useRef(turn);
  useEffect(() => {
    if (shownTurn.current === turn) return;
    shownTurn.current = turn;
    headingRef.current?.focus();
  }, [turn]);

  // Reaching the year end clears the checkpoint. onComplete changes on every render of the page, so keep the latest.
  const ended = phase.kind === "end";
  const completeRef = useRef(onComplete);
  useEffect(() => {
    completeRef.current = onComplete;
  });
  useEffect(() => {
    if (ended) completeRef.current();
  }, [ended]);

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  useEffect(() => clearTimers, []);

  /** Bring a boat in: its incident shows at once, then it sails to the first building that catches it. */
  const bringIn = (boat: number) => {
    clearTimers();
    if (reducedMotion()) {
      setPhase({ kind: "year", boat, step: "done" });
      return;
    }
    setPhase({ kind: "year", boat, step: "enter" });
    // Let the boat be drawn out at sea first, then set it sailing.
    timers.current.push(window.setTimeout(() => setPhase({ kind: "year", boat, step: "sail" }), 30));
    timers.current.push(window.setTimeout(() => setPhase({ kind: "year", boat, step: "done" }), 30 + SAIL_MS));
  };

  const toggle = (id: ControlId) => {
    if (!canAfford(picks, id)) return;
    setPicks((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  };

  const restart = () => {
    clearTimers();
    setPicks([]);
    setPhase({ kind: "build" });
  };

  // ---------- the harbour ----------
  const stop = current?.caughtWith ? PIER.indexOf(current.caughtWith.control) : null;
  const boatX = phase.kind !== "year" || phase.step === "enter" ? AT_SEA : stop === null ? IN_HARBOUR : plotX(stop) + 8 - BOAT.w / 2;
  const stateOf = (id: ControlId) => {
    if (!picks.includes(id)) return "unbuilt";
    if (id === "external-audit") return ended ? "lit" : "built";
    return arrived && current?.caughtWith?.control === id ? "lit" : "built";
  };
  const built = PIER.filter((id) => picks.includes(id));
  const boatInfo = phase.kind === "year" ? BOATS[phase.boat]! : null;
  const scene = [
    "The harbour at dusk, with the Jet d'Eau in the distance.",
    built.length ? `Built on the pier: ${built.map((id) => lowerFirst(BUILDINGS[id])).join("; ")}.` : "Nothing built on the pier yet.",
    boatInfo && current
      ? !arrived
        ? `${capital(boatInfo.name)} is coming in.`
        : current.caughtWith
          ? `${capital(lowerFirst(BUILDINGS[current.caughtWith.control]))} lights up and stops ${boatInfo.name}.`
          : `${capital(boatInfo.name)} slips past into the harbour.`
      : "",
    ended && lighthouseBuilt ? LIGHTHOUSE_ON : "",
  ]
    .filter(Boolean)
    .join(" ");

  const stageName = phase.kind === "build" ? "Before the year" : phase.kind === "year" ? `Boat ${phase.boat + 1} of ${INCIDENTS.length}` : "After the year";
  const heading = phase.kind === "build" ? "Build your controls" : phase.kind === "year" ? current!.incident.short : "Year end";

  return (
    <section className={s.game} aria-labelledby={`${ids}-title`}>
      <div className={s.hud}>
        <h3 id={`${ids}-title`} className={s.title}>
          {game.title}
        </h3>
        <span className={s.hudStage}>Harbour Tower Defence</span>
      </div>

      <div className={s.stageArea}>
        <div className={s.stage} role="img" aria-label={scene}>
          {PIER.map((id, i) => (
            <Sprite key={id} name={`${id}-${stateOf(id)}`} x={plotX(i)} y={DECK - BUILDING.h} w={BUILDING.w} h={BUILDING.h} />
          ))}
          {boatInfo && (
            <span
              key={phase.kind === "year" ? phase.boat : "none"}
              className={`${s.boat} ${phase.kind === "year" && phase.step !== "enter" ? s.sailing : ""}`}
              style={{
                width: `calc(${BOAT.w} * var(--px))`,
                height: `calc(${BOAT.h} * var(--px))`,
                top: `calc(${BOAT.y} * var(--px))`,
                transform: `translateX(calc(${boatX} * var(--px)))`,
                backgroundImage: `url(${ART}/boat-${boatInfo.sprite}.png)`,
              }}
            />
          )}
        </div>
      </div>

      <div className={s.meter} aria-hidden="true">
        <span className={s.meterLabel}>Points left</span>
        <span className={s.pips}>
          {Array.from({ length: BUDGET }, (_, i) => (
            <span key={i} className={i < left ? s.pipOn : s.pip} />
          ))}
        </span>
        <span className={s.meterValue}>
          {left} / {BUDGET}
        </span>
      </div>

      <div className={s.panel}>
        <p className={s.stageName}>{stageName}</p>
        <h4 ref={headingRef} tabIndex={-1} className={s.heading}>
          {heading}
        </h4>

        {phase.kind === "build" && (
          <>
            <p>{INTRO}</p>
            <p className={s.hint}>{BUILD_HINT}</p>
            <p className={s.points} aria-live="polite">
              Points left: <strong>{left}</strong> / {BUDGET}
            </p>
            <ul className={s.plots} aria-label={`Plots on the pier (you have ${BUDGET} points)`}>
              {CONTROLS.map((c) => {
                const isBuilt = picks.includes(c.id);
                const blocked = !isBuilt && !canAfford(picks, c.id);
                const reasonId = `${ids}-why-${c.id}`;
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      className={`${s.btn} ${s.plot}`}
                      aria-pressed={isBuilt}
                      aria-disabled={blocked || undefined}
                      aria-describedby={blocked ? reasonId : undefined}
                      onClick={() => toggle(c.id)}
                    >
                      <span className={s.thumb} aria-hidden="true" style={{ backgroundImage: `url(${ART}/${c.id}-${isBuilt ? "built" : "unbuilt"}.png)` }} />
                      <span className={s.plotText}>
                        <span className={s.plotName}>{c.label}</span>
                        <span className={s.plotBuilding}>{BUILDINGS[c.id]}</span>
                        {blocked && (
                          <span id={reasonId} className={s.reason}>
                            {cantAfford(c, left)}
                          </span>
                        )}
                      </span>
                      <span className={s.plotSide}>
                        <span className={s.cost}>{pointsWord(c.cost)}</span>
                        <span className={isBuilt ? s.builtTag : s.emptyTag}>{isBuilt ? "Built" : "Empty plot"}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <button type="button" className={`${s.btn} ${s.primary}`} onClick={() => bringIn(0)}>
              Start the year
            </button>
          </>
        )}

        {phase.kind === "year" && current && (
          <>
            <p className={s.incident}>{current.incident.text}</p>
            <div className={s.verdictBox} aria-live="polite">
              {arrived && (
                <p className={current.caught ? s.caught : s.missed}>
                  <strong className={s.tag}>{current.caught ? "CAUGHT" : "MISSED"}</strong>{" "}
                  {current.caught ? incidentLine(current) : `${SLIPPED} ${incidentLine(current)}`}
                </p>
              )}
              {arrived && current.caught && <p className={s.also}>Controls that catch it: {lowerFirst(current.incident.caughtBy)}.</p>}
            </div>
            <button
              type="button"
              className={`${s.btn} ${s.primary}`}
              disabled={!arrived}
              onClick={() => (phase.boat < INCIDENTS.length - 1 ? bringIn(phase.boat + 1) : (clearTimers(), setPhase({ kind: "end" })))}
            >
              {phase.boat < INCIDENTS.length - 1 ? `Bring in boat ${phase.boat + 2} of ${INCIDENTS.length}` : "End the year"}
            </button>
          </>
        )}

        {phase.kind === "end" && (
          <>
            <div className={s.audit}>
              <p>
                <strong>{lighthouseBuilt ? LIGHTHOUSE_ON : NO_LIGHTHOUSE}</strong>
              </p>
              <p>{AUDIT_NOTE}</p>
            </div>

            <p className={s.score}>
              <strong className={s.big}>
                {results.filter((r) => r.caught).length} of {INCIDENTS.length} caught
              </strong>
            </p>
            <ul className={s.outcomes}>
              {results.map((r, i) => (
                <li key={r.incident.short}>
                  <strong className={`${s.tag} ${r.caught ? s.pass : s.fail}`}>{r.caught ? "CAUGHT" : "MISSED"}</strong>
                  <span>
                    <strong>
                      {i + 1}. {r.incident.short}.
                    </strong>{" "}
                    {r.incident.text} <span className={s.line}>{incidentLine(r)}</span>
                  </span>
                </li>
              ))}
            </ul>

            <h5 className={s.subhead}>Your controls</h5>
            {picks.length > 0 ? (
              <ul className={s.chosen}>
                {CONTROLS.filter((c) => picks.includes(c.id)).map((c) => (
                  <li key={c.id}>
                    {c.label} ({pointsWord(c.cost)})
                  </li>
                ))}
              </ul>
            ) : (
              <p>You didn&apos;t buy any controls.</p>
            )}
            <p>
              Points spent: <strong>{cost(picks)}</strong> / {BUDGET}
            </p>

            <div className={s.feedback}>
              <p>{scoreMessage(picks)}</p>
              {!isPerfect(picks) && <p>{cheapestLine()}</p>}
            </div>

            <button type="button" className={`${s.btn} ${s.primary}`} onClick={restart}>
              Try a different plan
            </button>
          </>
        )}
      </div>
    </section>
  );
}

function capital(t: string): string {
  return t.charAt(0).toUpperCase() + t.slice(1);
}
