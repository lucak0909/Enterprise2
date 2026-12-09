"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { preload } from "react-dom";
import { choose, currentScene, evaluateEnding, getScene, newGame, type GameState } from "@/lib/game/engine";
import type { Choice, DecisionGame, Scene } from "@/lib/game/schema";
import type { DeviceProps } from "../../InteractiveView";
import s from "./on-the-record.module.css";

/**
 * On the Record: a tech magazine interview in a Dublin café. The reporter asks four questions; each
 * answer goes into the reporter's notebook, and a line that gives the method away is stamped "on the
 * record". The café shows how it went (the choice's `picture`: cafe-safe or cafe-leak). At the end the
 * article is printed, with the calibration chart in it if the crop was approved. All the rules are in
 * lib/game/engine; the answer letters (A, B, C) follow the author's order.
 */

const ART = "/pixel/games/on-the-record";
type Phase = "intro" | "ask" | "answered" | "print";
const LETTERS = "ABCDEFGH";
/** Every picture the game can switch to, fetched up front so a swap never shows an empty frame. */
const PICTURES = ["cafe-ask", "cafe-safe", "cafe-leak", "mag-top", "mag-body", "mag-body-leak"];
const LINK = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/;

/** Text with [links](https://...) in it, as the author wrote the feedback. */
function linked(text: string): ReactNode {
  const parts = text.split(LINK);
  return parts.map((p, i) =>
    i % 3 === 1 ? (
      <a key={i} href={parts[i + 1]} target="_blank" rel="noreferrer">
        {p}
      </a>
    ) : i % 3 === 2 ? null : (
      <Fragment key={i}>{p}</Fragment>
    ),
  );
}

const isLeak = (c: Choice | undefined) => c?.picture === "cafe-leak";
const choiceOf = (scene: Scene, id: string) => (scene.kind === "choice" ? scene.choices.find((c) => c.id === id) : undefined);

