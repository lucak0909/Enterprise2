"use client";

import { useEffect, useRef, useState } from "react";
import {
  AUDIT_NOTE,
  BUDGET,
  CHEAPEST_FULL,
  CHEAPEST_FULL_NAMES,
  CONTROLS,
  INCIDENTS,
  canAfford,
  caughtCount,
  cost,
  isPerfect,
  playYear,
  pointsLeft,
  type ControlId,
} from "./protectTheCharity.data";

type Screen = "pick" | "results";

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

function scoreMessage(picks: readonly ControlId[]): string {
  const caught = caughtCount(picks);
  const total = INCIDENTS.length;
  if (isPerfect(picks)) return "A clean year. Three small controls did all the work.";
  if (caught === total) return `You caught everything, but spent ${cost(picks)} points doing it.`;
  if (caught >= 3) return `${total - caught === 1 ? "One incident" : "Two incidents"} got through. Look at which controls would have caught them.`;
  return "Most of the year's incidents went unnoticed. Look at which controls would have caught them.";
}

export default function ProtectTheCharityGame({ onComplete }: { onComplete?: () => void }) {
  const [picks, setPicks] = useState<ControlId[]>([]);
  const [screen, setScreen] = useState<Screen>("pick");
  const pickHeading = useRef<HTMLHeadingElement>(null);
  const resultsHeading = useRef<HTMLHeadingElement>(null);
  // Move focus only after the player switches screens, never on first load.
  const switched = useRef(false);

  useEffect(() => {
    if (!switched.current) return;
    (screen === "pick" ? pickHeading : resultsHeading).current?.focus();
  }, [screen]);

  const left = pointsLeft(picks);

  const toggle = (id: ControlId, checked: boolean) => {
    if (checked && !canAfford(picks, id)) return;
    setPicks((p) => (checked ? [...p, id] : p.filter((x) => x !== id)));
  };

  const startYear = () => {
    switched.current = true;
    setScreen("results");
    onComplete?.();
  };

  const tryAgain = () => {
    switched.current = true;
    setScreen("pick");
  };

  if (screen === "pick") {
    return (
      <div className="game-scene ptc">
        <p className="game-stage">Step 1 of 2</p>
        <h4 ref={pickHeading} tabIndex={-1}>
          Pick your controls
        </h4>
        <p>
          You are the only software engineer at Harbour Light, a fictional Dublin charity with 30 staff. The board gives
          you {BUDGET} points to spend on controls for the coming year. They cost 18 in total, so choose carefully.
        </p>

        <p className="ptc-points" aria-live="polite">
          Points left: <strong>{left}</strong> / {BUDGET}
        </p>

        <fieldset className="game-options">
          <legend className="sr-only">Controls to buy (you have {BUDGET} points)</legend>
          {CONTROLS.map((c) => {
            const ticked = picks.includes(c.id);
            const blocked = !ticked && !canAfford(picks, c.id);
            const reasonId = `ptc-reason-${c.id}`;
            return (
              <label key={c.id} className={blocked ? "is-blocked" : undefined}>
                <input
                  type="checkbox"
                  checked={ticked}
                  aria-disabled={blocked || undefined}
                  aria-describedby={blocked ? reasonId : undefined}
                  onChange={(e) => toggle(c.id, e.target.checked)}
                />
                <span className="ptc-control">
                  <span>{c.label}</span>
                  <span className="ptc-cost">
                    {c.cost} {c.cost === 1 ? "point" : "points"}
                  </span>
                  {blocked && (
                    <span id={reasonId} className="ptc-reason">
                      Can&apos;t afford: costs {c.cost}, you have {left} left.
                    </span>
                  )}
                </span>
              </label>
            );
          })}
        </fieldset>

        <button type="button" className="game-primary" onClick={startYear}>
          Start the year
        </button>
      </div>
    );
  }

  const results = playYear(picks);
  const caught = results.filter((r) => r.caught).length;
  const spent = cost(picks);
  const chosen = CONTROLS.filter((c) => picks.includes(c.id));

  return (
    <div className="game-ending ptc">
      <p className="game-stage">Step 2 of 2: the year</p>
      <h4 ref={resultsHeading} tabIndex={-1}>
        {caught} of {INCIDENTS.length} caught
      </h4>

      <ul className="game-outcomes">
        {results.map((r, i) => (
          <li key={r.incident.short}>
            <strong className={`game-verdict ${r.caught ? "is-pass" : "is-fail"}`}>{r.caught ? "CAUGHT" : "MISSED"}</strong>
            <span>
              <strong>
                {i + 1}. {r.incident.short}.
              </strong>{" "}
              {r.incident.text}
              <br />
              <span className="ptc-line">
                {r.caughtWith
                  ? `Caught by your ${lowerFirst(r.caughtWith.name)}.`
                  : `Would have been caught by: ${lowerFirst(r.incident.caughtBy)}.`}
              </span>
            </span>
          </li>
        ))}
      </ul>

      <h5>Your controls</h5>
      {chosen.length > 0 ? (
        <ul className="ptc-chosen">
          {chosen.map((c) => (
            <li key={c.id}>
              {c.label} ({c.cost} {c.cost === 1 ? "point" : "points"})
            </li>
          ))}
        </ul>
      ) : (
        <p>You didn&apos;t buy any controls.</p>
      )}
      <p>
        Points spent: <strong>{spent}</strong> / {BUDGET}
      </p>

      <div className="game-feedback">
        <p>{scoreMessage(picks)}</p>
        {!isPerfect(picks) && (
          <p>
            The cheapest way to catch all five is {CHEAPEST_FULL_NAMES}: {cost(CHEAPEST_FULL)} points.
          </p>
        )}
        {picks.includes("external-audit") && <p>{AUDIT_NOTE}</p>}
      </div>

      <button type="button" className="game-secondary" onClick={tryAgain}>
        Try again
      </button>
    </div>
  );
}
