"use client";

import { useEffect, useRef, useState } from "react";
import { availableChoices, choose, currentScene, newGame, type GameState } from "@/lib/game/engine";
import type { DecisionGame } from "@/lib/game/schema";
import s from "./inspectors-booth.module.css";

type Props = { game: DecisionGame; onComplete: () => void };

type Inspection = { label: string; fact: string };
type Reply = {
  title: string;
  selected: string;
  correctLabel: string;
  reason: string;
  correct: boolean;
  scored: boolean;
  stamp: string;
};

const INSPECTIONS: Record<string, Inspection[]> = {
  "case-procurement": [
    { label: "Who", fact: "procurement officer" },
    { label: "Who", fact: "their cousin" },
    { label: "What", fact: "\"local consultant\"" },
  ],
  "case-chocolate": [
    { label: "Who", fact: "A supplier" },
    { label: "How much", fact: "€40" },
    { label: "When", fact: "at Christmas" },
  ],
  "look-tender": [
    { label: "What changed", fact: "same box" },
    { label: "When", fact: "mid-tender" },
  ],
  "look-hamper": [
    { label: "Who", fact: "same supplier" },
    { label: "How much", fact: "€400 hamper" },
  ],
  "case-board-adviser": [
    { label: "Who", fact: "board adviser" },
    { label: "What", fact: "invests" },
    { label: "When", fact: "your round" },
  ],
  "case-users": [
    { label: "Who", fact: "Your CEO" },
    { label: "What", fact: "\"10,000 users\"" },
    { label: "How much", fact: "900 are active" },
  ],
  "case-rent": [
    { label: "Who", fact: "co-founder" },
    { label: "Who", fact: "their parents" },
    { label: "How much", fact: "at market rate" },
  ],
  "case-bank": [
    { label: "Who", fact: "Your CEO" },
    { label: "What", fact: "only person" },
    { label: "What", fact: "company bank account" },
  ],
  "case-speed-up": [
    { label: "Who", fact: "A founder" },
    { label: "How much", fact: "\"speed-up fee\"" },
    { label: "What", fact: "get a permit faster" },
  ],
};

function markedText(text: string, fact: string | null) {
  const index = fact ? text.indexOf(fact) : -1;
  if (index < 0 || !fact) return text;
  return <>{text.slice(0, index)}<u className={s.inspected}>{fact}</u>{text.slice(index + fact.length)}</>;
}

function isScored(sceneId: string) {
  return sceneId.startsWith("case-");
}

function StampArt({ stamp }: { stamp: string }) {
  const slug = stamp.toLowerCase().replaceAll(" ", "-");
  return <img className={s.stampArt} src={`/pixel/games/inspectors-booth/stamp-${slug}.png`} alt="" />;
}

