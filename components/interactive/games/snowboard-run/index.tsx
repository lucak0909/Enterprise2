"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { capTable, dcfCurve, enterpriseValue, money, pct, runway } from "@/lib/sim/finance";
import type { CustomGame } from "@/lib/game/schema";
import { DEFAULTS, MONTHS, NEXUS_RUN, finalMonthFor, verdictFor, type Plan } from "./logic";
import s from "./snowboard-run.module.css";

type Stage = "lodge" | "slope" | "ride" | "lookout";

const RATES = Array.from({ length: 51 }, (_, i) => 0.1 + i * 0.01);

const BANDS = [
  { key: "founders", label: "Founders (both)", colour: "#FF8A5C" },
  { key: "safe", label: "SAFE investors", colour: "#F2B42E" },
  { key: "pool", label: "Option pool", colour: "#7CC0F0" },
  { key: "seriesA", label: "Series A investor", colour: "#B8A8F4" },
] as const;

function Slider({
  id,
  label,
  value,
  min,
  max,
  step,
  format,
  note,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  format: (n: number) => string;
  note?: string;
  onChange: (n: number) => void;
}) {
  return (
    <div className={s.field}>
      <div className={s.fieldHead}>
        <label htmlFor={id}>{label}</label>
        <span className={s.readOut}>{format(value)}</span>
      </div>
      <input
        id={id}
        className={s.slider}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={format(value)}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      {note && <p className={s.note}>{note}</p>}
    </div>
  );
}

