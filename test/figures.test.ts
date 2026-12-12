import fs from "node:fs";
import { toString } from "hast-util-to-string";
import { describe, expect, it } from "vitest";
import YAML from "yaml";
import { inline, renderFigure } from "../lib/figures/render";
import { parseInteractive } from "../lib/game/schema";
import PEOPLE from "../lib/game/slotbook-people.json";
import { renderMarkdown } from "../lib/markdown";

const fence = (yaml: string) => `\`\`\`figure\n${yaml}\n\`\`\``;

describe("figures", () => {
  it("renders a figure block inside a page", async () => {
    const { html } = await renderMarkdown(
      fence('kind: cards\ntitle: "Two *ways*"\ncards:\n  - { symbol: ear, title: Listen, text: "See [this](https://example.com)", label: Start, more: here }'),
    );
    expect(html).toContain('class="fig fig-cards"');
    expect(html).toContain("Two <em>ways</em>");
    expect(html).toMatch(/src="\/pixel\/symbols\/ear\.svg\?v=\w+"/);
    expect(html).toContain("(opens in a new tab)");
  });

  it("keeps a card's cite hidden, and reads a link after a bracket as a link", async () => {
    const { html } = await renderMarkdown(
      fence(
        "kind: cards\ncards:\n  - { symbol: ear, title: T, text: t, cite: 'Org, \"Page.\" Accessed: Nov. 9, 2026. [Online]. Available: [https://a.org](https://a.org)' }",
      ),
    );
    expect(html).toMatch(/<span class="fig-cite" hidden>Org, "Page\." Accessed: Nov\. 9, 2026\. \[Online\]\. Available: <a href="https:\/\/a\.org"/);
  });

  it("says whether each check passed without relying on colour", () => {
    const el = renderFigure(
      "kind: checks\nverdict: Blocked\ntext: why\nchecks:\n  - { name: a, pass: true, means: m, build: b }\n  - { name: z, pass: false, means: m, build: b }",
    );
    const html = JSON.stringify(el);
    expect(html).toContain('"alt":"Passed:"');
    expect(html).toContain('"alt":"Failed:"');
  });

  it("sizes pictures from the file and shows their key", () => {
    const el = renderFigure("kind: art\nart: market\nalt: circles\nlayout: side\nkey:\n  - { tone: amber, title: SOM, value: 1%, text: here }");
    expect(JSON.stringify(el)).toContain('"width":336');
    expect(toString(el)).toBe("SOM 1%here");
  });

  it("names the figure when something is wrong", () => {
    expect(() => renderFigure('kind: cards\ntitle: "My cards"\ncards: [{ symbol: nope, title: t, text: t }]')).toThrow(
      /figure "My cards": there is no public\/pixel\/symbols\/nope\.svg/,
    );
    expect(() => renderFigure("kind: mystery")).toThrow(/^figure: /);
  });

  it("leaves unsafe links as text", () => {
    expect(JSON.stringify(inline("[x](javascript:alert(1)) `code` **bold**"))).not.toContain("href");
  });

  it("swaps emojis for symbols, but not in code", async () => {
    const { html } = await renderMarkdown("Ship it ✅ not ⚠️ this `❌`");
    expect(html).toMatch(/symbols\/tick\.svg[^>]*alt="Yes"/);
    expect(html).toMatch(/symbols\/warn\.svg[^>]*alt="Warning"/);
    expect(html).not.toContain("️");
    expect(html).toContain("<code>❌</code>");
  });
});

describe("the handheld game", () => {
  const source = fs.readFileSync("content/startup/commercialisation/interactive/slotbook.yaml", "utf8");

  it("has a drawing for every picture it names", () => {
    const names = [...source.matchAll(/^\s*picture: (\S+)/gm)].map((m) => m[1] as string);
    expect(names.length).toBeGreaterThan(50);
    for (const name of names) {
      expect(PEOPLE).toHaveProperty([name]);
      expect(fs.existsSync(`public/pixel/slotbook/${name}.png`), name).toBe(true);
    }
  });

  it("refuses scene kinds the handheld can't show", () => {
    const data = YAML.parse(source);
    const game = parseInteractive(data);
    expect("device" in game && game.device).toBe("handheld");
    data.scenes.push({ id: "x", kind: "multi", title: "x", choices: [{ id: "a", label: "a" }, { id: "b", label: "b" }] });
    expect(() => parseInteractive(data)).toThrow(/handheld can't show "multi"/);
  });
});
