"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import {
  availableChoices,
  choose,
  currentScene,
  newGame,
  pickCards,
  scorecard,
  skip,
  submitNumber,
  type GameState,
} from "@/lib/game/engine";
import type { Card, DecisionGame as Game, Meter } from "@/lib/game/schema";
import PEOPLE from "@/lib/game/slotbook-people.json";
import s from "./handheld.module.css";

/** What just happened, shown for one beat between a choice and the next scene. */
interface Reply {
  picture?: string;
  stage?: string;
  /** Who says the reply, when the choice has one. */
  by?: string;
  newCards: Card[];
}

interface View {
  state: GameState;
  reply: Reply | null;
}

const CAST: Array<[RegExp, string]> = [
  [/aoife/i, "aoife"],
  [/cto/i, "cto"],
  [/ceo/i, "ceo"],
  [/^you$/i, "you"],
];

/** How far across the picture the speaker stands (%), or undefined when they aren't in it. */
function speakerAt(picture: string | undefined, who: string | undefined): number | undefined {
  const key = CAST.find(([re]) => re.test(who ?? ""))?.[1];
  const people = (PEOPLE as Record<string, Record<string, number>>)[picture ?? ""];
  return key ? people?.[key] : undefined;
}

const unquote = (t: string) => t.replace(/^[“"]|[”"]$/g, "");
const money = (n: number) => n.toLocaleString("en-IE");

function Sym({ name, size = 24 }: { name: string; size?: number }) {
  return <img className="pixelated" src={`/pixel/symbols/${name}.svg`} width={size} height={size} alt="" />;
}

