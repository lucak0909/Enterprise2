"use client";

import { useId, useState, type FormEvent } from "react";
import { isCorrect, showAnswer, type AnswerSpec } from "@/lib/answerCheck";

/** After this many wrong tries, the answer is shown. */
const TRIES = 2;

/**
 * One answer box under a worked-exercise question: type (or pick) an answer, check it, and
 * see whether it's right. Calls onCorrect once, when it's right.
 */
export function AnswerCheck({ spec, onCorrect }: { spec: AnswerSpec; onCorrect?: () => void }) {
  const id = useId();
  const [value, setValue] = useState("");
  const [wrong, setWrong] = useState(0);
  const [right, setRight] = useState(false);
  const [last, setLast] = useState<string | null>(null);

  const check = (answer: string) => {
    if (right || !answer.trim()) return;
    setLast(answer);
    if (isCorrect(answer, spec)) {
      setRight(true);
      onCorrect?.();
    } else {
      setWrong((n) => n + 1);
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    check(value);
  };

  const status = right
    ? "Correct."
    : wrong === 0
      ? ""
      : wrong < TRIES
        ? "Not quite. Check your working and try again."
        : `Not quite. The answer is ${showAnswer(spec)}: the worked solutions below show how.`;

  return (
    <span className="answer-check" data-state={right ? "right" : wrong ? "wrong" : undefined}>
      {spec.choices ? (
        <span className="answer-choices" role="group" aria-label="Your answer">
          {spec.choices.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={last === c}
              aria-disabled={right || undefined}
              className={last === c ? (right ? "is-right" : "is-wrong") : undefined}
              onClick={() => check(c)}
            >
              {c}
            </button>
          ))}
        </span>
      ) : (
        <form className="answer-form" onSubmit={submit}>
          <span className="answer-field">
            <input
              id={id}
              aria-label="Your answer"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              spellCheck={false}
              placeholder={spec.unit === "%" ? "e.g. 12.5%" : spec.unit === "$" ? "e.g. $1.2M" : "Your answer"}
              value={value}
              readOnly={right}
              onChange={(e) => setValue(e.target.value)}
            />
          </span>
          <button type="submit" disabled={right}>
            Check
          </button>
        </form>
      )}
      <span className="answer-status" role="status">
        {status}
      </span>
    </span>
  );
}
