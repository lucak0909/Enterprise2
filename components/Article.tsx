"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Interactive } from "@/lib/game/schema";
import { getProgress, setQuest, updateProgress } from "@/lib/progress";
import { InteractiveView } from "./interactive/InteractiveView";
import { QuickCheck, readQuiz, type QuizQuestion } from "./QuickCheck";
import { AnswerCheck } from "./AnswerCheck";
import { readSpec, type AnswerSpec } from "@/lib/answerCheck";

/** One shared list: a new [] on every render would re-run the slots effect forever, and links would stop working. */
const NO_GAMES: Interactive[] = [];

/**
 * Renders a section's HTML and brings its interactive bits to life:
 * - GFM checklists become tickable, remembered per page in localStorage
 * - the first numbered list in the Exercise (or Practice) section becomes a tickable quest log
 * - ```mermaid blocks are drawn as diagrams in the arcade palette
 * - "Quick check" quizzes get answer buttons (the static list and "Show answer" box stay for no-JS)
 * The HTML comes from our own markdown at build time.
 */
export function Article({
  html,
  pageKey,
  interactives = NO_GAMES,
  checkpoint,
}: {
  html: string;
  pageKey: string;
  interactives?: Interactive[];
  /** Set on topic pages: finishing a game here clears this checkpoint. */
  checkpoint?: { path: string; topic: string };
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [root, setRoot] = useState<HTMLDivElement | null>(null);
  const setRef = useCallback((el: HTMLDivElement | null) => {
    ref.current = el;
    setRoot(el);
  }, []);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const offChecklists = enableChecklists(root, pageKey);
    const offQuests = enableQuestLog(root, pageKey);
    return () => {
      offChecklists();
      offQuests();
    };
  }, [html, pageKey]);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    void renderMermaid(root);
  }, [html]);

  // Games mount into the slots the markdown pipeline left in the HTML.
  const [slots, setSlots] = useState<Array<{ el: HTMLElement; game: Interactive }>>([]);
  useEffect(() => {
    if (!root) return;
    const found = Array.from(root.querySelectorAll<HTMLElement>(".interactive-slot[data-interactive]")).flatMap((el) => {
      const game = interactives.find((g) => g.id === el.dataset.interactive);
      return game ? [{ el, game }] : [];
    });
    setSlots(found);
  }, [root, html, interactives]);

  // Quizzes: read the static HTML, hide it, and mount the button version beside it.
  const [quizzes, setQuizzes] = useState<Array<{ el: HTMLElement; questions: QuizQuestion[] }>>([]);
  useEffect(() => {
    if (!root) return;
    const found = Array.from(root.querySelectorAll<HTMLElement>(".quiz[data-quiz]")).flatMap((quiz) => {
      const questions = readQuiz(quiz);
      if (questions.length === 0) return [];
      let mount = quiz.querySelector<HTMLElement>(":scope > .quiz-mount");
      if (!mount) {
        mount = document.createElement("div");
        mount.className = "quiz-mount";
        quiz.appendChild(mount);
      }
      quiz.classList.add("is-live");
      return [{ el: mount, questions }];
    });
    setQuizzes(found);
  }, [root, html]);

  // Answer boxes: each `<span data-answer>` marker in a worked exercise becomes one, under its question.
  const [answers, setAnswers] = useState<Array<{ el: HTMLElement; spec: AnswerSpec }>>([]);
  useEffect(() => {
    if (!root) return;
    const found = Array.from(root.querySelectorAll<HTMLElement>("span[data-answer]")).flatMap((el) => {
      const spec = readSpec(el);
      if (!spec) return [];
      const li = el.closest("li");
      if (li && el.parentElement !== li) li.appendChild(el);
      el.classList.add("answer-mount");
      return [{ el, spec }];
    });
    setAnswers(found);
  }, [root, html]);

  return (
    <>
      <div ref={setRef} className="prose" dangerouslySetInnerHTML={{ __html: html }} />
      {slots.map(({ el, game }) => createPortal(<InteractiveView game={game} checkpoint={checkpoint} />, el, game.id))}
      {quizzes.map(({ el, questions }, i) => createPortal(<QuickCheck questions={questions} />, el, `quiz-${i}`))}
      {answers.map(({ el, spec }, i) =>
        createPortal(<AnswerCheck spec={spec} />, el, `answer-${i}`),
      )}
    </>
  );
}

function safeGet(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage blocked: the tick lasts for this visit only.
  }
}

function enableChecklists(root: HTMLElement, pageKey: string): () => void {
  const boxes = Array.from(root.querySelectorAll<HTMLInputElement>("li.task-list-item > input[type=checkbox]"));
  const key = (i: number) => `checklist:${pageKey}:${i}`;
  const handlers = boxes.map((box, i) => {
    box.disabled = false;
    const label = box.parentElement?.textContent?.trim();
    if (label) box.setAttribute("aria-label", label);
    box.checked = safeGet(key(i)) === "1";
    const onChange = () => safeSet(key(i), box.checked ? "1" : "0");
    box.addEventListener("change", onChange);
    return () => box.removeEventListener("change", onChange);
  });
  return () => handlers.forEach((off) => off());
}

