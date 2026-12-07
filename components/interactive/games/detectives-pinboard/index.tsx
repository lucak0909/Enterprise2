"use client";

import { Fragment, useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState, type ReactNode } from "react";
import type { CustomGame } from "@/lib/game/schema";
import type { DeviceProps } from "../../InteractiveView";
import type { Decision, FlagId, PinboardData, Tender } from "./data";
import { allTicked, flagged, marks, part, reduce, sameWinner, score, start, type Action, type Mark, type State } from "./logic";
import s from "./detectives-pinboard.module.css";

/**
 * The Detective's Pinboard: five tenders on a corkboard. Pin the red flags, check the board, follow the
 * red string, turn the cards over for the innocent explanations, then decide how the system should work.
 * Nobody is found guilty: the game ends by passing the file to a person.
 */

const ART = "/pixel/games/detectives-pinboard";
const PARTS = ["The board", "The system", "The file"] as const;

const MARK_TEXT: Record<Mark, string> = {
  "pinned-right": "Right",
  "pinned-wrong": "Not a flag here",
  missed: "Missed",
  clear: "",
};

/** **bold** and *italics*, the only markup the page's text uses here. */
function Rich({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith("**") && p.endsWith("**") && p.length > 4 ? (
          <strong key={i}>{p.slice(2, -2)}</strong>
        ) : p.startsWith("*") && p.endsWith("*") && p.length > 2 ? (
          <em key={i}>{p.slice(1, -1)}</em>
        ) : (
          <Fragment key={i}>{p}</Fragment>
        ),
      )}
    </>
  );
}

function Pin({ className }: { className?: string }) {
  return <img className={`pixelated ${className ?? ""}`} src={`${ART}/pin.png`} width={20} height={26} alt="" />;
}

// ---------- the red string ----------

interface Point {
  x: number;
  y: number;
}

/** Where the string runs: through the cards' top pins, or down the left side when the cards are stacked. */
function stringPath(points: Point[], lefts: number[], stacked: boolean): string {
  if (points.length < 2) return "";
  const r = (n: number) => Math.round(n);
  if (stacked) {
    const gx = 12;
    const ys = points.map((p) => r(p.y));
    const spine = `M${gx} ${ys[0]}V${ys[ys.length - 1]}`;
    return spine + ys.map((y, i) => `M${gx} ${y}H${r(lefts[i] ?? gx)}`).join("");
  }
  let d = `M${r(points[0]!.x)} ${r(points[0]!.y)}`;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!, b = points[i]!;
    // Along a row the string bows up into the gap above the cards; between rows it hangs down.
    const sag = Math.abs(b.y - a.y) < 4 ? -14 : Math.min(40, Math.hypot(b.x - a.x, b.y - a.y) * 0.12);
    d += `Q${r((a.x + b.x) / 2)} ${r((a.y + b.y) / 2 + sag)} ${r(b.x)} ${r(b.y)}`;
  }
  return d;
}

