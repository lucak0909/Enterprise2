"use client";

import { Fragment, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState, type ReactNode } from "react";
import type { CustomGame } from "@/lib/game/schema";
import type { DeviceProps } from "../../InteractiveView";
import type { Decision, PinboardData, Tender } from "./data";
import { part, reduce, redFlags, rightCall, sameWinner, score, start, type Action, type Call, type Plan, type State } from "./logic";
import s from "./detectives-pinboard.module.css";

/**
 * The Detective's Pinboard: six tenders, one at a time. Clear it or flag it by the checker's three rules,
 * shown up front. The checked cards go up on the corkboard, the red string joins the supplier that keeps
 * winning, and the player decides what to do about it, then how the system should work.
 * Nobody is found guilty: the game ends by passing the file to a person.
 */

const ART = "/pixel/games/detectives-pinboard";
const PARTS = ["Tenders", "The pattern", "The system", "The file"] as const;
const CALL_LABEL: Record<Call, string> = { clear: "Clear it", flag: "Flag it" };

/** **bold** and *italics*, the only markup the text uses here. */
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

// ---------- the board: one small card per tender ----------

function BoardCard({ tender, data, state, current, onString }: { tender: Tender; data: PinboardData; state: State; current: boolean; onString: boolean }) {
  const { rule, flags } = data.tenders;
  const call = state.calls[tender.id];
  const found = redFlags(tender, rule);
  const right = call === rightCall(tender, rule);
  const status = call ? (found.length ? "flagged" : "clear") : current ? "current" : "waiting";

  return (
    <li className={s.slot} data-card={tender.id} data-status={status} data-string={onString || undefined}>
      <Pin className={s.cardPin} />
      <article className={s.card} aria-label={`Tender ${tender.id}`}>
        <p className={s.cardTitle}>
          <span className={s.letter}>{tender.id}</span>
          <span className={s.cardKind}>{call ? tender.winner : current ? "On your desk" : "Waiting"}</span>
        </p>
        {call ? (
          <>
            <p className={s.result}>
              {found.length ? (
                <>
                  <strong>Flagged:</strong> {found.map((f) => flags.find((x) => x.id === f)?.label).join(". ")}.
                </>
              ) : (
                <strong>Clear</strong>
              )}
            </p>
            <p className={s.yourCall} data-right={right || undefined}>
              You said {CALL_LABEL[call]}: {right ? "right" : "not quite"}
            </p>
          </>
        ) : null}
      </article>
    </li>
  );
}

// ---------- the panel ----------

function Facts({ tender, data }: { tender: Tender; data: PinboardData }) {
  const { columns } = data.tenders;
  return (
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
  );
}

function RulesKey({ data }: { data: PinboardData }) {
  const { rules_title, flags, code } = data.tenders;
  return (
    <div className={s.rules}>
      <p className={s.rulesTitle}>{rules_title}</p>
      <ul className={s.rulesList}>
        {flags.map((f) => (
          <li key={f.id}>
            <span className={s.rulesFlag} aria-hidden="true" />
            {f.label}
          </li>
        ))}
      </ul>
      <details className={s.codeDetails}>
        <summary>See the rule in code</summary>
        {/* Focusable so the code can be scrolled sideways by keyboard on a phone. */}
        <pre className={s.code} tabIndex={0} role="region" aria-label="The rule, in Python">
          <code>{code.trimEnd()}</code>
        </pre>
      </details>
    </div>
  );
}

function TenderFeedback({ tender, data, call }: { tender: Tender; data: PinboardData; call: Call }) {
  const { rule, flags } = data.tenders;
  const found = redFlags(tender, rule);
  const right = call === rightCall(tender, rule);
  return (
    <div className={s.feedback}>
      <p className={s.verdictLine} data-right={right || undefined}>
        {right ? "Right." : "Not quite."} {found.length ? "The checker flags this one." : "The checker clears this one."}
      </p>
      {found.length ? (
        <ul className={s.foundList}>
          {found.map((f) => (
            <li key={f}>{flags.find((x) => x.id === f)?.label}</li>
          ))}
        </ul>
      ) : null}
      <p>
        <Rich text={tender.note} />
      </p>
    </div>
  );
}