export default function OnTheRecord({ game: raw, onComplete }: DeviceProps) {
  const game = raw as DecisionGame;
  for (const p of PICTURES) preload(`${ART}/${p}.png`, { as: "image" });
  const [view, setView] = useState<{ state: GameState; phase: Phase }>(() => ({ state: newGame(game), phase: "intro" }));
  const { state, phase } = view;

  const meter = game.meters[0];
  const good = meter ? (state.meters[meter.id] ?? meter.start) : 0;
  const total = game.scenes.length;
  const last = state.history.at(-1);
  const scene = phase === "answered" && last ? getScene(game, last.scene) : phase === "ask" ? currentScene(game, state) : null;
  const picked = phase === "answered" && last && scene ? choiceOf(scene, last.choice) : undefined;
  const ending = phase === "print" ? evaluateEnding(game, state) : null;

  // Everything said so far, as the reporter wrote it down.
  const notes = state.history.map((h) => {
    const sc = getScene(game, h.scene);
    const c = choiceOf(sc, h.choice);
    return { scene: sc, choice: c, leak: isLeak(c) };
  });
  const chartPrinted = state.flags.includes("chart-out");

  const heading = useRef<HTMLHeadingElement>(null);
  const step = `${phase}-${state.history.length}`;
  // Move focus to the new heading when the turn changes, but not on load (React may run this twice).
  const shown = useRef(step);
  useEffect(() => {
    if (shown.current === step) return;
    shown.current = step;
    heading.current?.focus();
  }, [step]);

  const answer = (id: string) => setView({ state: choose(game, state, id), phase: "answered" });
  const go = () => {
    if (phase === "intro") return setView({ state, phase: "ask" });
    if (phase === "answered" && state.ending) {
      onComplete();
      return setView({ state, phase: "print" });
    }
    if (phase === "answered") return setView({ state, phase: "ask" });
    setView({ state: newGame(game), phase: "intro" });
  };
  const goLabel =
    phase === "intro" ? game.startLabel : phase === "print" ? "Play again" : state.ending ? "Go to print" : "Next question";

  const picture = phase === "answered" && picked?.picture ? picked.picture : "cafe-ask";
  const pictureAlt =
    picture === "cafe-leak"
      ? "The café. You lean in, sweating, and point at the notes. The reporter grins and writes fast, in red."
      : picture === "cafe-safe"
        ? "The café. You smile. The reporter writes a neat line in the notebook."
        : "A café in Dublin on a wet evening, rain on the window. You sit across a small table from the reporter, a recorder between you, its red light on.";

  const status = phase === "answered" && picked ? `${isLeak(picked) ? "On the record." : "Noted."} ${meter?.label ?? ""}: ${good} of ${total}.` : "";

  return (
    <section className={s.game} aria-label={game.title}>
      <div className={s.layout}>
        {phase === "print" ? null : (
          <div className={s.stageWrap}>
            <div className={s.stage} role="img" aria-label={pictureAlt}>
              <img className={`pixelated ${s.full}`} src={`${ART}/${picture}.png`} alt="" />
            </div>
          </div>
        )}

        <div className={s.card}>
          {phase === "print" && ending ? (
            <>
              <p className={s.counter}>In print</p>
              <div className={s.paper}>
                <img className={`pixelated ${s.masthead}`} src={`${ART}/mag-top.png`} alt="" />
                <h3 className={s.headline} ref={heading} tabIndex={-1}>
                  {ending.title}
                </h3>
                {ending.text.map((t) => (
                  <p key={t} className={s.standfirst}>
                    {linked(t)}
                  </p>
                ))}
                <img
                  className={`pixelated ${s.columns}`}
                  src={`${ART}/${chartPrinted ? "mag-body-leak" : "mag-body"}.png`}
                  alt={
                    chartPrinted
                      ? "The article's picture is the calibration chart, its two labelled markers printed in red."
                      : "The article's picture is the approved demo screenshot: a report of which packs need testing."
                  }
                />
              </div>
              {meter ? (
                <p className={s.score}>
                  {meter.label}: <strong>{good} of {total}</strong>
                </p>
              ) : null}
              <h4 className={s.listHead}>The reporter’s notebook</h4>
              <ol className={s.notebook}>
                {notes.map((n) => (
                  <li key={n.scene.id} data-leak={n.leak || undefined}>
                    <p className={s.noteStage}>{n.scene.stage}</p>
                    <p className={s.noteQuestion}>{n.scene.title}</p>
                    <p className={s.noteLine}>
                      {n.leak ? <span className={s.stamp}>On the record</span> : null}
                      {n.choice?.say}
                    </p>
                    <p className={s.why}>{n.choice?.feedback ? linked(n.choice.feedback) : null}</p>
                  </li>
                ))}
              </ol>
              {game.closing ? <p className={s.closing}>{game.closing}</p> : null}
            </>
          ) : (
            <>
              <p className={s.counter}>{phase === "intro" ? game.title : scene?.stage}</p>
              <h3 className={s.heading} ref={heading} tabIndex={-1}>
                {phase === "intro" ? game.intro[0] : scene?.title}
              </h3>
              {phase === "intro"
                ? game.intro.slice(1).map((t) => (
                    <p key={t} className={s.body}>
                      {t}
                    </p>
                  ))
                : scene?.body.map((t) => (
                    <p key={t} className={s.body}>
                      {t}
                    </p>
                  ))}

              {scene && scene.kind === "choice" ? (
                <ol className={s.answers} aria-label="Your answer">
                  {scene.choices.map((c, i) => {
                    const isPicked = picked?.id === c.id;
                    const letter = LETTERS[i];
                    return (
                      <li key={c.id}>
                        {phase === "ask" ? (
                          <button type="button" className={s.choice} onClick={() => answer(c.id)}>
                            <span className={s.letter} aria-hidden="true">
                              {letter}
                            </span>
                            <span className={s.label}>
                              <span className="sr-only">{letter}. </span>
                              {c.label}
                            </span>
                          </button>
                        ) : (
                          <div className={s.choice} data-picked={isPicked || undefined} data-dim={!isPicked || undefined}>
                            <span className={s.letter} aria-hidden="true">
                              {letter}
                            </span>
                            <span className={s.label}>
                              <span className="sr-only">{letter}. </span>
                              {c.label}
                              {isPicked ? <span className="sr-only"> (your answer)</span> : null}
                            </span>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ol>
              ) : null}

              {phase === "answered" && picked ? (
                <div className={s.feedback} data-leak={isLeak(picked) || undefined} data-good={(state.last?.deltas[meter?.id ?? ""] ?? 0) > 0 || undefined}>
                  <p className={s.verdict}>{linked(picked.feedback ?? "")}</p>
                </div>
              ) : null}

              {phase !== "intro" ? (
                <div className={s.pad}>
                  <p className={s.padHead}>The reporter’s notebook</p>
                  {notes.length === 0 ? (
                    <p className={s.padEmpty}>Nothing written yet.</p>
                  ) : (
                    <ol className={s.padLines}>
                      {notes.map((n) => (
                        <li key={n.scene.id} data-leak={n.leak || undefined}>
                          {n.leak ? <span className={s.stamp}>On the record</span> : null}
                          {n.choice?.say}
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
              ) : null}
            </>
          )}

          {phase !== "ask" ? (
            <button type="button" className={s.go} onClick={go}>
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