/** The cap table as the board's deck: one band per holder, sized by capTable(). */
function Deck({ stages }: { stages: ReturnType<typeof capTable>["stages"] }) {
  return (
    <ol className={s.decks} role="list" aria-label="Who owns the company at each stage">
      {stages.map((stage, i) => {
        const final = i === stages.length - 1;
        return (
          <li key={stage.name} className={final ? `${s.deckRow} ${s.deckFinal}` : s.deckRow}>
            <span className={s.deckName}>{stage.name}</span>
            <span className={s.deck} aria-hidden="true">
              {BANDS.map((b) => {
                const value = stage[b.key];
                return value > 0.0001 ? (
                  <span key={b.key} className={s.band} style={{ width: `${value * 100}%`, background: b.colour }} />
                ) : null;
              })}
            </span>
            {final && (
              <span className={s.deckTicks} aria-hidden="true">
                {BANDS.filter((b) => stage[b.key] > 0.0001).map((b) => (
                  <span key={b.key} style={{ width: `${stage[b.key] * 100}%` }}>
                    {pct(stage[b.key], 0)}
                  </span>
                ))}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

function Mountain({
  plan,
  cash,
  month,
  riding,
  breakevenMonth,
  zeroCashMonth,
  celebrate,
}: {
  plan: Plan;
  cash: number[];
  month: number;
  riding: boolean;
  breakevenMonth: number | null;
  zeroCashMonth: number | null;
  celebrate?: boolean;
}) {
  const W = 640;
  const H = 440;
  const TOP = 110;
  const BOTTOM = 372;
  const maxCash = Math.max(plan.startingCash, ...cash, 1);
  const x = (m: number) => 48 + (m / MONTHS) * (W - 96);
  const y = (c: number) => BOTTOM - (Math.max(0, c) / maxCash) * (BOTTOM - TOP);
  const ridge = cash.map((c, m) => `${m === 0 ? `M${x(0)} ${y(c)}` : `H${x(m)} V${y(c)}`}`).join(" ");
  const area = `${ridge} V${BOTTOM} H${x(0)} Z`;
  const riderX = x(Math.min(month, MONTHS));
  const riderY = y(cash[Math.min(month, MONTHS)] ?? 0);
  const alive = zeroCashMonth === null || month < zeroCashMonth;
  const beX = breakevenMonth !== null ? x(breakevenMonth) : 0;
  const beY = breakevenMonth !== null ? y(cash[breakevenMonth] ?? 0) : BOTTOM;

  return (
    <div className={s.mountainWrap}>
      <svg className={s.mountain} viewBox={`0 0 ${W} ${H}`} shapeRendering="crispEdges" aria-hidden="true">
        <rect width={W} height={H} fill="#0E0B2A" />

        {/* A Sierra sunrise, and a few stars still out. */}
        <circle cx="512" cy="120" r="44" fill="#B05A66" />
        <circle cx="512" cy="120" r="30" fill="#FFC87A" />
        <circle cx="512" cy="120" r="14" fill="#FFF6D0" />
        {[
          [56, 24],
          [148, 52],
          [250, 18],
          [340, 40],
          [420, 18],
          [600, 30],
          [616, 128],
        ].map(([sx, sy]) => (
          <rect key={`${sx}-${sy}`} x={sx} y={sy} width="3" height="3" fill="#3A3466" />
        ))}

        {/* The run is the cash line: stepped month by month, filled to the valley floor. */}
        <path d={area} fill="#22305E" />
        <rect x="0" y={BOTTOM} width={W} height={H - BOTTOM} fill="#191540" />
        <line x1="0" y1={BOTTOM} x2={W} y2={BOTTOM} stroke="#465C9A" strokeWidth="2" />
        <path d={ridge} fill="none" stroke="#BCD4F4" strokeWidth="4" />
        <line x1="20" y1={BOTTOM} x2={W - 20} y2={BOTTOM} stroke="#FF5A4A" strokeWidth="2" strokeDasharray="8 6" />

        {/* The lodge at the foot of the run, the lift at the top of the valley. */}
        <image
          href="/pixel/games/snowboard-run/lodge.png"
          x="8"
          y={BOTTOM - 94}
          width="156"
          height="102"
          className="pixelated"
        />
        <image
          href="/pixel/games/snowboard-run/lift.png"
          x={W - 152}
          y={BOTTOM - 124}
          width="144"
          height="132"
          className="pixelated"
        />
        <image href="/pixel/games/snowboard-run/pine.png" x="268" y={BOTTOM - 96} width="60" height="90" className="pixelated" />
        <image href="/pixel/games/snowboard-run/pine.png" x="418" y={BOTTOM - 96} width="60" height="90" className="pixelated" />

        {[180, 250, 320, 400, 452].map((rx) => (
          <image key={rx} href="/pixel/games/snowboard-run/rock.png" x={rx} y={BOTTOM - 26} width="48" height="36" className="pixelated" />
        ))}

        {breakevenMonth !== null && (
          <>
            <image
              href="/pixel/games/snowboard-run/flag.png"
              x={beX - 18}
              y={Math.max(6, beY - 66)}
              width="36"
              height="66"
              className="pixelated"
            />
            <line
              x1={beX}
              y1={Math.max(6, beY - 6)}
              x2={beX}
              y2={BOTTOM}
              stroke="#FFD23F"
              strokeWidth="2"
              strokeDasharray="4 6"
            />
          </>
        )}

        {riding && (
          <image
            href={`/pixel/games/snowboard-run/rider-${celebrate ? "cheer" : alive ? "carve" : "stop"}.png`}
            x={riderX - 48}
            y={Math.max(4, riderY - 104)}
            width="96"
            height="108"
            className="pixelated"
          />
        )}
      </svg>
      <div className={s.axis} aria-hidden="true">
        {[0, 6, 12, 18, 24, 30, 36].map((m) => (
          <span key={m}>{m}</span>
        ))}
      </div>
      <p className={s.mountainLegend}>
        The run is your cash, month by month. The flag marks breakeven, where the slope turns upwards. The rocks are $0.
      </p>
    </div>
  );
}

function DcfChart({ fcf, rate }: { fcf: number; rate: number }) {
  const points = dcfCurve(fcf, RATES);
  const max = Math.max(...points.map((p) => p.ev), 1);
  const W = 320;
  const H = 120;
  const x = (r: number) => 8 + ((r - 0.1) / 0.5) * (W - 16);
  const y = (ev: number) => H - 14 - (ev / max) * (H - 26);
  const line = points.map((p, i) => `${i === 0 ? "M" : "L"}${x(p.r).toFixed(1)} ${y(p.ev).toFixed(1)}`).join(" ");
  return (
    <svg className={s.dcf} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <rect width={W} height={H} fill="#0E0B2A" />
      <line x1="8" y1={H - 14} x2={W - 8} y2={H - 14} stroke="#3A2E80" />
      <path d={`${line} L${x(0.6)} ${H - 14} L${x(0.1)} ${H - 14} Z`} fill="#241E62" opacity="0.6" />
      <path d={line} fill="none" stroke="#FFD23F" strokeWidth="2" />
      <line x1={x(rate)} y1="10" x2={x(rate)} y2={H - 14} stroke="#3DF5A0" strokeDasharray="3 3" />
    </svg>
  );
}

export default function SnowboardRun({ game, onComplete }: { game: CustomGame; onComplete: () => void }) {
  const [plan, setPlan] = useState<Plan>(DEFAULTS);
  const [stage, setStage] = useState<Stage>("lodge");
  const [month, setMonth] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const verdictBox = useRef<HTMLDivElement>(null);
  const told = useRef(false);
  const seen = useRef<{ stage: Stage; done: boolean } | null>(null);
  const set = (key: keyof Plan) => (n: number) => setPlan((p) => ({ ...p, [key]: n }));

  const cap = useMemo(
    () =>
      capTable({
        safeRaise: plan.safeRaise,
        safeCap: plan.safeCap,
        seriesARaise: plan.seriesARaise,
        seriesAPreMoney: plan.seriesAPreMoney,
        optionPool: plan.optionPoolPct / 100,
        founders: 2,
      }),
    [plan],
  );
  const run = useMemo(
    () =>
      runway({
        startingCash: plan.startingCash,
        monthlyBurn: plan.monthlyBurn,
        startingMrr: plan.startingMrr,
        grossMargin: plan.grossMarginPct / 100,
        growth: plan.growthPct / 100,
        months: MONTHS,
      }),
    [plan],
  );

  const finalMonth = finalMonthFor(run);
  const done = stage === "ride" && month >= finalMonth;
  const lived = month < finalMonth || run.defaultAlive;
  const final = cap.stages[2];
  const rate = plan.ratePct / 100;
  const ev = enterpriseValue(plan.fcf10, rate);
  const evHalfRisk = enterpriseValue(plan.fcf10, rate / 2);
  const cashNow = run.cash[Math.min(month, MONTHS)] ?? 0;
  const grossNow = run.grossProfit[Math.min(month, MONTHS)] ?? 0;

  useEffect(() => {
    if (stage === "ride" && month >= finalMonth && !told.current) {
      told.current = true;
      onComplete();
    }
  }, [stage, month, finalMonth, onComplete]);

  useEffect(() => {
    const before = seen.current;
    seen.current = { stage, done };
    if (!before || (before.stage === stage && before.done === done)) return;
    const target = done ? verdictBox.current : heading.current;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "start" });
  }, [stage, done]);

  const reset = () => {
    told.current = false;
    setPlan(DEFAULTS);
    setMonth(0);
    setStage("lodge");
  };

  return (
    <section className={s.game} aria-label={game.title}>
      <div className={s.top}>
        <h3 ref={heading} tabIndex={-1} className={s.title}>
          {game.title}
        </h3>
        <p className={s.lede}>
          This starts with the numbers from the NexusAI exercise above. Change any input and watch what happens to your
          stake, your runway and your valuation.
        </p>
        <ol className={s.steps} role="list">
          {(["lodge", "slope", "ride"] as Stage[]).map((step, i) => (
            <li key={step} className={stage === step || (step === "ride" && stage === "lookout") ? s.stepOn : undefined}>
              <span className={s.stepNo}>{i + 1}</span>
              {step === "lodge" ? "The lodge: raise money" : step === "slope" ? "The slope: set the run" : "The ride"}
            </li>
          ))}
        </ol>
      </div>

      {(stage === "lodge" || stage === "slope") && (
        <div className={s.panel}>
          <Deck stages={cap.stages} />

          <ul className={s.key} role="list" aria-label="The cap table after the Series A">
            {BANDS.map((b) => (
              <li key={b.key}>
                <span className={s.swatch} style={{ background: b.colour }} aria-hidden="true" />
                {b.label} <strong>{pct(final?.[b.key] ?? 0)}</strong>
              </li>
            ))}
          </ul>

          <p className={s.summary} aria-live="polite">
            Each founder ends up with <strong>{pct(cap.perFounder)}</strong>, worth{" "}
            <strong>{money(cap.perFounderValue)}</strong> on paper at the {money(cap.postMoney)} post-money.{" "}
            {cap.convertsAtCap
              ? "The Series A prices above the cap, so the SAFE converts at the cap."
              : "The Series A prices below the cap, so the SAFE converts at the Series A price."}{" "}
            The pool and the Series A dilute the SAFE holders as well as you: they hold {pct(final?.safe ?? 0)} after the
            round.
          </p>
        </div>
      )}

      {stage === "lodge" && (
        <div className={s.panel}>
          <h4 className={s.h}>1. Capital and equity</h4>
          <div className={s.fields}>
            <Slider id="snow-safe-raise" label="Pre-seed SAFE raise" value={plan.safeRaise} min={0} max={5_000_000} step={50_000} format={(n) => money(n)} onChange={set("safeRaise")} />
            <Slider id="snow-safe-cap" label="SAFE valuation cap" value={plan.safeCap} min={1_000_000} max={50_000_000} step={500_000} format={(n) => money(n)} onChange={set("safeCap")} />
            <Slider id="snow-a-raise" label="Series A raise" value={plan.seriesARaise} min={0} max={30_000_000} step={250_000} format={(n) => money(n)} onChange={set("seriesARaise")} />
            <Slider id="snow-a-pre" label="Series A pre-money valuation" value={plan.seriesAPreMoney} min={1_000_000} max={100_000_000} step={500_000} format={(n) => money(n)} onChange={set("seriesAPreMoney")} />
            <Slider id="snow-pool" label="New option pool (of post-money)" value={plan.optionPoolPct} min={0} max={25} step={1} format={(n) => `${n}%`} onChange={set("optionPoolPct")} />
          </div>
          <div className={s.actions}>
            <button type="button" className={s.primary} onClick={() => setStage("slope")}>
              Set the run
            </button>
            <button type="button" className={s.secondary} onClick={() => setPlan(DEFAULTS)}>
              Reset to the exercise numbers
            </button>
          </div>
        </div>
      )}

      {stage === "slope" && (
        <div className={s.panel}>
          <h4 className={s.h}>2. Operations (Graham mode)</h4>
          <Mountain plan={plan} cash={run.cash} month={0} riding={false} breakevenMonth={run.breakevenMonth} zeroCashMonth={run.zeroCashMonth} />
          <div className={s.fields}>
            <Slider id="snow-cash" label="Cash in the bank" value={plan.startingCash} min={0} max={20_000_000} step={100_000} format={(n) => money(n)} onChange={set("startingCash")} />
            <Slider id="snow-burn" label="Monthly fixed costs (burn)" value={plan.monthlyBurn} min={10_000} max={2_000_000} step={10_000} format={(n) => money(n)} onChange={set("monthlyBurn")} />
            <Slider id="snow-mrr" label="Monthly recurring revenue today" value={plan.startingMrr} min={0} max={1_000_000} step={5_000} format={(n) => money(n)} onChange={set("startingMrr")} />
            <Slider id="snow-margin" label="Gross margin" value={plan.grossMarginPct} min={0} max={100} step={1} format={(n) => `${n}%`} onChange={set("grossMarginPct")} />
            <Slider id="snow-growth" label="Revenue growth per month" value={plan.growthPct} min={0} max={30} step={0.5} format={(n) => `${n}%`} onChange={set("growthPct")} />
          </div>
          <div className={s.actions}>
            <button
              type="button"
              className={s.primary}
              onClick={() => {
                told.current = false;
                setMonth(0);
                setStage("ride");
              }}
            >
              Drop in
            </button>
            <button type="button" className={s.secondary} onClick={() => setStage("lodge")}>
              Back to the lodge
            </button>
            <button type="button" className={s.secondary} onClick={() => setPlan((p) => ({ ...p, ...NEXUS_RUN }))}>
              Load the NexusAI runway check
            </button>
            <button type="button" className={s.secondary} onClick={() => setPlan(DEFAULTS)}>
              Reset to the exercise numbers
            </button>
          </div>
        </div>
      )}

      {stage === "ride" && (
        <div className={s.panel}>
          <h4 className={s.h}>3. Ride</h4>
          <Mountain
            plan={plan}
            cash={run.cash}
            month={month}
            riding
            breakevenMonth={run.breakevenMonth}
            zeroCashMonth={run.zeroCashMonth}
            celebrate={done && run.defaultAlive}
          />
          <dl className={s.hud}>
            <div>
              <dt>Month</dt>
              <dd>{month}</dd>
            </div>
            <div>
              <dt>Cash</dt>
              <dd>{money(cashNow)}</dd>
            </div>
            <div>
              <dt>Gross profit</dt>
              <dd>{money(grossNow)}</dd>
            </div>
            {run.breakevenMonth !== null && (
              <div>
                <dt>Breakeven</dt>
                <dd>Month {run.breakevenMonth}</dd>
              </div>
            )}
          </dl>
          <p className={s.srOnly} aria-live="polite">
            {`Month ${month}. Cash ${money(cashNow)}. Gross profit ${money(grossNow)}.${run.breakevenMonth !== null ? ` Breakeven in month ${run.breakevenMonth}.` : ""}`}
          </p>

          {!done ? (
            <div className={s.actions}>
              <button type="button" className={s.primary} onClick={() => setMonth((m) => Math.min(finalMonth, m + 1))}>
                Next month
              </button>
              <button type="button" className={s.secondary} onClick={() => setMonth(finalMonth)}>
                Skip to the end
              </button>
              <button type="button" className={s.secondary} onClick={() => setStage("slope")}>
                Change the plan
              </button>
            </div>
          ) : (
            <div
              ref={verdictBox}
              tabIndex={-1}
              className={`${s.verdict} ${run.defaultAlive ? s.aliveBox : s.deadBox}`}
            >
              <p className={s.verdictTitle}>{run.defaultAlive ? "Default Alive." : "Default Dead."}</p>
              <p>{verdictFor(run)}</p>
              <p className={s.verdictCash}>
                {run.defaultAlive ? (
                  <>
                    Cash left after {month} months: <strong>{money(cashNow)}</strong>
                  </>
                ) : run.zeroCashMonth !== null ? (
                  <>
                    Runway: <strong>{run.zeroCashMonth} months</strong>.
                  </>
                ) : (
                  <>
                    Still solvent after {MONTHS} months, but not profitable.
                  </>
                )}
              </p>
              <p className={s.riderNote}>
                {lived
                  ? "You reached the lift with money in the bank."
                  : `You stopped at the rocks in month ${run.zeroCashMonth}.`}
              </p>
              <div className={s.actions}>
                <button type="button" className={s.primary} onClick={() => setStage("lookout")}>
                  Lock in my plan
                </button>
                <button
                  type="button"
                  className={s.secondary}
                  onClick={() => {
                    setMonth(0);
                    setStage("slope");
                  }}
                >
                  Change the plan
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {stage === "lookout" && (
        <div className={s.panel}>
          <h4 className={s.h}>The long view</h4>
          <p className={`${s.verdictTitle} ${run.defaultAlive ? s.aliveText : s.deadText}`}>
            {run.defaultAlive ? "Default Alive." : "Default Dead."} {verdictFor(run)}
          </p>
          <div className={s.fields}>
            <Slider id="snow-fcf" label="Free cash flow per year, from year 10" value={plan.fcf10} min={1_000_000} max={500_000_000} step={1_000_000} format={(n) => money(n)} onChange={set("fcf10")} />
            <Slider
              id="snow-rate"
              label="Discount rate (survival risk + cost of capital)"
              value={plan.ratePct}
              min={10}
              max={60}
              step={1}
              format={(n) => `${n}%`}
              note="Value today = (FCF ÷ r) ÷ (1 + r)^10: a perpetuity starting in ten years, discounted back."
              onChange={set("ratePct")}
            />
          </div>
          <DcfChart fcf={plan.fcf10} rate={rate} />
          <p className={s.axis} aria-hidden="true">
            <span>10%</span>
            <span>35%</span>
            <span>60%</span>
          </p>
          <p className={s.summary} aria-live="polite">
            At {plan.ratePct}%, the company is worth <strong>{money(ev)}</strong> today. Halve the risk to{" "}
            {plan.ratePct / 2}% and it&apos;s worth <strong>{money(evHalfRisk)}</strong>,{" "}
            {(evHalfRisk / ev).toFixed(1)}× more. Cutting survival risk early is one of the biggest levers on valuation.
          </p>
          <div className={s.actions}>
            <button type="button" className={s.primary} onClick={reset}>
              Play again
            </button>
            <button
              type="button"
              className={s.secondary}
              onClick={() => {
                setMonth(0);
                setStage("slope");
              }}
            >
              Change the plan
            </button>
          </div>
        </div>
      )}

      <p className={s.foot}>No sound. Keyboard, tap or sliders: every control works on its own.</p>
    </section>
  );
}
