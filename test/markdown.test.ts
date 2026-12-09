import { describe, expect, it } from "vitest";
import { CURRENCY_PLACEHOLDER, maskCurrency, restoreCurrency } from "../lib/markdown/currency";
import { renderMarkdown } from "../lib/markdown";

describe("maskCurrency", () => {
  it("masks currency dollars and keeps the string length", () => {
    const src = "Raise $2M at an $8M pre-money.";
    const masked = maskCurrency(src);
    expect(masked).toHaveLength(src.length);
    expect(masked).not.toContain("$");
    expect(restoreCurrency(masked)).toBe(src);
  });

  it("leaves LaTeX inline maths alone", () => {
    const src = "Ownership is $\\frac{1}{10}$ of the company.";
    expect(maskCurrency(src)).toBe(src);
  });

  it("handles currency and maths in the same paragraph", () => {
    const src = "Since $20M exceeds the $10M cap, use $\\frac{a}{b}$ here.";
    const masked = maskCurrency(src);
    expect(masked.indexOf("$")).toBe(src.indexOf("$\\frac"));
    expect(masked.split(CURRENCY_PLACEHOLDER)).toHaveLength(3);
  });

  it("hides escaped dollars inside maths so the span isn't cut short", () => {
    const src = "$\\frac{\\$1M}{\\$10M}$";
    const masked = maskCurrency(src);
    expect(masked.startsWith("$")).toBe(true);
    expect(masked.endsWith("$")).toBe(true);
    expect(masked.slice(1, -1)).not.toContain("$");
    expect(restoreCurrency(masked)).toBe(src);
  });

  it("does not pair dollars across paragraphs", () => {
    const src = "Costs $5.\n\nIt is $x^2$.";
    const masked = maskCurrency(src);
    expect(masked).toContain("$x^2$");
    expect(masked.startsWith("Costs " + CURRENCY_PLACEHOLDER)).toBe(true);
  });

  it("ignores dollars in code", () => {
    const src = "Run `echo $HOME` and\n\n```sh\nexport A=$B\n```\n";
    expect(maskCurrency(src)).toBe(src);
  });

  it("leaves $$ display maths for the parser", () => {
    const src = "$$\nx^2\n$$";
    expect(maskCurrency(src)).toBe(src);
  });
});

describe("renderMarkdown", () => {
  const reader = {};

  it("keeps <details> reveals", async () => {
    const { html } = await renderMarkdown("<details>\n<summary>Show</summary>\n\nAnswer\n\n</details>", reader);
    expect(html).toContain("<details>");
    expect(html).toContain("<summary>Show</summary>");
  });

  it("renders GFM tables and task lists", async () => {
    const { html } = await renderMarkdown("| a | b |\n| - | - |\n| 1 | 2 |\n\n- [ ] todo", reader);
    expect(html).toContain('<div class="table-wrap"><table role="table">');
    expect(html).toContain('<td role="cell" data-label="b">2</td>');
    expect(html).toContain('type="checkbox"');
  });

  it("renders maths with KaTeX without eating currency", async () => {
    const { html } = await renderMarkdown("Raise $5M at $\\frac{1}{2}$ dilution, then $3M more.", reader);
    expect(html).toContain('class="katex"');
    expect(html).toContain("Raise $5M");
    expect(html).toContain("then $3M more");
  });

  it("turns mermaid blocks into diagram containers", async () => {
    const { html } = await renderMarkdown("```mermaid\nflowchart LR\n A --> B\n```", reader);
    expect(html).toContain('class="mermaid-diagram"');
    expect(html).toContain('<pre class="mermaid-src">flowchart LR\n A --> B');
  });

  it("marks external links", async () => {
    const { html } = await renderMarkdown("[x](https://example.com) and [y](/local)", reader);
    expect(html).toContain('target="_blank"');
    expect(html).toContain("(opens in a new tab)");
    expect(html).toMatch(/<a href="\/local">y<\/a>/);
  });

  it("strips team notes and empty template sections", async () => {
    const src = "## Intro\n\nHello\n\n<!-- plan -->\n\n> **Final edit:** add a button\n\n## Exercise\n\n<!-- todo -->\n";
    const { html, toc } = await renderMarkdown(src, reader);
    expect(html).not.toContain("plan");
    expect(html).not.toContain("Final edit");
    expect(html).not.toContain("Exercise");
    expect(toc.map((t) => t.text)).toEqual(["Intro"]);
  });

  it("keeps ordinary blockquotes", async () => {
    const { html } = await renderMarkdown("> **Note:** this is content", reader);
    expect(html).toContain("<blockquote>");
  });

  it("marks a section's numbered list as no checklist when asked", async () => {
    const src = "## Exercise\n\n<!-- no checklist -->\n\n### Task\n\nAnswer these:\n\n1. One\n2. Two\n\n## Next\n\n1. Kept\n";
    const { html } = await renderMarkdown(src, reader);
    expect(html).not.toContain("no checklist");
    expect(html.match(/<ol data-checklist="off">/g)).toHaveLength(1);
    expect(html).toMatch(/<ol data-checklist="off">\s*<li>One<\/li>/);
    expect(html).toMatch(/<h2[^>]*>Next<\/h2>\s*<ol>/);
  });

  it("leaves the Exercise list a checklist without the comment", async () => {
    const { html } = await renderMarkdown("## Exercise\n\n1. One\n2. Two\n", reader);
    expect(html).not.toContain("data-checklist");
  });

  it("turns interactive markers into mount points", async () => {
    const { html } = await renderMarkdown("<!-- interactive: slotbook -->", reader);
    expect(html).toContain('data-interactive="slotbook"');
  });

  it("flags a page that is only template placeholders", async () => {
    const { isEmpty } = await renderMarkdown("## Introduction\n\n<!-- write here -->\n", reader);
    expect(isEmpty).toBe(true);
  });

  it("drops a leading h1 that repeats the page title", async () => {
    const { html } = await renderMarkdown("# My Title\n\nBody", { title: "My title" });
    expect(html).not.toContain("<h1");
    const kept = await renderMarkdown("# Other\n\nBody", { title: "My title" });
    expect(kept.html).toContain("<h1");
  });

  it("builds a table of contents from h2/h3", async () => {
    const { toc } = await renderMarkdown("## One\n\ntext\n\n### Two\n\ntext", reader);
    expect(toc).toEqual([
      { depth: 2, id: "one", text: "One" },
      { depth: 3, id: "two", text: "Two" },
    ]);
  });
});

