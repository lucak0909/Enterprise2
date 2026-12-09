import type { Element, ElementContent, Root, RootContent } from "hast";
import { toString } from "hast-util-to-string";
import { SKIP, visit } from "unist-util-visit";
import type { VFile } from "vfile";
import { renderFigure, symbol } from "../figures/render";
import { restoreCurrency } from "./currency";

export interface TocItem {
  depth: 2 | 3;
  id: string;
  text: string;
}

const INTERACTIVE_MARKER = /^\s*interactive:\s*([\w-]+)\s*$/;

function el(
  tagName: string,
  properties: Element["properties"],
  children: ElementContent[] = [],
): Element {
  return { type: "element", tagName, properties, children };
}

function isHeading(node: RootContent | undefined): node is Element {
  return node?.type === "element" && /^h[1-6]$/.test(node.tagName);
}

function headingLevel(node: Element): number {
  return Number(node.tagName.slice(1));
}

function isBlank(node: RootContent): boolean {
  return node.type === "text" && node.value.trim() === "";
}

/** `> **Final edit:** ...` blockquotes are notes for the web team, not content. */
function isFinalEditNote(node: Element): boolean {
  if (node.tagName !== "blockquote") return false;
  const firstPara = node.children.find((c) => c.type === "element");
  if (firstPara?.type !== "element" || firstPara.tagName !== "p") return false;
  const firstInline = firstPara.children.find((c) => !(c.type === "text" && !c.value.trim()));
  return (
    firstInline?.type === "element" &&
    firstInline.tagName === "strong" &&
    /^final edit/i.test(toString(firstInline).trim())
  );
}

const NO_CHECKLIST = /^\s*no checklist\s*$/i;

/**
 * Marks the first numbered list after `at` (up to the next `##`) so the page
 * doesn't turn it into a checklist (`enableQuestLog` in components/Article.tsx).
 */
function markNoChecklist(siblings: Array<RootContent | ElementContent>, at: number): void {
  for (const node of siblings.slice(at + 1)) {
    if (node.type !== "element") continue;
    if (/^h[12]$/.test(node.tagName)) return;
    let list: Element | undefined;
    visit(node, "element", (child) => {
      if (child.tagName !== "ol") return undefined;
      list = child;
      return false;
    });
    if (list) {
      list.properties.dataChecklist = "off";
      return;
    }
  }
}

/**
 * HTML comments and "Final edit" blockquotes are notes for the team, not
 * content, so they are removed.
 * `<!-- interactive: id -->` comments become mount points for interactives.
 * `<!-- no checklist -->` under a heading keeps the section's numbered list a
 * plain list.
 */
export function rehypeStripNotes() {
  return (tree: Root) => {
    visit(tree, (node, index, parent) => {
      if (!parent || index === undefined) return;

      if (node.type === "comment") {
        if (NO_CHECKLIST.test(node.value)) markNoChecklist(parent.children, index);
        const marker = INTERACTIVE_MARKER.exec(node.value);
        if (marker) {
          parent.children[index] = el("div", {
            className: ["interactive-slot"],
            dataInteractive: marker[1],
          });
          return SKIP;
        }
        parent.children.splice(index, 1);
        return [SKIP, index];
      }

      if (node.type === "element" && isFinalEditNote(node)) {
        parent.children.splice(index, 1);
        return [SKIP, index];
      }
      return undefined;
    });
  };
}

const SPEC_HEADING = /^interactive element/i;
const END_HEADINGS = /^(additional resources|go deeper|further reading|references)/i;

function slot(id: string): Element {
  return el("div", { className: ["interactive-slot"], dataInteractive: id });
}

/**
 * Put built games on the page.
 * - `<!-- interactive: id -->` markers are already slots (see rehypeStripNotes).
 * - Any other game for the page replaces the body of its "Interactive
 *   Element" section: the writer's spec is dropped, and the heading becomes
 *   "Try it: <game>".
 * - With no such section, games go in a "Try it" section before the
 *   resources/references at the end.
 */
