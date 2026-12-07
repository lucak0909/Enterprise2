"use client";

import { useId, useRef, useState } from "react";

export type QuizQuestion = {
  prompt: string;
  options: Array<{ letter: string; text: string }>;
  answer: string;
  /** Sanitised HTML from our own markdown: the "Show answer" box minus its first line. */
  explanationHtml: string;
};

const OPTION_PREFIX = /^\s*[a-z]\)\s*/i;

/**
 * Read a quiz from the static HTML the markdown pipeline made (see rehypeQuickCheck):
 * `div.quiz-q[data-answer]` > `p.quiz-question`, `ul.quiz-options > li[data-option]`,
 * `details.quiz-answer`.
 */
export function readQuiz(root: HTMLElement): QuizQuestion[] {
  return Array.from(root.querySelectorAll<HTMLElement>(".quiz-q[data-answer]")).map((q) => {
    const details = q.querySelector("details.quiz-answer");
    const body = details ? Array.from(details.children).filter((c) => c.tagName !== "SUMMARY") : [];
    return {
      prompt: q.querySelector(".quiz-question")?.textContent?.trim() ?? "",
      options: Array.from(q.querySelectorAll<HTMLElement>("li[data-option]")).map((li) => ({
        letter: li.dataset.option ?? "",
        text: (li.textContent ?? "").replace(OPTION_PREFIX, "").trim(),
      })),
      answer: q.dataset.answer ?? "",
      explanationHtml: body
        .slice(1)
        .map((c) => c.outerHTML)
        .join(""),
    };
  });
}

export function QuickCheck({ questions }: { questions: QuizQuestion[] }) {
  const [picks, setPicks] = useState<Record<number, string>>({});
  const firstButton = useRef<HTMLButtonElement>(null);
  const baseId = useId();

  const answered = Object.keys(picks).length;
  const score = questions.filter((q, i) => picks[i] === q.answer).length;
  const done = answered === questions.length;

  const pick = (i: number, letter: string) => {
    if (picks[i] !== undefined) return;
    setPicks((p) => ({ ...p, [i]: letter }));
  };

  const tryAgain = () => {
    setPicks({});
    firstButton.current?.focus();
  };

  return (
    <div className="quiz-live">
      <p className="quiz-score">
        Score: <strong>{score}</strong> / {questions.length}
        <span className="quiz-score-sub">
          {" "}
          ({answered} of {questions.length} answered)
        </span>
      </p>

      {questions.map((q, i) => {
        const picked = picks[i];
        const locked = picked !== undefined;
        const right = picked === q.answer;
        const promptId = `${baseId}-q${i}`;
        const correct = q.options.find((o) => o.letter === q.answer);
        return (
          <div key={promptId} className="quiz-item" role="group" aria-labelledby={promptId}>
            <p id={promptId} className="quiz-prompt">
              {q.prompt}
            </p>
            <ul className="quiz-buttons">
              {q.options.map((o, k) => {
                const isPick = picked === o.letter;
                const isAnswer = o.letter === q.answer;
                const state = !locked ? "" : isAnswer ? "is-right" : isPick ? "is-wrong" : "is-other";
                return (
                  <li key={o.letter}>
                    <button
                      ref={i === 0 && k === 0 ? firstButton : undefined}
                      type="button"
                      className={state || undefined}
                      aria-disabled={locked || undefined}
                      onClick={() => pick(i, o.letter)}
                    >
                      <span className="quiz-letter">{o.letter})</span>
                      <span className="quiz-text">{o.text}</span>
                      {locked && isPick && (
                        <span className="quiz-tag">
                          <span aria-hidden="true">{right ? "✓" : "✗"}</span> {right ? "Correct" : "Not quite"}
                          <span className="sr-only">: your answer</span>
                        </span>
                      )}
                      {locked && !isPick && isAnswer && (
                        <span className="quiz-tag">
                          <span aria-hidden="true">✓</span> Correct answer
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="quiz-feedback" aria-live="polite">
              {locked && (
                <>
                  <p className={`quiz-verdict ${right ? "is-right" : "is-wrong"}`}>
                    <span aria-hidden="true">{right ? "✓ " : "✗ "}</span>
                    <strong>{right ? "Correct." : "Not quite."}</strong>
                    {!right && correct && (
                      <>
                        {" "}
                        The answer is {correct.letter}) {correct.text}.
                      </>
                    )}
                  </p>
                  <div dangerouslySetInnerHTML={{ __html: q.explanationHtml }} />
                </>
              )}
            </div>
          </div>
        );
      })}

      <div className="quiz-end" aria-live="polite">
        {done && (
          <p className="quiz-final">
            You got {score} of {questions.length}.
          </p>
        )}
      </div>
      {done && (
        <button type="button" className="quiz-again" onClick={tryAgain}>
          Try again
        </button>
      )}
    </div>
  );
}