function Meters({ meters, state }: { meters: Meter[]; state: GameState }) {
  const deltas = state.last?.deltas ?? {};
  return (
    <ul className={s.meters} role="list" aria-label="Your meters">
      {meters.map((m) => {
        const value = state.meters[m.id] ?? 0;
        const range = m.min !== undefined && m.max !== undefined ? m.max - m.min : 0;
        const d = deltas[m.id] ?? 0;
        return (
          <li key={m.id} className={s.meter}>
            <span className={s.meterLabel}>
              {m.symbol && <Sym name={m.symbol} size={16} />} {m.label}
            </span>{" "}
            <strong className={s.meterValue}>
              {m.prefix}
              {money(value)}
            </strong>
            {range > 0 ? (
              <span className={s.bar} aria-hidden="true">
                <span style={{ width: `${((value - (m.min ?? 0)) / range) * 100}%` }} />
              </span>
            ) : (
              // The meter's label says it's monthly; this keeps the row the same height as the bars
              <span className={s.noBar} aria-hidden="true" />
            )}
            {d !== 0 && (
              // Keyed by turn, so the chip pops again each time
              <span key={state.history.length} className={`${s.delta} ${d > 0 ? s.up : s.down}`}>
                {d > 0 ? "+" : "−"}
                {m.prefix}
                {money(Math.abs(d))}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** The picture screen: who is talking, what they say, and where they are. */
function PictureScreen({ game, picture, who, text, stage }: { game: Game; picture?: string; who?: string; text: string[]; stage: string }) {
  const at = speakerAt(picture, who);
  return (
    <div className={s.picture}>
      <p className={s.stage}>{stage}</p>
      <div className={s.bubbleWrap} aria-live="polite">
        <div
          key={text.join()}
          className={`${s.bubble}${at === undefined ? ` ${s.noTail}` : ""}`}
          style={{ "--at": `${at ?? 50}%` } as CSSProperties}
        >
          {who && <p className={s.who}>{who}</p>}
          {text.map((t) => (
            <p key={t}>{t}</p>
          ))}
        </div>
      </div>
      <div className={s.room} aria-hidden="true" />
      {picture && (
        <div
          key={picture}
          className={s.art}
          style={{ backgroundImage: `url(/pixel/${game.id}/${picture}.png)` }}
          aria-hidden="true"
        />
      )}
    </div>
  );
}

/**
 * A decision game on a two-screen handheld: the story happens in pixels on one screen, with what
 * people say in a speech bubble, and you choose on the other. Each turn has two beats: choose,
 * then see what happened. The device's buttons work (pad to move, A to pick, B for the notebook),
 * but they only repeat what the screen's own buttons do, so they are hidden from screen readers
 * and the keyboard, which has Tab, the arrow keys and Enter.
 */
export default function HandheldGame({ game, onComplete }: { game: Game; onComplete?: (endingId: string) => void }) {
  const [view, setView] = useState<View | null>(null);
  const [notes, setNotes] = useState(false);
  const [ticked, setTicked] = useState<string[]>([]);
  const [amount, setAmount] = useState("");
  const device = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  const state = view?.state ?? null;
  const reply = view?.reply ?? null;
  const scene = state ? currentScene(game, state) : null;
  const ended = state?.ending && !reply ? game.endings.find((e) => e.id === state.ending) : undefined;
  const meters = game.meters.filter((m) => !m.hidden);
  const turn = state ? `${state.history.length}:${state.scene}:${reply ? "reply" : "play"}` : "";

  // Each beat: focus its heading, and bring the device back into view if it has scrolled away.
  useEffect(() => {
    if (!turn) return;
    heading.current?.focus({ preventScroll: true });
    menu.current?.scrollTo({ top: 0 });
    const top = device.current?.getBoundingClientRect().top ?? 0;
    if (top < 60 || top > window.innerHeight * 0.5) device.current?.scrollIntoView({ block: "start" });
  }, [turn, notes]);

  const endingId = ended?.id;
  useEffect(() => {
    if (endingId) onComplete?.(endingId);
  }, [endingId]);

  const start = () => {
    setView({ state: newGame(game), reply: null });
    setNotes(false);
  };

  /** Make a choice: the engine moves on at once, and the reply shows what happened first. */
  const act = (fn: (g: GameState) => GameState) => {
    if (!state || !scene) return;
    const next = fn(state);
    const newCards = next.cards.filter((c) => !state.cards.some((old) => old.id === c.id));
    const { say, lines = [], picture = scene.picture } = next.last ?? {};
    const happened = say || lines.length > 0 || newCards.length > 0 || next.ending;
    setView({ state: next, reply: happened ? { picture, stage: scene.stage, by: scene.replyBy, newCards } : null });
    setTicked([]);
    setAmount("");
  };

  // ---------- the device's buttons ----------
  const picks = () => Array.from(menu.current?.querySelectorAll<HTMLElement>("button:not(:disabled), input, summary") ?? []);
  const move = (by: number) => {
    const all = picks();
    const i = all.indexOf(document.activeElement as HTMLElement);
    all[i === -1 ? (by > 0 ? 0 : all.length - 1) : (i + by + all.length) % all.length]?.focus();
  };
  const press = () => {
    const all = picks();
    const here = all.find((el) => el === document.activeElement);
    if (here) here.click();
    else if (all.length === 1) all[0]?.click();
    else all[0]?.focus();
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if ((e.key !== "ArrowDown" && e.key !== "ArrowUp") || (e.target as HTMLInputElement).type === "number") return;
    e.preventDefault();
    move(e.key === "ArrowDown" ? 1 : -1);
  };
  // A press on the casing mustn't take focus away from the choice it acts on.
  const hardware = (onClick: () => void) => ({
    type: "button" as const,
    tabIndex: -1,
    onPointerDown: (e: PointerEvent) => e.preventDefault(),
    onMouseDown: (e: { preventDefault(): void }) => e.preventDefault(),
    onClick,
  });

  const pad = (
    <div className={s.pad}>
      <button {...hardware(() => move(-1))} className={s.padUp} />
      <button {...hardware(() => move(1))} className={s.padDown} />
    </div>
  );

  // ---------- the picture screen ----------
  let shown: { picture?: string; who?: string; text: string[]; stage: string };
  if (!state) shown = { picture: game.picture, text: [game.intro[0] ?? ""], stage: game.title };
  else if (reply) {
    const said = state.last?.say;
    shown = {
      picture: reply.picture,
      who: said ? reply.by : "You",
      text: [unquote(said ?? state.last?.title ?? "")],
      stage: reply.stage ?? "",
    };
  } else if (ended) shown = { picture: ended.picture, text: [ended.text[0] ?? ""], stage: "The end" };
  else
    shown = {
      picture: scene?.picture,
      who: scene?.quote?.who ?? scene?.speaker,
      text: scene?.quote ? [(state.picked.length > 0 && scene.quote.again) || scene.quote.text] : (scene?.body ?? []),
      stage: scene?.stage ?? "",
    };

  // ---------- the menu screen ----------
  let body: ReactNode;
  if (!state) {
    body = (
      <>
        <h4>How to play</h4>
        {game.intro.slice(1).map((p) => (
          <p key={p}>{p}</p>
        ))}
        <button type="button" className={s.go} onClick={start}>
          {game.startLabel}
        </button>
      </>
    );
  } else if (notes) {
    body = (
      <>
        <h4 ref={heading} tabIndex={-1}>
          Evidence notebook
        </h4>
        {state.cards.length === 0 && <p>Nothing yet. Talk to customers and run the data to fill it.</p>}
        <ul className={s.cards} role="list">
          {state.cards.map((c) => (
            <li key={c.id} className={c.weak ? s.weak : undefined}>
              {c.text}
              {c.weak && <em> (weak)</em>}
            </li>
          ))}
        </ul>
        <button type="button" className={s.go} onClick={() => setNotes(false)}>
          Back to the game
        </button>
      </>
    );
  } else if (reply) {
    body = (
      <>
        <h4 ref={heading} tabIndex={-1}>
          What happened
        </h4>
        {state.last?.lines.map((l) => (
          <p key={l}>{l}</p>
        ))}
        {reply.newCards.length > 0 && (
          <div className={s.found}>
            <p className={s.foundTitle}>
              <Sym name="notebook" /> New in your notebook
            </p>
            <ul className={s.cards} role="list">
              {reply.newCards.map((c) => (
                <li key={c.id} className={c.weak ? s.weak : undefined}>
                  {c.text}
                  {c.weak && <em> (weak)</em>}
                </li>
              ))}
            </ul>
          </div>
        )}
        <button type="button" className={s.go} onClick={() => setView({ state, reply: null })}>
          {state.ending ? "See how it ends" : "Next"}
        </button>
      </>
    );
  } else if (ended) {
    body = (
      <>
        <h4 ref={heading} tabIndex={-1}>
          {ended.title}
        </h4>
        {ended.text.slice(1).map((p) => (
          <p key={p}>{p}</p>
        ))}
        <ul className={s.report} role="list" aria-label="Your scorecard">
          {scorecard(game, state).map((g) => (
            <li key={g.skill}>
              <span className={s.grade} data-grade={g.grade}>
                {g.grade}
              </span>
              <span>
                <strong>{g.skill}</strong> {g.text}
              </span>
            </li>
          ))}
        </ul>
        {game.closing && <p className={s.small}>{game.closing}</p>}
        <button type="button" className={s.go} onClick={start}>
          Play again
        </button>
      </>
    );
  } else if (scene) {
    const hint = scene.quote ? scene.body : [];
    const need = scene.kind === "cards" ? Math.min(scene.pick, state.cards.length) : 0;
    body = (
      <>
        <h4 ref={heading} tabIndex={-1}>
          {scene.title}
        </h4>
        {hint.map((p) => (
          <p key={p}>{p}</p>
        ))}

        {scene.kind === "choice" && (
          <>
            {scene.pick > 1 && (
              <p className={s.small}>
                {state.picked.length} of {scene.pick} picked
              </p>
            )}
            <ul className={s.choices} role="list">
              {availableChoices(game, state).map((c) => (
                <li key={c.id}>
                  <button type="button" className={s.choice} onClick={() => act((g) => choose(game, g, c.id))}>
                    {c.label}
                  </button>
                </li>
              ))}
              {scene.skip && (
                <li>
                  <button type="button" className={`${s.choice} ${s.skip}`} onClick={() => act((g) => skip(game, g))}>
                    {scene.skip.label}
                  </button>
                </li>
              )}
            </ul>
          </>
        )}

        {scene.kind === "number" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const n = Number(amount);
              if (amount !== "" && Number.isFinite(n)) act((g) => submitNumber(game, g, n));
            }}
          >
            <label className={s.number}>
              {scene.label}
              <span>
                {scene.prefix}
                <input
                  type="number"
                  inputMode="numeric"
                  required
                  min={scene.min}
                  max={scene.max}
                  step={scene.step}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
                {scene.suffix}
              </span>
            </label>
            <button type="submit" className={s.go}>
              Lock in my estimate
            </button>
          </form>
        )}

        {scene.kind === "cards" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              act((g) => pickCards(game, g, ticked));
            }}
          >
            {state.cards.length === 0 && <p>Your notebook is empty: you&apos;ll have to pitch without evidence.</p>}
            <fieldset className={s.evidence}>
              <legend className="sr-only">{scene.title}</legend>
              {state.cards.map((c) => (
                <label key={c.id} className={c.weak ? s.weak : undefined}>
                  <input
                    type="checkbox"
                    checked={ticked.includes(c.id)}
                    disabled={!ticked.includes(c.id) && ticked.length >= need}
                    onChange={(e) => setTicked((t) => (e.target.checked ? [...t, c.id] : t.filter((x) => x !== c.id)))}
                  />
                  <span>
                    {c.text}
                    {c.weak && <em> (weak)</em>}
                  </span>
                </label>
              ))}
            </fieldset>
            <button type="submit" className={s.go} disabled={ticked.length !== need}>
              {need === 0 ? "Pitch anyway" : `Pitch with ${need} card${need === 1 ? "" : "s"}`}
            </button>
          </form>
        )}
      </>
    );
  }

  return (
    <section ref={device} className={`handheld ${s.device}`} aria-label={game.title}>
      <h3 className="sr-only">{game.title}</h3>
      <div className={`${s.half} ${s.first}`}>
        <div className={s.bezel}>
          <PictureScreen game={game} {...shown} />
        </div>
        <div className={s.controls} aria-hidden="true">
          {pad}
          <span className={s.speaker} />
        </div>
      </div>

      <div className={s.hinge} aria-hidden="true" />

      <div className={`${s.half} ${s.second}`}>
        <div className={s.bezel}>
          <div className={s.menu} onKeyDown={onKeyDown}>
            {state && <Meters meters={meters} state={reply ? state : { ...state, last: null }} />}
            <div ref={menu} className={s.body}>
              {body}
            </div>
            {state && !notes && !ended && (
              <button type="button" className={s.notes} onClick={() => setNotes(true)}>
                <Sym name="notebook" /> Notebook ({state.cards.length})
              </button>
            )}
          </div>
        </div>
        <div className={s.controls} aria-hidden="true">
          {/* Stacked, the pad sits by A and B, under the choices it moves through */}
          {pad}
          <span className={s.brand}>SlotBook</span>
          <div className={s.ab}>
            <button {...hardware(() => state && !ended && setNotes((n) => !n))} className={s.b}>
              B
            </button>
            <button {...hardware(press)} className={s.a}>
              A
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
