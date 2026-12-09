"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { choose, currentScene, evaluateEnding, getScene, newGame, type GameState } from "@/lib/game/engine";
import type { DecisionGame } from "@/lib/game/schema";
import type { DeviceProps } from "../../InteractiveView";
import s from "./defuse-the-device.module.css";

/**
 * Defuse the Device: a sealed incident case on a desk at night, with three modules, one per decision.
 * Cut one of three wires: the right call turns the module's light green; a wrong one trips the alarm
 * light, buzzes the case and leaves the module amber. The clock on the lid shows story time only: the
 * hidden `clock` meter in the YAML. All the rules are in lib/game/engine.
 */

const ART = "/pixel/games/defuse-the-device";
/** Where things sit on the desk, in its pixels (see scripts/pixel/scenes/games/defuse-the-device.mjs). */
const LIGHTS_X = [48, 76, 104];
const WIRES = ["blue", "gold", "violet"] as const;
const DEADLINE = "Friday 10:00";

type Phase = "lid" | "module" | "result" | "open";
type Light = "off" | "ok" | "amber";

/** **bold**, the only markup the text uses. */
function Rich({ text }: { text: string }) {
  return (
    <>
      {text
        .split(/(\*\*[^*]+\*\*)/g)
        .map((p, i) =>
          p.startsWith("**") && p.length > 4 ? (
            <strong key={i}>{p.slice(2, -2)}</strong>
          ) : (
            <Fragment key={i}>{p}</Fragment>
          ),
        )}
    </>
  );
}

/** The lid's clock in pixel digits: hours, then :00. */
function Clock({ hours }: { hours: number }) {
  const chars = `${String(hours).padStart(2, "0")}:00`.split("");
  return (
    <span className={s.clock} role="img" aria-label={`Clock on the lid: ${hours} hours left`}>
      {chars.map((ch, i) => (
        <img
          key={i}
          className={`pixelated ${ch === ":" ? s.colon : s.digit}`}
          src={`${ART}/${ch === ":" ? "colon" : `digit-${ch}`}.png`}
          alt=""
        />
      ))}
    </span>
  );
}

const LIGHT_WORD: Record<Light, string> = { off: "not yet", ok: "safe", amber: "amber" };