export default function InspectorsBooth({ game, onComplete }: Props) {
  const [state, setState] = useState<GameState | null>(null);
  const [reply, setReply] = useState<Reply | null>(null);
  const [inspection, setInspection] = useState<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const moveFocus = useRef(false);

  useEffect(() => {
    if (moveFocus.current) {
      heading.current?.focus();
      moveFocus.current = false;
    }
  }, [reply, state?.scene]);

  const start = () => {
    moveFocus.current = true;
    setInspection(null);
    setReply(null);
    setState(newGame(game));
  };

  const scene = state ? currentScene(game, state) : null;
  const score = state?.meters.health ?? 0;
  const answered = state?.history.filter((entry) => entry.scene.startsWith("case-")).length ?? 0;

  const answer = (choiceId: string) => {
    if (!state || !scene || scene.kind !== "choice") return;
    const choice = availableChoices(game, state).find((item) => item.id === choiceId);
    if (!choice) return;
    const next = choose(game, state, choice.id);
    const scored = isScored(scene.id);
    const correctChoice = scene.choices.find((item) => item.effects.health === 1) ?? scene.choices.find((item) => item.id === "red-flag");
    moveFocus.current = true;
    setInspection(null);
    setReply({
      title: scene.title,
      selected: choice.label,
      correctLabel: correctChoice?.label ?? "Red flag",
      reason: choice.feedback ?? "",
      correct: choice.id === correctChoice?.id,
      scored,
      stamp: correctChoice?.label ?? "Red flag",
    });
    setState(next);
  };

  const continueAfterReply = () => {
    moveFocus.current = true;
    setReply(null);
  };

  const reset = () => {
    moveFocus.current = true;
    setInspection(null);
    setReply(null);
    setState(newGame(game));
  };

  if (!state) {
    return (
      <section className={s.booth} aria-label={game.title}>
        <div className={s.topline}><span>San Francisco · Founder governance</span><span>Compliance desk</span></div>
        <h2 className={s.title}>{game.title}</h2>
        <img className={s.sceneArt} src="/pixel/games/inspectors-booth/case-procurement.png" alt="A visitor steps up to the office window with paperwork." />
        <div className={s.intro}>
          {game.intro.map((line, i) => <p key={i}>{line.replaceAll("**", "")}</p>)}
        </div>
        <button className={s.primary} type="button" onClick={start}>{game.startLabel}</button>
      </section>
    );
  }

  if (reply) {
    return (
      <section className={s.booth} aria-label={game.title}>
        <div className={s.topline}><span>{reply.scored ? `Case ${answered} of 7` : "Second look · not scored"}</span><span>Governance health {score} of 7</span></div>
        <div className={s.healthTrack} aria-hidden="true">{Array.from({ length: 7 }, (_, i) => <span className={i < score ? s.healthFilled : ""} key={i} />)}</div>
        <h2 className={s.heading} ref={heading} tabIndex={-1}>The decision</h2>
        <p className={s.caseTitle}>{reply.title}</p>
        <div className={s.verdict} role="status" aria-live="polite">
          <StampArt stamp={reply.stamp} />
          <p className={reply.correct ? s.correct : s.review}>{reply.scored ? (reply.correct ? "Correct" : "Review") : (reply.correct ? "Red flag" : "Review")}</p>
          {!reply.correct && <p>The suggested stamp: <strong>{reply.correctLabel}</strong></p>}
          <p>{reply.reason}</p>
        </div>
        <button className={s.primary} type="button" onClick={continueAfterReply}>Continue</button>
      </section>
    );
  }

  if (!scene) {
    const ending = game.endings.find((item) => item.id === state.ending) ?? game.endings[0];
    if (!ending) throw new Error("Inspector's Booth needs an ending.");
    return (
      <section className={s.booth} aria-label={game.title}>
        <div className={s.topline}><span>Result</span><span>Seven cases reviewed</span></div>
        <h2 className={s.heading} ref={heading} tabIndex={-1}>{ending.title}</h2>
        <div className={s.resultScore}>
          <div className={s.scoreNumber}>{score}<span> / 7</span></div>
          <div className={s.scoreMeter}>
            <label htmlFor="governance-health">Governance health</label>
            <progress className={s.semanticProgress} id="governance-health" max={7} value={score}>{score} of 7</progress>
            <p>{score} of 7 classifications matched the suggested answers.</p>
          </div>
        </div>
        <div className={s.healthTrack} aria-hidden="true">{Array.from({ length: 7 }, (_, i) => <span className={i < score ? s.healthFilled : ""} key={i} />)}</div>
        <blockquote className={s.ftxLine}>{ending.text}</blockquote>
        <div className={s.resultActions}>
          <button className={s.primary} type="button" onClick={onComplete}>Finish</button>
          <button className={s.secondary} type="button" onClick={reset}>Play again</button>
        </div>
      </section>
    );
  }

  const facts = INSPECTIONS[scene.id] ?? [];
  const picture = scene.picture ?? "case-procurement";

  return (
    <section className={s.booth} aria-label={game.title}>
      <div className={s.topline}><span>{scene.stage ?? `Case ${answered + 1} of 7`}</span><span>Governance health {score} of 7</span></div>
      <div className={s.healthTrack} aria-hidden="true">{Array.from({ length: 7 }, (_, i) => <span className={i < score ? s.healthFilled : ""} key={i} />)}</div>
      <img className={s.sceneArt} src={`/pixel/games/inspectors-booth/${picture}.png`} alt="" />
      <div className={s.caseFile}>
        <h2 className={s.heading} ref={heading} tabIndex={-1}>{scene.title}</h2>
        {scene.body.map((line, i) => <p className={s.situation} key={i}>{markedText(line, inspection)}</p>)}
        {facts.length > 0 && <div className={s.inspectBlock}>
          <p className={s.inspectLabel}>Inspect a detail (optional)</p>
          <div className={s.inspectChoices}>
            {facts.map(({ label, fact }, i) => <button className={inspection === fact ? s.inspectSelected : s.inspectButton} type="button" key={`${fact}-${i}`} aria-pressed={inspection === fact} onClick={() => setInspection(inspection === fact ? null : fact)}>{label}</button>)}
          </div>
        </div>}
      </div>
      <div className={s.stampChoices} aria-label="Choose a stamp">
        {scene.kind === "choice" && availableChoices(game, state).map((choice) => (
          <button className={s.stampChoice} type="button" key={choice.id} onClick={() => answer(choice.id)}>
            <StampArt stamp={choice.label} />
            <span>{choice.label}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
