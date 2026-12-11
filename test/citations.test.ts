import { describe, expect, it } from "vitest";
import { getPathSlugs, getTopic, getTopicSlugs } from "../lib/content.js";
import { renderMarkdown } from "../lib/markdown";
import { SourceCollector } from "../lib/sources";
import { getWorld, sourceHtml } from "../lib/world";
import { getPathHome } from "../lib/content.js";

describe("IEEE citations", () => {
  const src = [
    "Consent needs an opt-in [1, Art. 4(11)]. Two studies agree [2], [3].",
    "",
    "## References",
    "",
    "1. The GDPR.",
    "2. A study.",
    "3. Another study.",
  ].join("\n");

  it("links [n] and [n, pinpoint] to the numbered reference", async () => {
    const { html } = await renderMarkdown(src);
    expect(html).toContain('<sup class="cite"><a href="#src-1" aria-label="Source 1, Art. 4(11)">[1, Art. 4(11)]</a></sup>');
    expect(html).toContain('agree<sup class="cite"><a href="#src-2"');
    expect(html).toContain('[2]</a></sup>, <sup class="cite"><a href="#src-3"');
    expect(html).toContain('<ol class="sources">');
    expect(html).toContain('<li id="src-3">Another study.</li>');
  });

  it("leaves brackets in code and links alone", async () => {
    const { html } = await renderMarkdown("Use `xs[0]` and [a link](https://example.com).");
    expect(html).not.toContain("cite");
  });

  it("keeps citations out of the contents list", async () => {
    const { toc } = await renderMarkdown("## Lawful bases [1, Art. 6]\n\nText.");
    expect(toc[0]?.text).toBe("Lawful bases");
  });
});

/** Every topic page: each [n] has an entry, each entry is cited. */
describe("topic page references", () => {
  const pages = getPathSlugs()
    .flatMap((p) => getTopicSlugs(p).map((t) => [p, t] as const));

  it.each(pages)("%s/%s cites only what it lists", async (pathSlug, topicSlug) => {
    const { contentHtml } = await getTopic(pathSlug, topicSlug);
    const cited = new Set([...contentHtml.matchAll(/href="#src-(\d+)"/g)].map((m) => Number(m[1])));
    const listed = new Set([...contentHtml.matchAll(/<li id="src-(\d+)"/g)].map((m) => Number(m[1])));
    if (cited.size === 0 && listed.size === 0) return;
    expect([...cited].filter((n) => !listed.has(n)), "cited but not in References").toEqual([]);
    expect([...listed].filter((n) => !cited.has(n)), "in References but never cited").toEqual([]);
  });
});

/**
 * Every source /about lists is an IEEE reference: a References entry, a world.yaml source or a
 * card's `cite:`. Never a bare link or a card's title and blurb. A web source ends
 * "Accessed: Mon. D, YYYY. [Online]. Available: URL"; a paper with a DOI ends "doi: 10.x/y.".
 */
describe("IEEE sources on /about", () => {
  const ONLINE =
    /Accessed: (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\. \d{1,2}, \d{4}\. \[Online( Video)?\]\. Available: <a [^>]*href="https?:\/\//;
  const DOI = /doi: <a [^>]*href="https:\/\/doi\.org\/10\./;

  function check(where: string, collector: SourceCollector) {
    for (const { kind, html } of collector.entries()) {
      expect(kind, `${where}: a link that isn't a reference: ${html}`).not.toBe("text");
      expect(html.startsWith("<cite>"), `${where}: a card with no cite: ${html}`).toBe(false);
      if (/href="https?:/.test(html)) {
        expect(ONLINE.test(html) || DOI.test(html), `${where}: not IEEE: ${html}`).toBe(true);
      }
    }
  }

  it.each(getPathSlugs())("%s home page", async (pathSlug) => {
    const home = await getPathHome(pathSlug);
    const c = new SourceCollector().addCitations((getWorld(pathSlug)?.sources ?? []).map(sourceHtml)).addPage(home.contentHtml);
    check(pathSlug, c);
  });

  const pages = getPathSlugs().flatMap((p) => getTopicSlugs(p).map((t) => [p, t] as const));
  it.each(pages)("%s/%s", async (pathSlug, topicSlug) => {
    const doc = await getTopic(pathSlug, topicSlug);
    const c = new SourceCollector().addPage(doc.contentHtml);
    for (const game of doc.interactives) c.addGameText(JSON.stringify(game));
    check(`${pathSlug}/${topicSlug}`, c);
  });
});
