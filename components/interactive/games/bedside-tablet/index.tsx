"use client";

import { useEffect, useRef, useState } from "react";
import { availableChoices, currentScene } from "@/lib/game/engine";
import type { DecisionGame } from "@/lib/game/schema";
import type { DeviceProps } from "../../InteractiveView";
import { badCalls, checkChoices, goodCalls, moveOn, pickRole, startRun, type Call, type Run } from "./logic";
import s from "./bedside-tablet.module.css";

const ART = "/pixel/games/bedside-tablet";

/** A symbol for each category of patient information, by choice id. */
const CATEGORY_SYMBOL: Record<string, string> = {
  name: "bt-bed",
  allergies: "bt-allergy",
  diet: "bt-meal",
  mobility: "bt-mobility",
  conditions: "bt-chart",
  medications: "bt-pill",
  "next-of-kin": "bt-kin",
};

/** "Activity 1: Who Should Have Access?" -> "Who Should Have Access?" */
const shortTitle = (title: string) => title.replace(/^activity\s*\d+\s*:\s*/i, "");

function Sym({ name }: { name?: string }) {
  if (!name) return null;
  return <img className={`pixelated ${s.sym}`} src={`/pixel/symbols/${name}.svg`} width={32} height={32} alt="" />;
}

function Counters({ good, bad }: { good: number; bad: number }) {
  return (
    <dl className={s.counters}>
      <div className={s.good}>
        <dt>Good calls</dt>
        <dd>{good}</dd>
      </div>
      <div className={s.bad}>
        <dt>Bad calls</dt>
        <dd>{bad}</dd>
      </div>
    </dl>
  );
}

function RoleCard({
  id,
  label,
  picked,
  tried,
  disabled,
  onPick,
}: {
  id: string;
  label: string;
  picked: boolean;
  tried: boolean;
  disabled: boolean;
  onPick: () => void;
}) {
  return (
    <li>
      <button type="button" className={s.role} aria-pressed={picked} disabled={disabled} onClick={onPick}>
        <span className={s.portrait}>
          <img className="pixelated" src={`${ART}/portrait-${id}.png`} width={48} height={48} alt="" />
        </span>
        <span className={s.roleLabel}>{label}</span>
        {tried && !picked ? <span className={s.tried}>Tried</span> : null}
      </button>
    </li>
  );
}

function CallCard({ call }: { call: Call }) {
  return (
    <li className={`${s.section} ${s.call} ${call.good ? s.isGood : s.isBad}`}>
      <Sym name={CATEGORY_SYMBOL[call.id]} />
      <div className={s.callText}>
        <p className={s.sectionLabel}>
          {call.label}
          <span className={s.badge}>{call.good ? "Good call" : "Bad call"}</span>
        </p>
        <p className={s.verdict}>{call.verdict}.</p>
        {call.feedback ? <p>{call.feedback}</p> : null}
      </div>
    </li>
  );
}

/**
 * The Bedside Tablet: a patient's bedside tablet in a Geneva ward at night. Choose who is looking at
 * it, choose which sections of the (fictional) record they should see, and check: each section gets a
 * good or bad call and the reason. Good and Bad Calls carry over from role to role; Play again starts
 * from the first screen. The scenes, roles, categories and feedback are the topic's YAML, played by
 * the engine (lib/game/engine.ts); logic.ts keeps the counts.
 */