function RedString({ board, ids, show }: { board: HTMLDivElement | null; ids: string[]; show: boolean }) {
  const [view, setView] = useState<{ d: string; w: number; h: number; dots: Point[] } | null>(null);

  useLayoutEffect(() => {
    const el = board;
    if (!el || !show) return;
    const measure = () => {
      const box = el.getBoundingClientRect();
      const cards = ids.map((id) => el.querySelector<HTMLElement>(`[data-card="${id}"]`)).filter((c): c is HTMLElement => !!c);
      const rects = cards.map((c) => c.getBoundingClientRect());
      const points = rects.map((c) => ({ x: c.left - box.left + c.width / 2, y: c.top - box.top + 10 }));
      const stacked = rects.every((c) => Math.abs(c.left - rects[0]!.left) < 4);
      setView({
        d: stringPath(points, rects.map((c) => c.left - box.left), stacked),
        w: Math.round(box.width),
        h: Math.round(box.height),
        dots: stacked ? points.map((p) => ({ x: 12, y: p.y })) : points,
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [board, ids, show]);

  if (!show || !view) return null;
  return (
    <svg className={s.string} width={view.w} height={view.h} viewBox={`0 0 ${view.w} ${view.h}`} aria-hidden="true">
      <path className={s.stringShadow} d={view.d} pathLength={1} />
      <path className={s.stringLine} d={view.d} pathLength={1} />
      {view.dots.map((p, i) => (
        <rect key={i} x={Math.round(p.x) - 3} y={Math.round(p.y) - 3} width={6} height={6} className={s.knot} />
      ))}
    </svg>
  );
}

// ---------- a case card ----------

function CaseCard({
  tender,
  data,
  state,
  cardMarks,
  turned,
  kestrel,
  dispatch,
}: {
  tender: Tender;
  data: PinboardData;
  state: State;
  cardMarks: Record<FlagId, Mark> | undefined;
  turned: boolean;
  kestrel: boolean;
  dispatch: (a: Action) => void;
}) {
  const { columns, flags } = data.board;
  const open = state.stage.at === "board";
  const pins = state.pins[tender.id] ?? [];
  const checked = !open;
  return (
    <li className={s.slot} data-card={tender.id} data-turned={turned || undefined} data-string={(checked && kestrel) || undefined}>
      <Pin className={s.cardPin} />
      <div className={s.flipper}>
        <article className={`${s.card} ${s.front}`} aria-labelledby={`tender-${tender.id}`} inert={turned || undefined}>
          <h4 className={s.cardTitle} id={`tender-${tender.id}`}>
            <span className={s.letter}>{tender.id}</span> <span className={s.cardKind}>Tender</span>
          </h4>
          <dl className={s.facts}>
            <div>
              <dt>{columns.bidders}</dt>
              <dd>{tender.bidders}</dd>
            </div>
            <div>
              <dt>{columns.period}</dt>
              <dd>{tender.period}</dd>
            </div>
            <div>
              <dt>{columns.winner}</dt>
              <dd>{tender.winner}</dd>
            </div>
            <div>
              <dt>{columns.amendment}</dt>
              <dd>{tender.amendment}</dd>
            </div>
          </dl>
          <fieldset className={s.flags} disabled={!open}>
            <legend className={s.flagsLegend}>Pin the flags that apply to tender {tender.id}</legend>
            {flags.map((f) => {
              const on = pins.includes(f.id);
              const mark = cardMarks?.[f.id];
              return (
                <label key={f.id} className={s.flag} data-on={on || undefined} data-mark={checked ? mark : undefined}>
                  <input
                    type="checkbox"
                    className={s.flagBox}
                    checked={on}
                    onChange={() => dispatch({ type: "pin", tender: tender.id, flag: f.id })}
                  />
                  <span className={s.flagPin} aria-hidden="true">
                    {on ? <Pin /> : null}
                  </span>
                  <span className={s.flagLabel}>{f.label}</span>
                  {checked && mark && MARK_TEXT[mark] ? <span className={s.mark}>{MARK_TEXT[mark]}</span> : null}
                </label>
              );
            })}
          </fieldset>
        </article>
        {tender.found ? (
          <article className={`${s.card} ${s.back}`} aria-labelledby={`tender-${tender.id}-back`} inert={!turned || undefined}>
            <h4 className={s.cardTitle} id={`tender-${tender.id}-back`}>
              <span className={s.letter}>{tender.id}</span> <span className={s.cardKind}>{tender.winner}</span>
            </h4>
            <p className={s.found}>
              <Rich text={tender.found} />
            </p>
            <p className={s.innocent}>
              <em>Innocent:</em> {tender.innocent}
            </p>
          </article>
        ) : null}
      </div>
    </li>
  );
}

function DecisionResult({ decision, chose }: { decision: Decision; chose: string }) {
  const option = decision.options.find((o) => o.id === chose);
  return (
    <div className={s.result}>
      <p className={s.youChose}>
        You chose {chose}
        {option ? `: ${option.text}` : "."}
      </p>
      <p>
        <Rich text={decision.feedback} />
      </p>
    </div>
  );
}

// ---------- the game ----------

export default function DetectivesPinboard({ game, onComplete }: DeviceProps<CustomGame>) {
  const data = game.data as unknown as PinboardData;
  const { board, system, end } = data;
  const decisions = system.decisions;
  const [state, dispatch] = useReducer((st: State, a: Action) => reduce(st, a, decisions), end.questions.length, start);

  // A callback ref, so the string re-measures when the board comes back after the decisions.
  const [boardEl, setBoardEl] = useState<HTMLDivElement | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const rootRef = useRef<HTMLElement>(null);

  const at = state.stage.at;
  const stageKey = at === "decision" ? `decision-${state.stage.index}` : at;
  const checkedMarks = useMemo(() => marks(board.tenders, state.pins, board.rule), [board, state.pins]);
  const result = useMemo(() => score(board.tenders, state.pins, board.rule), [board, state.pins]);
  const kestrel = useMemo(() => sameWinner(board.tenders), [board]);
  const turnable = useMemo(() => new Set(flagged(board.tenders, board.rule)), [board]);
  const kestrelIds = useMemo(() => kestrel?.ids ?? [], [kestrel]);

  // After each step, put focus on the new heading so keyboard and screen-reader users start there.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    headingRef.current?.focus({ preventScroll: true });
    const top = rootRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) rootRef.current?.scrollIntoView({ block: "start", behavior: "auto" });
  }, [stageKey]);

  const fileIt = useCallback(() => {
    if (!allTicked(state)) return;
    dispatch({ type: "file" });
    onComplete();
  }, [state, onComplete]);

  const showBoard = at !== "decision";
  const turned = (id: string) => (at === "flipped" || at === "end" || at === "filed") && turnable.has(id);
  const current = at === "decision" ? decisions[state.stage.index] : undefined;

  let heading: ReactNode;
  let status = "";
  if (at === "board") heading = board.ask;
  else if (at === "checked") {
    heading = "Board checked";
    status = `${result.right} of ${result.total} calls right.`;
  } else if (at === "flipped") heading = <Rich text={board.explain} />;
  else if (at === "decision" && current) {
    heading = <Rich text={current.ask} />;
    const chose = state.choices[current.id];
    if (chose) status = `You chose ${chose}. Suggested answer: ${current.answer}.`;
  } else if (at === "end") heading = end.ask;
  else heading = "File sent for review";

  return (
    <section className={s.game} ref={rootRef} aria-label={game.title}>
      <header className={s.head}>
        <h3 className={s.title}>{game.title}</h3>
        <ol className={s.parts} aria-label="Progress">
          {PARTS.map((p, i) => (
            <li key={p} aria-current={part(state.stage) === i ? "step" : undefined} data-done={part(state.stage) > i || at === "filed" || undefined}>
              {p}
            </li>
          ))}
        </ol>
      </header>

      <div className={s.desk}>
        <img className="pixelated" src={`${ART}/desk.png`} width={160} height={56} alt="A desk at night: rain on a window over Zurich's rooftops, a stack of papers, a coffee cup and a desk lamp." />
      </div>

      {at === "board" ? (
        <div className={s.intro}>
          <p>{data.intro}</p>
          <p className={s.sample}>{board.sample}</p>
        </div>
      ) : null}

      {showBoard ? (
        <div className={s.board} ref={setBoardEl}>
          <ul className={s.cards} aria-label="Tenders on the board">
            {board.tenders.map((t) => (
              <CaseCard
                key={t.id}
                tender={t}
                data={data}
                state={state}
                cardMarks={checkedMarks[t.id]}
                turned={turned(t.id)}
                kestrel={kestrelIds.includes(t.id)}
                dispatch={dispatch}
              />
            ))}
          </ul>
          {at === "end" || at === "filed" ? (
            <ul className={s.decided} aria-label="Decisions on the board">
              {decisions.map((d) => (
                <li key={d.id} className={s.slot}>
                  <Pin className={s.cardPin} />
                  <article className={s.card}>
                    <p className={s.decisionAsk}>
                      <Rich text={d.ask} />
                    </p>
                    <p className={s.found}>
                      You chose {state.choices[d.id] ?? "–"}. Suggested answer: {d.answer}.
                    </p>
                  </article>
                </li>
              ))}
            </ul>
          ) : null}
          <RedString board={boardEl} ids={kestrelIds} show={at !== "board"} />
        </div>
      ) : null}

      <div className={s.panel}>
        <h3 className={s.panelHeading} ref={headingRef} tabIndex={-1}>
          {heading}
        </h3>

        {at === "board" ? (
          <>
            <p className={s.hint}>Pin any flags on any card. Nothing is marked until you check the board.</p>
            <div className={s.actions}>
              <button type="button" className={s.button} onClick={() => dispatch({ type: "check" })}>
                Check the board
              </button>
            </div>
          </>
        ) : null}

        {at === "checked" ? (
          <>
            <p className={s.score}>
              {result.right} of {result.total} calls right.
            </p>
            <p>
              <Rich text={board.source} />
            </p>
            <p className={s.pattern}>
              <span className={s.stringKey} aria-hidden="true" />
              <span>
                <Rich text={board.pattern} />
              </span>
            </p>
            <p className={s.ruleAsk}>{board.rule_ask}</p>
            {/* Focusable so the code can be scrolled sideways by keyboard on a phone. */}
            <pre className={s.code} tabIndex={0} role="region" aria-label="The rule, in Python">

              <code>{board.code.trimEnd()}</code>
            </pre>
            <div className={s.actions}>
              <button type="button" className={s.button} onClick={() => dispatch({ type: "flip" })}>
                Turn the flagged cards over
              </button>
            </div>
          </>
        ) : null}

        {at === "flipped" ? (
          <>
            <p className={s.verdict}>
              <Rich text={board.verdict} />
            </p>
            <div className={s.actions}>
              <button type="button" className={s.button} onClick={() => dispatch({ type: "next" })}>
                Pin the next case
              </button>
            </div>
          </>
        ) : null}

        {at === "decision" && current ? (
          <>
            <p className={s.scenario}>
              <Rich text={system.scenario} />
            </p>
            <div className={s.decisionCard}>
              <Pin className={s.cardPin} />
              <ul className={s.options} aria-label="Options">
                {current.options.map((o) => {
                  const chose = state.choices[current.id];
                  return (
                    <li key={o.id}>
                      <button
                        type="button"
                        className={s.option}
                        aria-pressed={chose === o.id}
                        disabled={!!chose}
                        data-answer={chose && o.id === current.answer ? true : undefined}
                        onClick={() => dispatch({ type: "choose", decision: current.id, option: o.id })}
                      >
                        <span className={s.optionId}>{o.id}</span>
                        <span>{o.text}</span>
                        {chose === o.id ? <span className={s.optionTag}>Your pick</span> : null}
                        {chose && o.id === current.answer ? <span className={s.optionTag}>Suggested answer</span> : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
              {state.choices[current.id] ? <DecisionResult decision={current} chose={state.choices[current.id]!} /> : null}
            </div>
            <div className={s.actions}>
              <button type="button" className={s.button} disabled={!state.choices[current.id]} onClick={() => dispatch({ type: "next" })}>
                {state.stage.at === "decision" && state.stage.index + 1 < decisions.length ? "Next case" : "Close the case"}
              </button>
            </div>
          </>
        ) : null}

        {at === "end" || at === "filed" ? (
          <>
            <ul className={s.checklist} aria-label="Before shipping">
              {end.questions.map((q, i) => (
                <li key={q}>
                  <label className={s.check}>
                    <input type="checkbox" checked={state.ticks[i] ?? false} disabled={at === "filed"} onChange={() => dispatch({ type: "tick", index: i })} />
                    <span>{q}</span>
                  </label>
                </li>
              ))}
            </ul>
            <div className={s.file}>
              <div className={s.folder} data-filed={at === "filed" || undefined}>
                <img className="pixelated" src={`${ART}/folder.png`} width={216} height={144} alt="" />
                {at === "filed" ? <span className={s.stamp}>For review</span> : null}
              </div>
              <div className={s.fileText}>
                <p className={s.verdict}>
                  <Rich text={board.verdict} />
                </p>
                {at === "end" ? (
                  <>
                    <p className={s.hint} id="file-hint">
                      {allTicked(state) ? "Ready to send." : "Tick all four questions to send the file."}
                    </p>
                    <div className={s.actions}>
                      <button type="button" className={s.button} aria-describedby="file-hint" disabled={!allTicked(state)} onClick={fileIt}>
                        Send the file for review
                      </button>
                    </div>
                  </>
                ) : (
                  <div className={s.actions}>
                    <button type="button" className={`${s.button} ${s.quiet}`} onClick={() => dispatch({ type: "reset" })}>
                      Play again
                    </button>
                  </div>
                )}
              </div>
            </div>
          </>
        ) : null}

        <p className="sr-only" role="status" aria-live="polite">
          {status}
        </p>
      </div>
    </section>
  );
}