describe("placing games", () => {
  const games = [{ id: "sim", title: "The Sim" }];
  const src = "## Exercise\n\nDo it.\n\n## Interactive Element (optional)\n\nSpec for the devs.\n\n## Additional Resources\n\n- link\n";

  it("turns the Interactive Element section into the game", async () => {
    const { html, toc } = await renderMarkdown(src, { interactives: games });
    expect(html).toContain('<div class="interactive-slot" data-interactive="sim"></div>');
    expect(html).not.toContain("Spec for the devs");
    expect(toc.map((t) => t.text)).toEqual(["Exercise", "Try it: The Sim", "Additional Resources"]);
  });

  it("respects an explicit marker", async () => {
    const { html } = await renderMarkdown("Intro\n\n<!-- interactive: sim -->\n\n## Interactive Element\n\nSpec\n", { interactives: games });
    expect(html.match(/data-interactive="sim"/g)).toHaveLength(1);
    expect(html).not.toContain("Try it");
  });

  it("adds a Try it section before the resources when there's no spec section", async () => {
    const { toc } = await renderMarkdown("## Intro\n\nx\n\n## Additional Resources\n\n- y\n", {
      interactives: [{ id: "a", title: "A" }, { id: "b", title: "B" }],
    });
    expect(toc.map((t) => t.text)).toEqual(["Intro", "Try it", "Additional Resources"]);
  });

  it("appends at the end when there's nowhere better", async () => {
    const { html } = await renderMarkdown("Just text.\n", { interactives: games });
    expect(html.trim().endsWith('<div class="interactive-slot" data-interactive="sim"></div>')).toBe(true);
  });
});

describe("quick check quizzes", () => {
  const question = (n: number, answer: string) =>
    `**${n}. Question ${n}?**\n\n- a) First\n- b) Second\n- c) Third\n\n<details>\n<summary>Show answer</summary>\n\n**Answer: ${answer})** The option.\n\nWhy it's right.\n\n</details>\n`;
  const quiz = `## Exercise\n\n### Quick check\n\nTwo questions.\n\n${question(1, "b")}\n${question(2, "c")}\n## Next\n\nMore.\n`;

  it("wraps the section and marks each question's answer and options", async () => {
    const { html, toc } = await renderMarkdown(quiz);
    expect(html).toContain('<div class="quiz" data-quiz="">');
    expect(html.match(/class="quiz-q"/g)).toHaveLength(2);
    expect(html).toContain('data-answer="b"');
    expect(html).toContain('data-answer="c"');
    expect(html).toContain('<li data-option="a">a) First</li>');
    expect(html).toContain('class="quiz-options"');
    expect(html).toContain('class="quiz-answer"');
    // The intro stays inside, and the next section stays outside.
    expect(html.indexOf("Two questions.")).toBeGreaterThan(html.indexOf('data-quiz=""'));
    expect(html.indexOf("More.")).toBeGreaterThan(html.lastIndexOf("</details>"));
    expect(toc.map((t) => t.text)).toEqual(["Exercise", "Quick check", "Next"]);
  });

  it("keeps the no-JS version: a plain list and a Show answer box", async () => {
    const { html } = await renderMarkdown(quiz);
    expect(html).toContain("<summary>Show answer</summary>");
    expect(html).not.toContain('type="checkbox"');
  });

  it("leaves the section alone if a question doesn't follow the pattern", async () => {
    const broken = quiz.replace("**Answer: c)**", "**c)**");
    const { html } = await renderMarkdown(broken);
    expect(html).not.toContain("data-quiz");
    expect(html).toContain("Question 2?");
  });

  it("rejects an answer that isn't one of the options", async () => {
    const { html } = await renderMarkdown(quiz.replace("**Answer: c)**", "**Answer: e)**"));
    expect(html).not.toContain("data-quiz");
  });

  it("finds the real page's four questions", async () => {
    const { readFileSync } = await import("node:fs");
    const matter = (await import("gray-matter")).default;
    const { content } = matter(readFileSync("content/not-for-profit/corruption-and-governance/content.md", "utf8"));
    const { html } = await renderMarkdown(content);
    const answers = [...html.matchAll(/data-answer="([a-z])"/g)].map((m) => m[1]);
    expect(answers).toEqual(["b", "d", "c", "a"]);
    expect(html).toContain('data-interactive="protect-the-charity"');
  });
});
