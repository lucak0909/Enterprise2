"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { choose, currentScene, newGame, type GameState } from "@/lib/game/engine";
import type { Choice, DecisionGame as Game } from "@/lib/game/schema";
import type { DeviceProps } from "../../InteractiveView";
import { filedRight, receiptFor, roundsOf, truthOf, type Receipt, type Round, type Spike } from "./logic";
import s from "./cafe-rush.module.css";

const ART = "/pixel/games/cafe-rush";
const SPIKES: Array<{ id: Spike; label: string }> = [
  { id: "evidence", label: "Evidence" },
  { id: "nice", label: "Just being nice" },
];
const spikeName = (id: Spike) => SPIKES.find((x) => x.id === id)!.label;

type Mood = "busy" | "nice" | "real" | "deal";

interface View {
  state: GameState;
  /** The round just asked: its answer waits to be filed, then shows what it was. */
  asked: { round: Round; choice: Choice } | null;
  receipts: Receipt[];
}

const unquote = (t: string) => t.replace(/^[“"]|[”"]$/g, "");

/**
 * Café Rush: a customer interview across the counter of Gráinne's café. Each round you ask one
 * question, her answer prints from the till, and you file it on a spike (evidence, or just being
 * nice) before you're told which it was. The story engine keeps the meters and endings; the spikes
 * are this game's own count. The queue loses a customer each round, so it shows how far you are.
 */