function DecisionCard({ decision, chose, dispatch }: { decision: Decision; chose: string | undefined; dispatch: (a: Action) => void }) {
  const option = decision.options.find((o) => o.id === chose);
  return (
    <div className={s.paper}>
      <Pin className={s.cardPin} />
      <ul className={s.options} aria-label="Options">
        {decision.options.map((o) => (
          <li key={o.id}>
            <button
              type="button"
              className={s.option}
              aria-pressed={chose === o.id}
              disabled={!!chose}
              data-answer={chose && o.id === decision.answer ? true : undefined}
              onClick={() => dispatch({ type: "choose", decision: decision.id, option: o.id })}
            >
              <span className={s.optionId}>{o.id}</span>
              <span>{o.text}</span>
              {chose === o.id ? <span className={s.optionTag}>Your pick</span> : null}
              {chose && o.id === decision.answer ? <span className={s.optionTag}>Suggested answer</span> : null}
            </button>
          </li>
        ))}
      </ul>
      {chose ? (
        <div className={s.feedback}>
          <p className={s.youChose}>
            You chose {chose}
            {option ? `: ${option.text}` : "."}
          </p>
          <p>
            <Rich text={decision.feedback} />
          </p>
        </div>
      ) : null}
    </div>
  );
}

// ---------- the game ----------

