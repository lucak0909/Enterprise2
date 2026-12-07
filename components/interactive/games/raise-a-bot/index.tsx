"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import {
  choose,
  currentScene,
  evaluateEnding,
  getScene,
  newGame,
  type GameState,
} from "@/lib/game/engine";
import type { DecisionGame } from "@/lib/game/schema";
import type { DeviceProps } from "../../InteractiveView";
import s from "./raise-a-bot.module.css";

/**
 * Raise a Bot: the support chatbot is a keyring pet. Each decision is a care moment; good care steadies
 * it, ignoring a problem makes it glitch for the rest of the game. The rules are all in lib/game/engine.
 */

const ART = "/pixel/games/raise-a-bot";
type Mood = "idle" | "worried" | "steady" | "shaky" | "glitch" | "paused";
type Phase = "hatch" | "scene" | "reply" | "end";

/** What each scene's `picture` asks for: the bot's signal on the screen. */
const SIGNALS: Record<
  string,
  { icon: string; bubble?: boolean; blink?: boolean }
> = {
  alert: { icon: "warn", bubble: true },
  calendar: { icon: "calendar" },
  flicker: { icon: "tick", blink: true },
};
const STATUS: Record<Mood, string> = {
  idle: "Booting up",
  worried: "Needs you",
  steady: "Steady",
  shaky: "Shaky",
  glitch: "Glitching",
  paused: "Paused",
};

/** **bold**, the only markup the text uses here. */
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

export default function RaiseABot({ game: raw, onComplete }: DeviceProps) {
  const game = raw as DecisionGame;
  const [view, setView] = useState<{
    state: GameState;
    phase: Phase;
    sel: number;
  }>(() => ({ state: newGame(game), phase: "hatch", sel: 0 }));
  const { state, phase, sel } = view;
  // While the feedback shows, the engine has already moved on: keep the decision you just answered.
  const answered = state.history.at(-1)?.scene;
  const scene =
    phase === "reply" && answered
      ? getScene(game, answered)
      : currentScene(game, state);
  const choices =
    phase === "scene" && scene?.kind === "choice" ? scene.choices : [];
  const ending = phase === "end" ? evaluateEnding(game, state) : null;
  const glitchy = state.flags.includes("glitch");

  // The bot's mood comes from where you are and how you've looked after it so far.
  let mood: Mood = "idle";
  if (phase === "scene") mood = glitchy ? "glitch" : "worried";
  if (phase === "reply")
    mood =
      state.last?.picture === "glitch"
        ? "glitch"
        : glitchy
          ? "shaky"
          : "steady";
  if (ending) mood = (ending.picture as Mood) ?? "steady";
  const signal = phase === "scene" ? SIGNALS[scene?.picture ?? ""] : undefined;

  const heading = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  const step = `${phase}-${state.history.length}`;
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    heading.current?.focus();
  }, [step]);

  const pick = (id: string) =>
    setView({ state: choose(game, state, id), phase: "reply", sel: 0 });
  const go = () => {
    if (phase === "hatch") return setView({ state, phase: "scene", sel: 0 });
    if (phase === "reply" && state.ending) {
      onComplete();
      return setView({ state, phase: "end", sel: 0 });
    }
    if (phase === "reply") return setView({ state, phase: "scene", sel: 0 });
    if (phase === "end")
      return setView({ state: newGame(game), phase: "hatch", sel: 0 });
  };
  const middle = () =>
    phase === "scene" && choices[sel] ? pick(choices[sel].id) : go();
  const move = (d: number) =>
    choices.length &&
    setView({ ...view, sel: (sel + d + choices.length) % choices.length });
  const goLabel =
    phase === "hatch"
      ? game.startLabel
      : phase === "end"
        ? "Play again"
        : state.ending
          ? "Go to launch day"
          : "Next decision";

  return (
    <section className={s.game} aria-label={game.title}>
      <div className={s.layout}>
        <div className={s.gadget}>
          <img
            className={`pixelated ${s.shell}`}
            src={`${ART}/shell.png`}
            width={288}
            height={360}
            alt=""
          />
          <div
            className={s.screen}
            role="img"
            aria-label={`The support bot. Status: ${STATUS[mood]}.`}
          >
            <span
              key={mood}
              className={s.bot}
              data-mood={mood}
              style={{ backgroundImage: `url(${ART}/${mood}.png)` }}
            />
            {signal ? (
              <span
                className={signal.bubble ? s.bubble : s.signal}
                data-blink={signal.blink || undefined}
              >
                <img
                  className="pixelated"
                  src={`${ART}/${signal.icon}.png`}
                  width={27}
                  height={27}
                  alt=""
                />
              </span>
            ) : null}
            <span className={s.status}>{STATUS[mood]}</span>
          </div>
          <div className={s.keys}>
            <button
              type="button"
              className={s.key}
              aria-label="Previous option"
              disabled={!choices.length}
              onClick={() => move(-1)}
            />
            <button
              type="button"
              className={s.key}
              aria-label={
                phase === "scene"
                  ? `Pick option ${choices[sel]?.label ?? ""}`
                  : goLabel
              }
              onClick={middle}
            />
            <button
              type="button"
              className={s.key}
              aria-label="Next option"
              disabled={!choices.length}
              onClick={() => move(1)}
            />
          </div>
        </div>

        <div className={s.card}>
          <p className={s.title}>{game.title}</p>
          <h3 className={s.heading} ref={heading} tabIndex={-1}>
            {phase === "hatch" ? (
              <Rich text={game.intro[0] ?? ""} />
            ) : ending ? (
              ending.title
            ) : (
              scene?.title
            )}
          </h3>

          {phase === "hatch"
            ? game.intro.slice(1).map((t) => (
                <p key={t}>
                  <Rich text={t} />
                </p>
              ))
            : null}

          {choices.length ? (
            <ul className={s.choices}>
              {choices.map((c, i) => (
                <li key={c.id}>
                  <button
                    type="button"
                    className={s.choice}
                    data-sel={i === sel || undefined}
                    onClick={() => pick(c.id)}
                  >
                    <span className={s.letter}>{String.fromCharCode(65 + i)}</span> {c.label}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}

          {phase === "reply" && state.last ? (
            <div className={s.feedback}>
              <p className={s.chose}>You chose: {state.last.title}</p>
              {state.last.lines.map((l) => (
                <p key={l}>
                  <Rich text={l} />
                </p>
              ))}
            </div>
          ) : null}

          {ending
            ? ([] as string[]).concat(ending.text).map((t) => (
                <p key={t} className={s.reminder}>
                  <Rich text={t} />
                </p>
              ))
            : null}

          <ul className={s.meters} aria-label="Care meters">
            {game.meters.map((m) => (
              <li
                key={m.id}
                data-full={
                  (state.meters[m.id] ?? 0) >= (m.max ?? 1) || undefined
                }
              >
                <span className={s.pip} aria-hidden="true" /> {m.label}:{" "}
                {(state.meters[m.id] ?? 0) >= (m.max ?? 1) ? "done" : "not yet"}
              </li>
            ))}
          </ul>

          {phase !== "scene" ? (
            <button type="button" className={s.go} onClick={go}>
              {goLabel}
            </button>
          ) : null}
          <p className="sr-only" role="status">
            {phase === "reply"
              ? `The bot is ${STATUS[mood].toLowerCase()}.`
              : ""}
          </p>
        </div>
      </div>
    </section>
  );
}