export function rehypeInteractives(options: { games: Array<{ id: string; title: string }> }) {
  return (tree: Root) => {
    if (options.games.length === 0) return;
    const placed = new Set<string>();
    visit(tree, "element", (node) => {
      const id = node.properties.dataInteractive;
      if (typeof id === "string") placed.add(id);
    });
    const games = options.games.filter((g) => !placed.has(g.id));
    if (games.length === 0) return;

    const kids = tree.children;
    const heading = (title: string): Element =>
      el("h2", {}, [{ type: "text", value: title }]);
    const title = games.length === 1 ? `Try it: ${(games[0] as { title: string }).title}` : "Try it";
    const at = kids.findIndex((n) => n.type === "element" && n.tagName === "h2" && SPEC_HEADING.test(toString(n).trim()));

    if (at === -1) {
      let end = kids.findIndex((n) => n.type === "element" && n.tagName === "h2" && END_HEADINGS.test(toString(n).trim()));
      if (end === -1) end = kids.length;
      kids.splice(end, 0, heading(title), ...games.map((g) => slot(g.id)));
      return;
    }

    let stop = at + 1;
    while (stop < kids.length && !(kids[stop]?.type === "element" && (kids[stop] as Element).tagName === "h2")) stop++;
    kids.splice(at, stop - at, heading(title), ...games.map((g) => slot(g.id)));
  };
}

/** Put back the `$` signs that `maskCurrency` hid from the math parser. */
export function rehypeRestoreCurrency() {
  return (tree: Root) => {
    visit(tree, "text", (node) => {
      node.value = restoreCurrency(node.value);
    });
  };
}

/**
 * Reader view: drop headings whose section has nothing under it (e.g. an
 * unfilled template "Interactive Element (optional)" once its comment is gone).
 * Walks backwards so a parent heading whose only children were empty
 * subheadings is removed too.
 */
export function rehypeDropEmptySections() {
  return (tree: Root) => {
    const kids = tree.children;
    for (let i = kids.length - 1; i >= 0; i--) {
      const node = kids[i];
      if (!isHeading(node) || node.tagName === "h1") continue;
      let j = i + 1;
      while (j < kids.length && isBlank(kids[j] as RootContent)) j++;
      const next = kids[j];
      if (next === undefined || (isHeading(next) && headingLevel(next) <= headingLevel(node))) {
        kids.splice(i, j - i);
      }
    }
  };
}

function normalise(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

/** The page renders the title as its own h1, so drop a matching leading h1 in the body. */
export function rehypeDropLeadingTitle(options: { title?: string }) {
  return (tree: Root) => {
    if (!options.title) return;
    const idx = tree.children.findIndex((c) => c.type === "element");
    const first = tree.children[idx];
    if (first?.type === "element" && first.tagName === "h1") {
      if (normalise(toString(first)) === normalise(options.title)) {
        tree.children.splice(idx, 1);
      }
    }
  };
}

/** ```mermaid blocks become a container the client-side Mermaid component renders. */
export function rehypeMermaid() {
  return (tree: Root) => {
    visit(tree, "element", (node, index, parent) => {
      if (!parent || index === undefined || node.tagName !== "pre") return;
      const code = node.children.find((c): c is Element => c.type === "element");
      const classes = code?.properties?.className;
      if (!code || !Array.isArray(classes) || !classes.includes("language-mermaid")) return;
      parent.children[index] = el("div", { className: ["mermaid-diagram"] }, [
        el("pre", { className: ["mermaid-src"] }, [{ type: "text", value: toString(code) }]),
      ]);
      return SKIP;
    });
  };
}

/** ```figure blocks (YAML, see lib/figures) become pixel-styled figures. Runs after sanitising. */
export function rehypeFigures() {
  return (tree: Root) => {
    visit(tree, "element", (node, index, parent) => {
      if (!parent || index === undefined || node.tagName !== "pre") return;
      const code = node.children.find((c): c is Element => c.type === "element");
      const classes = code?.properties?.className;
      if (!code || !Array.isArray(classes) || !classes.includes("language-figure")) return;
      parent.children[index] = renderFigure(toString(code));
      return SKIP;
    });
  };
}

/** Emojis and the site's own pixel symbol for each: [symbol, what a screen reader says]. */
const EMOJI: Record<string, [string, string]> = {
  "✅": ["tick", "Yes"], "✔": ["tick", "Yes"], "☑": ["tick", "Yes"],
  "❌": ["cross", "No"], "✖": ["cross", "No"],
  "⚠": ["warn", "Warning"], "⚡": ["bolt", ""], "❤": ["heart", ""],
  "🎯": ["target", ""], "💰": ["coin", ""], "📈": ["bars", ""], "📊": ["bars", ""],
  "📞": ["phone", ""], "📦": ["parcel", ""], "🛡": ["shield", ""], "🔧": ["spanner", ""],
  "💎": ["gem", ""], "🏁": ["flag", ""], "🐛": ["bug", ""], "📅": ["calendar", ""], "📚": ["books", ""], "💬": ["talk", ""],
};
const EMOJI_RE = new RegExp(`(${Object.keys(EMOJI).join("|")})\\uFE0F?`, "u");

/** Emojis look different on every device, so the ones writers use become the site's symbols. */
export function rehypeEmojis() {
  return (tree: Root) => {
    visit(tree, "text", (node, index, parent) => {
      if (!parent || index === undefined || !EMOJI_RE.test(node.value)) return;
      if (parent.type === "element" && (parent.tagName === "code" || parent.tagName === "pre")) return;
      // split() with a capture group: text, emoji, text, emoji, ...
      const parts = node.value.split(EMOJI_RE).flatMap((part, i): ElementContent[] => {
        if (i % 2 === 0) return part ? [{ type: "text", value: part }] : [];
        const [name, alt] = EMOJI[part] as [string, string];
        return [symbol(name, alt, "sym-inline")];
      });
      parent.children.splice(index, 1, ...parts);
      return [SKIP, index + parts.length];
    });
  };
}

/**
 * On a phone each table row becomes a card, so every cell carries its column's heading. The roles
 * keep it a table for screen readers, which browsers otherwise drop once the CSS changes `display`.
 */
function labelCells(table: Element) {
  const headings: string[] = [];
  visit(table, "element", (node) => {
    if (node.tagName === "th") headings.push(toString(node).trim());
    if (node.tagName === "thead" || node.tagName === "tbody") node.properties.role = "rowgroup";
    if (node.tagName !== "tr") return;
    node.properties.role = "row";
    const cells = node.children.filter((c): c is Element => c.type === "element");
    cells.forEach((cell, i) => {
      cell.properties.role = cell.tagName === "th" ? "columnheader" : "cell";
      if (cell.tagName === "td" && headings[i]) cell.properties.dataLabel = headings[i];
    });
  });
  table.properties.role = "table";
}

const QUIZ_HEADING = /^quick check$/i;
const OPTION_PREFIX = /^\s*([a-z])\)\s*/i;
const ANSWER_LINE = /^\s*answer:\s*([a-z])\)/i;