export default function DetectivesPinboard({ game, onComplete }: DeviceProps<CustomGame>) {
  const data = game.data as unknown as PinboardData;
  const plan: Plan = useMemo(() => ({ tenders: data.tenders.list, decisions: [data.pattern, ...data.system.decisions] }), [data]);
  const [state, dispatch] = useReducer((st: State, a: Action) => reduce(st, a, plan), undefined, start);

  // A callback ref, so the string measures the board once it is on the page.
  const [boardEl, setBoardEl] = useState<HTMLDivElement | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const { stage } = state;
  const stageKey = `${stage.at}-${"index" in stage ? stage.index : ""}`;
  const kestrel = useMemo(() => sameWinner(data.tenders.list), [data]);
  const kestrelIds = useMemo(() => kestrel?.ids ?? [], [kestrel]);
  const stringShown = stage.at !== "tender";
  const result = score(state, plan, data.tenders.rule);

  // After each step, put focus on the new heading so keyboard and screen-reader users start there.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const h = headingRef.current;
    h?.focus({ preventScroll: true });
    const top = h?.getBoundingClientRect().top ?? 0;
    if (top < 0 || top > window.innerHeight * 0.6) h?.scrollIntoView({ block: "start", behavior: "auto" });
  }, [stageKey]);

  let heading: ReactNode;
  let body: ReactNode;
  let status = "";

  if (stage.at === "tender") {
    const t = plan.tenders[stage.index]!;
    const call = state.calls[t.id];
    const last = stage.index + 1 === plan.tenders.length;
    heading = `Tender ${t.id} (${stage.index + 1} of ${plan.tenders.length})`;
    if (call) status = `${call === rightCall(t, data.tenders.rule) ? "Right" : "Not quite"}. The checker ${redFlags(t, data.tenders.rule).length ? "flags" : "clears"} tender ${t.id}.`;
    body = (
      <>
        {stage.index === 0 && !call ? (
          <div className={s.intro}>
            {data.intro.map((p) => (
              <p key={p}>
                <Rich text={p} />
              </p>
            ))}
          </div>
        ) : null}
        <RulesKey data={data} />
        <div className={s.paper}>
          <Pin className={s.cardPin} />
          <Facts tender={t} data={data} />
          <div className={s.calls} role="group" aria-label={`Your call on tender ${t.id}`}>
            {(["clear", "flag"] as const).map((c) => (
              <button
                key={c}
                type="button"
                className={s.callButton}
                data-call={c}
                aria-pressed={call === c}
                disabled={!!call}
                onClick={() => dispatch({ type: "call", tender: t.id, call: c })}
              >
                {CALL_LABEL[c]}
              </button>
            ))}
          </div>
          {call ? <TenderFeedback tender={t} data={data} call={call} /> : null}
        </div>
        <div className={s.actions}>
          <button type="button" className={s.button} disabled={!call} onClick={() => dispatch({ type: "next" })}>
            {last ? "Look at the pattern" : "Next tender"}
          </button>
        </div>
      </>
    );
  } else if (stage.at === "decision") {
    const d = plan.decisions[stage.index]!;
    const chose = state.choices[d.id];
    const isPattern = stage.index === 0;
    const last = stage.index + 1 === plan.decisions.length;
    heading = <Rich text={d.ask} />;
    if (chose) status = `You chose ${chose}. Suggested answer: ${d.answer}.`;
    body = (
      <>
        {stage.index === 1 ? (
          <p className={s.scenario}>
            <Rich text={data.system.scenario} />
          </p>
        ) : null}
        {isPattern ? (
          <p className={s.pattern}>
            <span className={s.stringKey} aria-hidden="true" />
            <span>The red string on the board joins the tenders {kestrel?.winner ?? "one supplier"} won.</span>
          </p>
        ) : null}
        <DecisionCard decision={d} chose={chose} dispatch={dispatch} />
        <div className={s.actions}>
          <button type="button" className={s.button} disabled={!chose} onClick={() => {
              dispatch({ type: "next" });
              // The game counts as played once the file is closed.
              if (last) onComplete();
            }}>
            {isPattern ? "Next: build the system" : last ? "Close the file" : "Next decision"}
          </button>
        </div>
      </>
    );
  } else {
    heading = "File sent for review";
    body = (
      <>
        <p className={s.score}>
          {result.tenders} of {result.tenderTotal} tenders right. {result.decisions} of {result.decisionTotal} decisions match the suggested answer.
        </p>
        <div className={s.file}>
          <div className={s.folder}>
            <img className="pixelated" src={`${ART}/folder.png`} width={216} height={144} alt="" />
            <span className={s.stamp}>For review</span>
          </div>
          <p className={s.verdict}>
            <Rich text={data.end.verdict} />
          </p>
        </div>
        <div className={s.questions}>
          <p className={s.questionsTitle}>{data.end.ask}</p>
          <ol className={s.questionList}>
            {data.end.questions.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ol>
        </div>
        <div className={s.actions}>
          <button type="button" className={`${s.button} ${s.quiet}`} onClick={() => dispatch({ type: "reset" })}>
            Play again
          </button>
        </div>
      </>
    );
  }

  const at = part(stage);
  return (
    <section className={s.game} aria-label={game.title}>
      <header className={s.head}>
        <h3 className={s.title}>{game.title}</h3>
        <ol className={s.parts} aria-label="Progress">
          {PARTS.map((p, i) => (
            <li key={p} aria-current={at === i ? "step" : undefined} data-done={at > i || undefined}>
              {p}
            </li>
          ))}
        </ol>
      </header>

      <div className={s.desk}>
        <img className="pixelated" src={`${ART}/desk.png`} width={160} height={56} alt="A desk at night: rain on a window over Zurich's rooftops, a stack of papers, a coffee cup and a desk lamp." />
      </div>

      <div className={s.board} ref={setBoardEl}>
        <ul className={s.cards} aria-label="Tenders on the board">
          {plan.tenders.map((t, i) => (
            <BoardCard
              key={t.id}
              tender={t}
              data={data}
              state={state}
              current={stage.at === "tender" && stage.index === i}
              onString={stringShown && kestrelIds.includes(t.id)}
            />
          ))}
        </ul>
        <RedString board={boardEl} ids={kestrelIds} show={stringShown} />
      </div>

      <div className={s.panel}>
        <h3 className={s.panelHeading} ref={headingRef} tabIndex={-1}>
          {heading}
        </h3>
        {body}
        <p className="sr-only" role="status" aria-live="polite">
          {status}
        </p>
      </div>
    </section>
  );
}