export default function BedsideTablet({ game: raw, onComplete }: DeviceProps) {
  const game = raw as DecisionGame;
  const [run, setRun] = useState<Run | null>(null);
  const [ticked, setTicked] = useState<string[]>([]);
  const [said, setSaid] = useState("");
  const device = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  const roleScene = game.scenes.find((sc) => sc.id === game.start);
  const roles = roleScene?.kind === "choice" ? roleScene.choices : [];
  const accessScene = game.scenes.find((sc) => sc.kind === "multi");
  const categories = accessScene?.kind === "multi" ? accessScene.choices : [];
  const roleLabel = (id: string | null) => roles.find((r) => r.id === id)?.label ?? "";

  const scene = run ? currentScene(game, run.state) : null;
  const ending = run?.state.ending ? game.endings.find((e) => e.id === run.state.ending) : undefined;
  const good = run ? goodCalls(game, run) : 0;
  const bad = run ? badCalls(game, run) : 0;
  const step = !run ? "intro" : ending ? "end" : run.calls ? "feedback" : (scene?.kind ?? "intro");

  // Each new screen: focus its heading, and bring the tablet back into view if it has scrolled away.
  const turn = run ? `${step}:${run.checked}:${run.role ?? ""}` : "";
  useEffect(() => {
    if (!turn) return;
    heading.current?.focus({ preventScroll: true });
    const top = device.current?.getBoundingClientRect().top ?? 0;
    if (top < -40 || top > window.innerHeight * 0.6) device.current?.scrollIntoView({ block: "start" });
  }, [turn]);

  const begin = () => {
    setRun(startRun(game));
    setTicked([]);
    setSaid("");
  };
  const restart = () => {
    setRun(null);
    setTicked([]);
    setSaid("");
    // Back to the very first screen; put focus on its start button so the keyboard isn't lost.
    requestAnimationFrame(() => device.current?.querySelector<HTMLButtonElement>("[data-start]")?.focus());
  };
  const choose = (role: string) => {
    if (!run) return;
    setRun(pickRole(game, run, role));
    setTicked([]);
    setSaid("");
  };
  const submit = () => {
    if (!run) return;
    const next = checkChoices(game, run, ticked);
    const roundGood = next.calls?.filter((c) => c.good).length ?? 0;
    const roundBad = (next.calls?.length ?? 0) - roundGood;
    setRun(next);
    setSaid(
      `${roleLabel(run.role)}: ${roundGood} good ${roundGood === 1 ? "call" : "calls"} and ${roundBad} bad ${roundBad === 1 ? "call" : "calls"}. ` +
        `Totals: ${goodCalls(game, next)} good, ${badCalls(game, next)} bad.`,
    );
  };
  const next = (choiceId: string) => {
    if (!run) return;
    const moved = moveOn(game, run, choiceId);
    setRun(moved);
    setTicked([]);
    setSaid("");
    if (moved.state.ending) onComplete();
  };

  const wardPicture = run?.role && !ending ? `ward-${run.role}` : "ward";
  const wardAlt = run?.role && !ending ? `A hospital bed at night, with the ${roleLabel(run.role).toLowerCase()} at the bedside.` : "A hospital bed at night.";

  let body;
  if (!run) {
    body = (
      <div className={s.intro}>
        {game.intro.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <button type="button" className={s.primary} data-start onClick={begin}>
          {game.startLabel}
        </button>
      </div>
    );
  } else if (ending) {
    body = (
      <div className={s.intro}>
        <h4 ref={heading} tabIndex={-1} className={s.heading}>
          {ending.title}
        </h4>
        {ending.text.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <p className={s.final}>
          You made {good} good {good === 1 ? "call" : "calls"} and {bad} bad {bad === 1 ? "call" : "calls"} across{" "}
          {run.tried.length} {run.tried.length === 1 ? "role" : "roles"}.
        </p>
        <button type="button" className={s.primary} onClick={restart}>
          Play again
        </button>
      </div>
    );
  } else if (scene) {
    const picking = step === "choice";
    const feedback = step === "feedback" && run.calls;
    body = (
      <>
        <section className={s.panel} aria-labelledby="bt-roles">
          {picking ? (
            <h4 id="bt-roles" ref={heading} tabIndex={-1} className={s.heading}>
              {scene.title}
            </h4>
          ) : (
            <p id="bt-roles" className={s.panelTitle}>
              {roleScene?.title}
            </p>
          )}
          <ul className={s.roles} role="list">
            {roles.map((r) => (
              <RoleCard
                key={r.id}
                id={r.id}
                label={r.label}
                picked={run.role === r.id}
                tried={run.tried.includes(r.id)}
                disabled={!picking}
                onPick={() => choose(r.id)}
              />
            ))}
          </ul>
        </section>

        <section className={s.panel} aria-labelledby="bt-record">
          {step === "multi" ? (
            <>
              <h4 id="bt-record" ref={heading} tabIndex={-1} className={s.heading}>
                {scene.title}
              </h4>
              {scene.body.map((p) => (
                <p key={p} className={s.hint}>
                  {p}
                </p>
              ))}
            </>
          ) : feedback ? (
            <h4 id="bt-record" ref={heading} tabIndex={-1} className={s.heading}>
              {roleLabel(run.role)}: {feedback.filter((c) => c.good).length} of {feedback.length} good calls
            </h4>
          ) : (
            <p id="bt-record" className={s.panelTitle}>
              {accessScene?.title}
            </p>
          )}

          {step === "multi" ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submit();
              }}
            >
              <fieldset className={s.fields}>
                <legend className="sr-only">{scene.title}</legend>
                <ul className={s.sections} role="list">
                  {categories.map((c) => {
                    const on = ticked.includes(c.id);
                    return (
                      <li key={c.id}>
                        <label className={`${s.section} ${s.pick}`} data-on={on || undefined}>
                          <input
                            type="checkbox"
                            checked={on}
                            onChange={(e) => setTicked((t) => (e.target.checked ? [...t, c.id] : t.filter((x) => x !== c.id)))}
                          />
                          <Sym name={CATEGORY_SYMBOL[c.id]} />
                          <span className={s.sectionLabel}>{c.label}</span>
                          <span className={s.state} aria-hidden="true">
                            {on ? "Shown" : "Hidden"}
                          </span>
                          <span className={s.lines} aria-hidden="true" />
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </fieldset>
              <button type="submit" className={s.primary}>
                {scene.kind === "multi" ? scene.submitLabel : "Check"}
              </button>
            </form>
          ) : feedback ? (
            <ul className={s.sections} role="list">
              {feedback.map((c) => (
                <CallCard key={c.id} call={c} />
              ))}
            </ul>
          ) : (
            <ul className={`${s.sections} ${s.locked}`} role="list">
              {categories.map((c) => (
                <li key={c.id} className={s.section}>
                  <Sym name={CATEGORY_SYMBOL[c.id]} />
                  <span className={s.sectionLabel}>{c.label}</span>
                  <span className={s.lines} aria-hidden="true" />
                </li>
              ))}
            </ul>
          )}
        </section>

        {feedback ? (
          <div className={s.decide}>
            {scene.body.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <div className={s.actions}>
              {availableChoices(game, run.state).map((c, i) => (
                <button key={c.id} type="button" className={i === 0 ? s.primary : s.secondary} onClick={() => next(c.id)}>
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </>
    );
  }

  return (
    <section ref={device} className={s.device} aria-label={game.title}>
      <h3 className="sr-only">{game.title}</h3>
      <div className={s.ward}>
        <img className={`pixelated ${s.wardArt}`} src={`${ART}/${wardPicture}.png`} width={160} height={56} alt={wardAlt} />
      </div>
      <div className={s.tablet}>
        <div className={s.screen}>
          <header className={s.bar}>
            <div className={s.app}>
              <p className={s.appName}>Patient Bedside Tablet</p>
              <p className={s.appTitle}>{shortTitle(game.title)}</p>
            </div>
            <Counters good={good} bad={bad} />
          </header>
          <div className={s.body} data-step={step}>
            {body}
          </div>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {said}
      </p>
    </section>
  );
}