/**
 * Quest log: the items of the first numbered list in the Exercise or Practice section get a
 * checkbox each (kept inside the <ol>, so it's still a list). Ticks are saved with
 * the rest of the player's progress. A `<!-- no checklist -->` comment under the
 * heading keeps it a plain list (it marks the list `data-checklist="off"`).
 */
function enableQuestLog(root: HTMLElement, pageKey: string): () => void {
  const exercise = Array.from(root.querySelectorAll("h2")).find((h) => /^(exercise|practi[cs]e|put it into practi[cs]e)/i.test(h.textContent?.trim() ?? ""));
  if (!exercise) return () => {};
  let list: HTMLOListElement | null = null;
  for (let el = exercise.nextElementSibling; el && el.tagName !== "H2"; el = el.nextElementSibling) {
    if (el.classList.contains("interactive-slot") || el.classList.contains("quiz") || el.tagName === "FIGURE") continue;
    list = el.tagName === "OL" ? (el as HTMLOListElement) : el.querySelector("ol");
    if (list) break;
  }
  // `<!-- no checklist -->` turns it off. Questions with answer boxes are checked by the
  // boxes, so they don't get tick boxes too.
  if (!list || list.dataset.checklist === "off" || list.querySelector("span[data-answer]")) return () => {};

  const items = Array.from(list.children).filter((li): li is HTMLLIElement => li.tagName === "LI");
  if (!list.dataset.quest) {
    list.dataset.quest = "true";
    list.classList.add("quest-log");
    items.forEach((li) => {
      const label = document.createElement("label");
      label.className = "quest-item";
      const box = document.createElement("input");
      box.type = "checkbox";
      box.className = "quest-box";
      const text = document.createElement("span");
      text.className = "quest-text";
      while (li.firstChild) text.appendChild(li.firstChild);
      label.append(box, text);
      li.appendChild(label);
    });
  }

  const saved = getProgress().quests[pageKey] ?? {};
  const offs = items.map((li, i) => {
    const box = li.querySelector<HTMLInputElement>("input.quest-box");
    if (!box) return () => {};
    box.checked = saved[String(i)] === true;
    li.classList.toggle("is-done", box.checked);
    const onChange = () => {
      li.classList.toggle("is-done", box.checked);
      updateProgress((p) => setQuest(p, pageKey, i, box.checked));
    };
    box.addEventListener("change", onChange);
    return () => box.removeEventListener("change", onChange);
  });
  return () => offs.forEach((off) => off());
}

let mermaidReady: Promise<typeof import("mermaid").default> | undefined;

const MERMAID_COLOURS = {
  darkMode: true,
  fontFamily: "Lexend, system-ui, sans-serif",
  fontSize: "16px",
  background: "#1a1440",
  primaryColor: "#2b1f55",
  primaryTextColor: "#fffdf7",
  primaryBorderColor: "#7a6bd0",
  lineColor: "#b9aee6",
  textColor: "#e9e3ff",
  clusterBkg: "#120c2e",
  clusterBorder: "#7a6bd0",
  edgeLabelBackground: "#1a1440",
  quadrant1Fill: "#17493f",
  quadrant2Fill: "#241c55",
  quadrant3Fill: "#241c55",
  quadrant4Fill: "#5a1c38",
  quadrant1TextFill: "#fffdf7",
  quadrant2TextFill: "#fffdf7",
  quadrant3TextFill: "#fffdf7",
  quadrant4TextFill: "#fffdf7",
  quadrantPointFill: "#f6c46a",
  quadrantPointTextFill: "#fffdf7",
  quadrantXAxisTextFill: "#e9e3ff",
  quadrantYAxisTextFill: "#e9e3ff",
  quadrantTitleFill: "#fffdf7",
  quadrantInternalBorderStrokeFill: "#7a6bd0",
  quadrantExternalBorderStrokeFill: "#7a6bd0",
};

/** Writers pick a highlight for GitHub's white page (`classDef focus fill:...`); swap in the site's. */
function siteHighlight(source: string): string {
  return source.replace(/^(\s*classDef\s+focus)\s.*$/gm, "$1 fill:#f6c46a,stroke:#fff6d0,color:#0b0820,stroke-width:3px;");
}

async function renderMermaid(root: HTMLElement) {
  const blocks = Array.from(root.querySelectorAll<HTMLElement>(".mermaid-diagram:not([data-rendered])"));
  if (blocks.length === 0) return;
  mermaidReady ??= import("mermaid").then(({ default: mermaid }) => {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: "strict",
      look: "classic",
      theme: "base",
      themeVariables: MERMAID_COLOURS,
      // Wide enough for a label under each point
      quadrantChart: { chartWidth: 760, chartHeight: 560, pointLabelFontSize: 15, quadrantLabelFontSize: 17 },
    });
    return mermaid;
  });
  const mermaid = await mermaidReady;
  for (const [i, block] of blocks.entries()) {
    const source = siteHighlight(block.querySelector(".mermaid-src")?.textContent ?? "");
    try {
      const { svg } = await mermaid.render(`mermaid-${Date.now()}-${i}`, source);
      block.innerHTML = svg;
      block.setAttribute("role", "img");
      block.setAttribute("aria-label", "Diagram");
      block.dataset.rendered = "true";
    } catch {
      block.dataset.rendered = "error";
    }
  }
}
