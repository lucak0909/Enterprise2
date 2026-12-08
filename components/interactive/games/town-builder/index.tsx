"use client";

// Town Builder: the Mission and Runway Simulator as a small lakeside town at night. The budget lines
// are parts of town; money keeps their lights on. All the numbers, events, responses, results and
// warnings come from lib/sim/mission.ts; this file only draws them and keeps the year in order.

import { useEffect, useId, useRef, useState } from "react";
import { money } from "@/lib/sim/finance";
import { CATEGORIES, CATEGORY_LABELS, EVENTS, evaluate, type Category } from "@/lib/sim/mission";
import type { DeviceProps } from "../../InteractiveView";
import type { CustomGame } from "@/lib/game/schema";
import { MAX, PLACE_NAMES, STEP, TANK_ROWS, describe, grantCanGo, newYear, next, openYear, respond, setLine, townOf, unallocated, type Year } from "./logic";
import s from "./town-builder.module.css";

const eur = (n: number) => money(n, "€");
const ART = "/pixel/games/town-builder";

/** Where each part of town stands on the 160 x 96 stage (left edge), and its sprite name. */
const PLACES: Record<Category, { x: number; sprite: string }> = {
  development: { x: 2, sprite: "workshop" },
  infrastructure: { x: 38, sprite: "power" },
  accessibility: { x: 75, sprite: "centre" },
  fundraising: { x: 110, sprite: "hall" },
};
const TOWER_X = 143;
/** The thing each event brings into town, and where it lands. */
const EVENT_PROPS: Record<string, { sprite: string; x: number; y: number; w: number; h: number; name: string }> = {
  donations: { sprite: "jar", x: 113, y: 68, w: 10, h: 13, name: "A nearly empty collection jar on the town hall steps." },
  hosting: { sprite: "price-tag", x: 62, y: 44, w: 12, h: 12, name: "A new price tag hangs on the power station." },
  incident: { sprite: "hooked-mail", x: 50, y: 28, w: 12, h: 14, name: "An envelope on a fishing hook drops over the power station." },
  contract: { sprite: "contract", x: 30, y: 66, w: 11, h: 14, name: "The council's contract waits at the workshop door." },
};

type Grant = { tried: Category | null };

function Sprite({ name, x, y, w, h }: { name: string; x: number; y: number; w: number; h: number }) {
  return (
    <span
      className={s.sprite}
      style={{ left: `calc(${x} * var(--px))`, top: `calc(${y} * var(--px))`, width: `calc(${w} * var(--px))`, height: `calc(${h} * var(--px))`, backgroundImage: `url(${ART}/${name}.png)` }}
    />
  );
}