function isElement(node: RootContent | ElementContent | undefined, tag?: string): node is Element {
  return node?.type === "element" && (tag === undefined || node.tagName === tag);
}

/** `**1. Question?**`: a paragraph whose only content is bold text. */
function isQuestion(node: RootContent | undefined): node is Element {
  if (!isElement(node, "p")) return false;
  const kids = node.children.filter((c) => !(c.type === "text" && !c.value.trim()));
  return kids.length === 1 && isElement(kids[0], "strong");
}

function addClass(node: Element, name: string): void {
  const current = node.properties.className;
  node.properties.className = [...(Array.isArray(current) ? current : []), name] as string[];
}

/**
 * A "### Quick check" section becomes a multiple-choice quiz. Written like this,
 * it still reads as a normal list with a "Show answer" box when JavaScript is off:
 *
 *   **1. Question?**
 *
 *   - a) Option
 *   - b) Option
 *
 *   <details><summary>Show answer</summary>
 *
 *   **Answer: b)** The right option.
 *
 *   Why it's right.
 *
 *   </details>
 *
 * The section is wrapped in `div.quiz[data-quiz]`, each question in
 * `div.quiz-q[data-answer]`, and each option gets `data-option`. The client
 * (components/QuickCheck.tsx) turns that into answer buttons. If any question
 * doesn't follow the pattern, the section is left as plain content.
 */
export function rehypeQuickCheck() {
  return (tree: Root) => {
    const kids = tree.children;
    for (let i = 0; i < kids.length; i++) {
      const heading = kids[i];
      if (!isHeading(heading) || !QUIZ_HEADING.test(toString(heading).trim())) continue;
      let end = i + 1;
      while (end < kids.length && !(isHeading(kids[end]) && headingLevel(kids[end] as Element) <= headingLevel(heading))) end++;
      const body = kids.slice(i + 1, end).filter((n) => !isBlank(n));

      const intro: RootContent[] = [];
      const questions: Element[] = [];
      let ok = true;
      let j = 0;
      while (j < body.length && !isQuestion(body[j])) intro.push(body[j++] as RootContent);
      while (j < body.length) {
        const [q, list, details] = [body[j], body[j + 1], body[j + 2]];
        if (!isQuestion(q) || !isElement(list, "ul") || !isElement(details, "details")) {
          ok = false;
          break;
        }
        const items = list.children.filter((c): c is Element => isElement(c, "li"));
        const letters = items.map((li) => OPTION_PREFIX.exec(toString(li))?.[1]?.toLowerCase());
        const answerPara = details.children.find((c): c is Element => isElement(c, "p"));
        const answer = answerPara ? ANSWER_LINE.exec(toString(answerPara))?.[1]?.toLowerCase() : undefined;
        if (letters.some((l) => !l) || !answer || !letters.includes(answer)) {
          ok = false;
          break;
        }
        items.forEach((li, k) => {
          li.properties.dataOption = letters[k];
        });
        addClass(q, "quiz-question");
        addClass(list, "quiz-options");
        addClass(details, "quiz-answer");
        questions.push(el("div", { className: ["quiz-q"], dataAnswer: answer }, [q, list, details]));
        j += 3;
      }
      if (!ok || questions.length === 0) continue;

      const wrapper = el("div", { className: ["quiz"], dataQuiz: "" }, [
        ...(intro as ElementContent[]),
        ...questions,
      ]);
      kids.splice(i + 1, end - (i + 1), wrapper);
    }
  };
}