export default function DefuseTheDevice({ game: raw, onComplete }: DeviceProps) {
  const game = raw as DecisionGame;
  const [view, setView] = useState<{ state: GameState; phase: Phase }>(() => ({ state: newGame(game), phase: "lid" }));
  const { state, phase } = view;

  // One module per decision scene, each with its own meter (m1, m2, m3), in the YAML's order.
  const modules = game.scenes;
  const scores = game.meters.filter((m) => !m.hidden);
  const answered = state.history.at(-1)?.scene;
  const scene = phase === "result" && answered ? getScene(game, answered) : currentScene(game, state);
  const index = scene ? modules.findIndex((m) => m.id === scene.id) : -1;
  const ending = phase === "open" ? evaluateEnding(game, state) : null;

  const pickFor = (sceneId: string) => state.history.find((h) => h.scene === sceneId);
  const lightFor = (i: number): Light => {
    const m = modules[i];
    if (!m || !pickFor(m.id)) return "off";
    return (state.meters[scores[i]?.id ?? ""] ?? 0) >= 1 ? "ok" : "amber";
  };
  const right = phase === "result" && index >= 0 && lightFor(index) === "ok";
  const alarm = phase === "result" && !right;
  const safe = modules.filter((_, i) => lightFor(i) === "ok").length;

  // The clock never moves while you read: in a result it still shows the time of that decision.
  const hours = (state.meters.clock ?? 72) - (phase === "result" ? (state.last?.deltas.clock ?? 0) : 0);
  const when = scene?.stage ?? null;

  const heading = useRef<HTMLHeadingElement>(null);
  const step = `${phase}-${state.history.length}`;
  // Move focus to the new heading when the turn changes, but not on load (React may run this twice).
  const shown = useRef(step);
  useEffect(() => {
    if (shown.current === step) return;
    shown.current = step;
    heading.current?.focus();
  }, [step]);

  const cut = (id: string) => setView({ state: choose(game, state, id), phase: "result" });
  const go = () => {
    if (phase === "lid") return setView({ state, phase: "module" });
    if (phase === "result" && state.ending) {
      onComplete();
      return setView({ state, phase: "open" });
    }
    if (phase === "result") return setView({ state, phase: "module" });
    setView({ state: newGame(game), phase: "lid" });
  };
  const goLabel =
    phase === "lid"
      ? game.startLabel
      : phase === "open"
        ? "Play again"
        : state.ending
          ? "Open the case"
          : `Start module ${index + 2}`;

  const choices = scene && scene.kind === "choice" ? scene.choices : [];
  const picked = phase === "result" ? state.history.at(-1)?.choice : undefined;

  return (
    <section className={s.game} aria-label={game.title}>
      <div className={s.layout}>
        <div className={s.stageWrap}>
          <div className={s.stage}>
            <img className={`pixelated ${s.desk}`} src={`${ART}/desk.png`} alt="" />
            <div
              key={step}
              className={phase === "open" ? s.caseOpen : s.caseClosed}
              data-buzz={alarm || undefined}
              role="img"
              aria-label={
                phase === "open"
                  ? `The incident case, open. ${safe} of ${modules.length} modules safe.`
                  : `The incident case. ${modules.map((m, i) => `Module ${i + 1}: ${LIGHT_WORD[lightFor(i)]}`).join(". ")}.`
              }
            >
              <img className="pixelated" src={`${ART}/${phase === "open" ? "case-open" : "case-closed"}.png`} alt="" />
            </div>
            {phase === "open" ? null : (
              <>
                <Clock hours={hours} />
                <img
                  key={`alarm-${step}`}
                  className={`pixelated ${s.alarm}`}
                  data-on={alarm || undefined}
                  src={`${ART}/light-${alarm ? "alarm" : "off"}.png`}
                  alt=""
                />
              </>
            )}
            {LIGHTS_X.map((x, i) => (
              <img
                key={x}
                className={`pixelated ${s.light}`}
                style={{ left: `calc(var(--s) * ${x}px)` }}
                src={`${ART}/light-${lightFor(i)}.png`}
                alt=""
              />
            ))}
          </div>
        </div>

        <div className={s.card}>
          <p className={s.meta}>
            <span className={s.counter}>
              {phase === "lid" ? game.title : phase === "open" ? "Result" : `Module ${index + 1} of ${modules.length}`}
            </span>
            {when && phase !== "lid" && phase !== "open" ? <span className={s.when}>{when}</span> : null}
          </p>
          <h3 className={s.heading} ref={heading} tabIndex={-1}>
            {phase === "lid" ? <Rich text={game.intro[0] ?? ""} /> : ending ? ending.title : scene?.title}
          </h3>

          {phase === "lid"
            ? game.intro.slice(1).map((t) => (
                <p key={t}>
                  <Rich text={t} />
                </p>
              ))
            : null}

          {scene && (phase === "module" || phase === "result") ? (
            <>
              {game.recap ? (
                <p className={s.recap}>
                  <span className={s.recapLabel}>Case file</span>
                  <Rich text={game.recap} />
                </p>
              ) : null}
              {scene.body.map((t) => (
                <p key={t} className={s.question}>
                  <Rich text={t} />
                </p>
              ))}
              <img className={`pixelated ${s.face}`} src={`${ART}/${scene.picture ?? "chat"}.png`} alt="" />
              <ul className={s.wires} aria-label="Wires">
                {choices.map((c, i) => {
                  const colour = WIRES[i % WIRES.length];
                  const isCut = picked === c.id;
                  const inner = (
                    <>
                      <img
                        className={`pixelated ${s.wire}`}
                        src={`${ART}/wire-${colour}${isCut ? "-cut" : ""}.png`}
                        alt=""
                      />
                      <span className={s.letter}>{String.fromCharCode(65 + i)}</span>
                      <span className={s.label}>{c.label}</span>
                    </>
                  );
                  return (
                    <li key={c.id}>
                      {phase === "module" ? (
                        <button type="button" className={s.choice} onClick={() => cut(c.id)}>
                          <span className="sr-only">Cut wire </span>
                          {inner}
                        </button>
                      ) : (
                        <div className={s.choice} data-cut={isCut || undefined} data-dim={!isCut || undefined}>
                          {inner}
                          {isCut ? <span className="sr-only"> (you cut this wire)</span> : null}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </>
          ) : null}

          {phase === "result" && state.last ? (
            <div className={s.feedback} data-right={right || undefined}>
              <p className={s.verdict}>
                <img className="pixelated" src={`${ART}/light-${right ? "ok" : "alarm"}.png`} alt="" />
                {right ? "Module safe. The light is green." : "Alarm. This module stays amber."}
              </p>
              {state.last.lines.map((l) => (
                <p key={l}>
                  <Rich text={l} />
                </p>
              ))}
            </div>
          ) : null}

          {ending ? (
            <>
              <p className={s.score}>
                {safe} of {modules.length} modules safe
              </p>
              <ol className={s.timeline} aria-label="What you did">
                {modules.map((m, i) => {
                  const h = pickFor(m.id);
                  const light = lightFor(i);
                  return (
                    <li key={m.id} data-light={light}>
                      <img className="pixelated" src={`${ART}/light-${light}.png`} alt="" />
                      <span className={s.tlWhen}>{m.stage ?? " "}</span>
                      <span className={s.tlWhat}>
                        <strong>{m.title}:</strong> {h?.label} <em>({LIGHT_WORD[light]})</em>
                      </span>
                    </li>
                  );
                })}
                <li data-light="deadline">
                  <span className={s.flag} aria-hidden="true" />
                  <span className={s.tlWhen}>{DEADLINE}</span>
                  <span className={s.tlWhat}>72-hour deadline</span>
                </li>
              </ol>
              {ending.text.map((t) => (
                <p key={t} className={s.reminder}>
                  <Rich text={t} />
                </p>
              ))}
            </>
          ) : null}

          {phase !== "module" ? (
            <button type="button" className={s.go} onClick={go}>
              {goLabel}
            </button>
          ) : null}
          <p className="sr-only" role="status">
            {phase === "result"
              ? right
                ? `Module ${index + 1} safe.`
                : `Alarm. Module ${index + 1} stays amber.`
              : ""}
          </p>
        </div>
      </div>
    </section>
  );
}