function Warnings({ list }: { list: string[] }) {
  return (
    <div className={s.warnings} aria-live="polite">
      {list.length > 0 ? (
        <ul>
          {list.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      ) : (
        <p>No warnings: this budget is sustainable.</p>
      )}
    </div>
  );
}

export default function TownBuilder({ game, onComplete }: DeviceProps<CustomGame>) {
  const [year, setYear] = useState<Year>(newYear);
  const [grant, setGrant] = useState<Grant>({ tried: null });
  const headingRef = useRef<HTMLHeadingElement>(null);
  const ids = useId();

  const { budget, phase } = year;
  const r = evaluate(budget);
  const town = townOf(budget, r);
  const event = phase.kind === "event" ? EVENTS[phase.index]! : null;
  const picked = event ? event.responses.find((x) => x.id === year.responses[event.id]) : undefined;
  const spare = unallocated(budget);
  const refused = grant.tried !== null && !grantCanGo(grant.tried);

  // Each new step of the year: move focus to its heading (not on first load), and clear the checkpoint at the end.
  const turn = `${phase.kind}:${event?.id ?? ""}`;
  const shownTurn = useRef(turn);
  useEffect(() => {
    if (shownTurn.current === turn) return;
    shownTurn.current = turn;
    headingRef.current?.focus();
  }, [turn]);
  // onComplete is a new function on every render of the page, so keep the latest in a ref and call it once.
  const ended = phase.kind === "end";
  const completeRef = useRef(onComplete);
  useEffect(() => {
    completeRef.current = onComplete;
  });
  useEffect(() => {
    if (ended) completeRef.current();
  }, [ended]);

  const set = (c: Category, n: number) => setYear((y) => ({ ...y, budget: setLine(y.budget, c, n) }));
  const restart = () => {
    setYear(newYear());
    setGrant({ tried: null });
  };

  const heading = phase.kind === "plan" ? "Set the budget" : phase.kind === "event" ? event!.title : "Outcome";
  const stageName = phase.kind === "plan" ? "Before the year" : phase.kind === "event" ? `Scenario card ${phase.index + 1} of ${EVENTS.length}` : "Year end";
  const prop = event ? EVENT_PROPS[event.id] : undefined;

  return (
    <section className={s.game} aria-labelledby={`${ids}-title`}>
      <div className={s.hud}>
        <h3 id={`${ids}-title`} className={s.title}>
          {game.title}
        </h3>
        <span className={s.hudStage}>Town Builder</span>
      </div>

      {/* The town. Everything in it is also said in words, in the description below the picture. */}
      <div className={s.stageArea}>
        <div className={s.stage} role="img" aria-label={`The town at night. ${describe(town, r.monthsOfReserves)}${prop ? ` ${prop.name}` : ""}`}>
          <Sprite name="grant-pipe" x={0} y={82} w={160} h={14} />
          {CATEGORIES.map((c) => (
            <Sprite key={c} name={`${PLACES[c].sprite}-${town[c].size}-${town[c].lit ? "lit" : "dark"}`} x={PLACES[c].x} y={42} w={36} h={40} />
          ))}
          <Sprite name="tower" x={TOWER_X} y={38} w={16} h={44} />
          <span
            className={s.water}
            style={{ left: `calc(${TOWER_X + 3} * var(--px))`, top: `calc(${38 + 6 + TANK_ROWS - town.water} * var(--px))`, height: `calc(${town.water} * var(--px))` }}
          />
          <Sprite name={`lights-${town.lights}`} x={0} y={62} w={160} h={22} />
          {refused ? <Sprite name="padlock-refused" x={6} y={78} w={13} h={15} /> : <Sprite name="padlock" x={8} y={80} w={9} h={11} />}
          {prop && <Sprite name={prop.sprite} x={prop.x} y={prop.y} w={prop.w} h={prop.h} />}
        </div>
      </div>

      <dl className={s.readings}>
        <div>
          <dt>Mission delivery</dt>
          <dd>
            <strong className={s.big}>{r.missionDelivery}</strong> / 100
            <span className={s.meter} aria-hidden="true">
              <span style={{ width: `${r.missionDelivery}%` }} />
            </span>
          </dd>
        </div>
        <div>
          <dt>Service risk</dt>
          <dd>
            <strong className={`${s.big} ${s[`risk${r.serviceRisk}`]}`}>{r.serviceRisk}</strong>
          </dd>
        </div>
        <div>
          <dt>Months of reserves</dt>
          <dd>
            <strong className={s.big}>{Number.isFinite(r.monthsOfReserves) ? r.monthsOfReserves.toFixed(1) : "—"}</strong>
          </dd>
        </div>
      </dl>

      <div className={s.panel}>
        <p className={s.stageName}>{stageName}</p>
        <h4 ref={headingRef} tabIndex={-1} className={s.heading}>
          {heading}
        </h4>

        {phase.kind === "plan" && (
          <p>
            CivicCode (fictional) has <strong>{eur(budget.unrestrictedIncome + budget.restrictedGrant)}</strong> income this year: a {eur(budget.restrictedGrant)} grant restricted to accessibility and localisation, and{" "}
            {eur(budget.unrestrictedIncome)} unrestricted. It starts with {eur(budget.openingReserve)} in reserves. Allocate the unrestricted money; anything you don&apos;t spend goes to reserves.
          </p>
        )}

        {event && (
          <>
            <p>{event.text}</p>
            <p>Rebalance the sliders below, then choose how you&apos;ll respond:</p>
            <ul className={s.choices}>
              {event.responses.map((resp) => (
                <li key={resp.id}>
                  <button type="button" className={`${s.btn} ${s.choice}`} aria-pressed={picked?.id === resp.id} onClick={() => setYear((y) => respond(y, resp.id))}>
                    {resp.label}
                  </button>
                </li>
              ))}
            </ul>
            <div aria-live="polite">{picked && <p className={s.feedback}>{picked.feedback}</p>}</div>
          </>
        )}

        {phase.kind !== "end" && (
          <>
            <fieldset className={s.ledger}>
              <legend className={s.legend}>The budget, part by part</legend>
              {CATEGORIES.map((c) => (
                <div key={c} className={s.line}>
                  <span className={s.thumb} aria-hidden="true" style={{ backgroundImage: `url(${ART}/${PLACES[c].sprite}-${town[c].size}-${town[c].lit ? "lit" : "dark"}.png)` }} />
                  <div className={s.lineText}>
                    <label htmlFor={`${ids}-${c}`} className={s.lineName}>
                      {CATEGORY_LABELS[c]}
                    </label>
                    <span className={s.place}>
                      {PLACE_NAMES[c]}, {town[c].lit ? "lit" : "dark"}
                    </span>
                  </div>
                  <output htmlFor={`${ids}-${c}`} className={s.amount}>
                    {eur(budget.allocation[c])}
                  </output>
                  <div className={s.controls}>
                    <button type="button" className={`${s.btn} ${s.step}`} aria-label={`Less on ${CATEGORY_LABELS[c]}`} disabled={budget.allocation[c] <= 0} onClick={() => set(c, budget.allocation[c] - STEP)}>
                      −
                    </button>
                    <input
                      id={`${ids}-${c}`}
                      className={s.range}
                      type="range"
                      min={0}
                      max={MAX}
                      step={STEP}
                      value={budget.allocation[c]}
                      aria-valuetext={eur(budget.allocation[c])}
                      onChange={(e) => set(c, Number(e.target.value))}
                    />
                    <button type="button" className={`${s.btn} ${s.step}`} aria-label={`More on ${CATEGORY_LABELS[c]}`} disabled={budget.allocation[c] >= MAX} onClick={() => set(c, budget.allocation[c] + STEP)}>
                      +
                    </button>
                  </div>
                  {c === "accessibility" && (
                    <p className={s.note}>Plus the {eur(budget.restrictedGrant)} restricted grant (locked: it can&apos;t be moved to another category).</p>
                  )}
                </div>
              ))}
              <p className={s.spare}>
                {spare >= 0 ? `Unallocated: ${eur(spare)} (goes to reserves).` : `Over-allocated by ${eur(-spare)}: this comes out of reserves.`}
                {budget.oneOffCosts > 0 && ` Includes ${eur(budget.oneOffCosts)} of one-off costs.`}
              </p>
            </fieldset>

            <fieldset className={s.grant}>
              <legend className={s.legend}>The {eur(budget.restrictedGrant)} grant&apos;s pipe</legend>
              <div className={s.pipeButtons}>
                {CATEGORIES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`${s.btn} ${s.pipe}`}
                    aria-pressed={c === "accessibility"}
                    onClick={() => setGrant({ tried: c })}
                  >
                    {grantCanGo(c) ? `${PLACE_NAMES[c]} (where it runs)` : `Send it to ${PLACE_NAMES[c].replace(/^The /, "the ")}`}
                  </button>
                ))}
              </div>
              <p className={refused ? s.refused : s.note} role="status">
                {refused
                  ? "Locked: it can't be moved to another category. Using it for something else breaks the funder's conditions."
                  : grant.tried === "accessibility"
                    ? "It already runs here, to accessibility and localisation."
                    : null}
              </p>
            </fieldset>
          </>
        )}

        {phase.kind !== "end" && <Warnings list={r.warnings} />}

        {phase.kind === "plan" && (
          <button type="button" className={`${s.btn} ${s.primary}`} onClick={() => setYear(openYear)}>
            I&apos;m happy with this. Start the year
          </button>
        )}
        {event && (
          <button type="button" className={`${s.btn} ${s.primary}`} disabled={!picked} onClick={() => setYear(next)}>
            {phase.kind === "event" && phase.index < EVENTS.length - 1 ? "Next scenario card" : "See the outcome"}
          </button>
        )}
        {event && !picked && <p className={s.hint}>Choose a response to go on.</p>}

        {phase.kind === "end" && (
          <>
            <p>There&apos;s no hidden perfect score. Here&apos;s the trade-off you made:</p>
            <ul className={s.outcome}>
              <li>
                Mission delivery {r.missionDelivery}/100: {eur(budget.allocation.development)} on development and {eur(r.accessibilityTotal)} on accessibility and localisation.
              </li>
              <li>Restrictions honoured: the {eur(budget.restrictedGrant)} grant was spent only on accessibility and localisation.</li>
              <li>
                Service risk: {r.serviceRisk}.{" "}
                {r.closingReserve >= 0 ? `Reserves: ${eur(r.closingReserve)}, about ${r.monthsOfReserves.toFixed(1)} months of operations.` : "You ended the year in deficit."}
              </li>
              {EVENTS.map((e) => (
                <li key={e.id}>
                  Your response to “{e.title}”: {e.responses.find((x) => x.id === year.responses[e.id])?.label.toLowerCase()}.
                </li>
              ))}
            </ul>
            <Warnings list={r.warnings} />
            <button type="button" className={`${s.btn} ${s.primary}`} onClick={restart}>
              Run another year
            </button>
          </>
        )}
      </div>
    </section>
  );
}