/** External links open in a new tab and say so. Wide tables get a scroll wrapper. */
export function rehypeLinksAndTables() {
  return (tree: Root) => {
    visit(tree, "element", (node) => {
      if (node.tagName !== "a" || typeof node.properties.href !== "string") return;
      if (!/^https?:\/\//.test(node.properties.href)) return;
      node.properties.target = "_blank";
      node.properties.rel = ["noopener", "noreferrer"];
      node.children.push(
        el("span", { className: ["ext"], ariaHidden: "true" }, []),
        el("span", { className: ["sr-only"] }, [{ type: "text", value: " (opens in a new tab)" }]),
      );
      return SKIP;
    });
    visit(tree, "element", (node, index, parent) => {
      if (node.tagName !== "table" || !parent || index === undefined) return;
      labelCells(node);
      parent.children[index] = el("div", { className: ["table-wrap"] }, [node]);
      return SKIP;
    });
  };
}

/** `[3]` or `[3, Art. 4(11)]`: an IEEE citation, with an optional pinpoint (article, page). */
const CITATION = /(?<![,;])\s?\[(\d+)(?:,\s*([^\]]+))?\]/g;
const REFERENCES_HEADING = /^references$/i;

/**
 * IEEE-style references. In body text and figures, `[n]` and `[n, pinpoint]` become
 * superscript links to entry n of the numbered list under the "References" heading,
 * which gets ids `src-1`, `src-2`, ... (the same look as the path home pages' sources).
 */
export function rehypeCitations() {
  return (tree: Root) => {
    const kids = tree.children;
    const at = kids.findIndex((n) => isHeading(n as RootContent) && REFERENCES_HEADING.test(toString(n as Element).trim()));
    if (at !== -1) {
      const level = headingLevel(kids[at] as Element);
      for (const node of kids.slice(at + 1)) {
        if (isHeading(node) && headingLevel(node) <= level) break;
        if (!isElement(node, "ol")) continue;
        addClass(node, "sources");
        const start = Number(node.properties.start ?? 1);
        node.children.filter((c): c is Element => isElement(c, "li")).forEach((li, i) => {
          li.properties.id = `src-${start + i}`;
        });
        break;
      }
    }

    visit(tree, "text", (node, index, parent) => {
      if (!parent || index === undefined || parent.type !== "element") return;
      if (["a", "code", "pre"].includes(parent.tagName)) return;
      if (!node.value.includes("[")) return;
      const matches = [...node.value.matchAll(CITATION)];
      if (matches.length === 0) return;
      const parts: ElementContent[] = [];
      let last = 0;
      for (const m of matches) {
        if (m.index > last) parts.push({ type: "text", value: node.value.slice(last, m.index) });
        const [n, pin] = [m[1] as string, m[2]?.trim()];
        const label = pin ? `${n}, ${pin}` : n;
        parts.push(el("sup", { className: ["cite"] }, [
          el("a", { href: `#src-${n}`, ariaLabel: pin ? `Source ${n}, ${pin}` : `Source ${n}` }, [{ type: "text", value: `[${label}]` }]),
        ]));
        last = m.index + m[0].length;
      }
      if (last < node.value.length) parts.push({ type: "text", value: node.value.slice(last) });
      parent.children.splice(index, 1, ...parts);
      return [SKIP, index + parts.length];
    });
  };
}

/** Collect h2/h3 headings for the "On this page" list, and flag empty pages. */
export function rehypeCollectToc() {
  return (tree: Root, file: VFile) => {
    const toc: TocItem[] = [];
    visit(tree, "element", (node) => {
      if ((node.tagName === "h2" || node.tagName === "h3") && typeof node.properties.id === "string") {
        toc.push({
          depth: node.tagName === "h2" ? 2 : 3,
          id: node.properties.id,
          text: toString(node).replace(/\s?\[\d+(?:,[^\]]*)?\]/g, "").trim(),
        });
      }
    });
    const hasContent = tree.children.some((c) => c.type === "element");
    file.data.toc = toc;
    file.data.isEmpty = !hasContent;
  };
}