export default function CafeRush({ game: g, onComplete }: DeviceProps) {
  const game = g as Game;
  const [view, setView] = useState<View | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const root = useRef<HTMLElement>(null);

  const rounds = roundsOf(game);
  const state = view?.state ?? null;
  const asked = view?.asked ?? null;
  const receipts = view?.receipts ?? [];
  const filed = asked ? receipts.find((r) => r.round === asked.round.id) : undefined;
  const scene = state ? currentScene(game, state) : null;
  const ending = state?.ending && !asked ? game.endings.find((e) => e.id === state.ending) : undefined;
  const beat = !state ? "intro" : asked ? `${asked.round.id}:${filed ? "found" : "file"}` : ending ? "end" : (scene?.id ?? "");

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

  const start = () => setView({ state: newGame(game), asked: null, receipts: [] });
  const ask = (choice: Choice) => {
    if (!state || scene?.kind !== "choice") return;
    setView({ state: choose(game, state, choice.id), asked: { round: scene, choice }, receipts });
  };
  const file = (spike: Spike) => {
    if (!state || !asked) return;
    setView({ state, asked, receipts: [...receipts, receiptFor(game, asked.round, asked.choice, spike)] });
  };
  const next = () => state && setView({ state, asked: null, receipts });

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
  } else if (asked && !filed) {
    panel = (
      <>
        <p className={s.stage}>{asked.round.stage}</p>
        <h4 ref={heading} tabIndex={-1} className={s.heading}>
          File her answer
        </h4>
        <ReceiptSlip asked={asked.choice.label} said={asked.choice.say ?? ""} />
        <p className={s.small}>Which spike does it go on?</p>
        <div className={s.spikes}>
          {SPIKES.map((x) => (
            <button key={x.id} type="button" className={s.spikeBtn} data-spike={x.id} onClick={() => file(x.id)}>
              <img className="pixelated" src={`${ART}/spike-${x.id}.png`} alt="" width={24} height={48} />
              {x.label}
            </button>
          ))}
        </div>
      </>
    );
  } else if (asked && filed) {
    const right = filed.filed === filed.truth;
    panel = (
      <>
        <p className={s.stage}>{asked.round.stage}</p>
        <h4 ref={heading} tabIndex={-1} className={s.heading}>
          {right ? "Right spike" : "Wrong spike"}
        </h4>
        <p className={s.verdict} data-right={right}>
          <span className={s.mark} aria-hidden="true" />
          It goes on {spikeName(filed.truth)}
        </p>
        {state.last?.lines.map((l) => (
          <p key={l}>{l}</p>
        ))}
        <button type="button" className={s.go} onClick={next}>
          {state.ending ? "See how it went" : "Next question"}
        </button>
      </>
    );
  } else if (ending) {
    const evidence = game.meters.map((m) => ({ ...m, value: state.meters[m.id] ?? 0 }));
    panel = (
      <>
        <p className={s.stage}>Closing time</p>
        <h4 ref={heading} tabIndex={-1} className={s.heading}>
          {ending.title}
        </h4>
        {ending.text.map((t) => (
          <p key={t}>{t}</p>
        ))}
        <dl className={s.score}>
          <div>
            <dt>Receipts filed correctly</dt>
            <dd>
              {filedRight(receipts)} of {receipts.length}
            </dd>
          </div>
          {evidence.map((m) => (
            <div key={m.id}>
              <dt>{m.label}</dt>
              <dd>{m.value}</dd>
            </div>
          ))}
        </dl>
        <div className={s.board}>
          {SPIKES.map((x) => {
            const on = receipts.filter((r) => r.truth === x.id);
            return (
              <section key={x.id} className={s.pile} data-spike={x.id} aria-label={`${x.label}: ${on.length}`}>
                <h5 className={s.pileTitle}>
                  <img className="pixelated" src={`${ART}/spike-${x.id}.png`} alt="" width={12} height={24} />
                  {x.label} <span>({on.length})</span>
                </h5>
                {on.length === 0 && <p className={s.small}>Nothing on this spike.</p>}
                <ul role="list">
                  {on.map((r) => (
                    <li key={r.round}>
                      <ReceiptSlip asked={r.asked} said={r.said} stage={rounds.find((x) => x.id === r.round)?.stage} />
                      {r.filed !== r.truth && <p className={s.misfiled}>You filed this on {spikeName(r.filed)}</p>}
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
        {game.closing && <p className={s.closing}>{game.closing}</p>}
        <button type="button" className={s.go} onClick={start}>
          Play again
        </button>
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
              <button type="button" className={s.choice} onClick={() => ask(c)}>
                {c.label}
              </button>
            </li>
          ))}
        </ul>
      </>
    );
  }

  // ---------- the stage ----------
  let mood: Mood = "busy";
  if (asked) mood = truthOf(game, asked.choice) === "evidence" ? (asked.round === rounds.at(-1) ? "deal" : "real") : "nice";
  else if (ending) mood = ending.id === game.endings[0]?.id ? "deal" : ending.id === game.endings.at(-1)?.id ? "busy" : "nice";
  const queue = Math.max(0, rounds.length - receipts.length);
  const stack = (id: Spike) => receipts.filter((r) => r.filed === id).length;
  const said = asked?.choice.say;

  return (
    <section ref={root} className={s.game} aria-label={game.title}>
      <h3 className="sr-only">{game.title}</h3>
      <div className={s.inner}>
        <div className={s.screen} aria-hidden="true">
          <img className={`pixelated ${s.layer}`} src={`${ART}/room.png`} alt="" />
          <img className={`pixelated ${s.grainne}`} src={`${ART}/grainne-${mood}.png`} alt="" />
          <img className={`pixelated ${s.layer}`} src={`${ART}/counter.png`} alt="" />
          {asked && !filed && <img key={asked.round.id} className={`pixelated ${s.printing}`} src={`${ART}/receipt.png`} alt="" />}
          {SPIKES.map((x, i) => (
            <div key={x.id} className={s.spikeArt} style={{ "--x": 58 + i * 18 } as CSSProperties}>
              <img className="pixelated" src={`${ART}/spike-${x.id}.png`} alt="" />
              {Array.from({ length: stack(x.id) }, (_, j) => (
                <img key={j} className={`pixelated ${s.onSpike}`} src={`${ART}/receipt.png`} alt="" style={{ "--n": j } as CSSProperties} />
              ))}
            </div>
          ))}
          {Array.from({ length: queue }, (_, i) => queue - 1 - i).map((i) => (
            <img key={i} className={`pixelated ${s.customer}`} src={`${ART}/customer-${i + 1}.png`} alt="" style={{ "--i": i } as CSSProperties} />
          ))}
          {said && (
            <p key={said} className={s.bubble}>
              {unquote(said)}
            </p>
          )}
        </div>
        <div className={s.panel}>{panel}</div>
      </div>
    </section>
  );
}

/** Her answer as a till receipt: what you asked, and what she said. */
function ReceiptSlip({ asked, said, stage }: { asked: string; said: string; stage?: string }) {
  return (
    <div className={s.receipt}>
      {stage && <p className={s.receiptHead}>{stage}</p>}
      <p>
        <span className={s.who}>You:</span> {unquote(asked)}
      </p>
      <p>
        <span className={s.who}>Gráinne:</span> {unquote(said)}
      </p>
    </div>
  );
}
