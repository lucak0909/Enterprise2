import { describe, expect, it } from "vitest";
import { getNavTree, getTopic } from "../lib/content.js";
import { renderMarkdown } from "../lib/markdown/index.js";
import { SourceCollector, urlKey } from "../lib/sources.js";

const PAGE = `
## Key Concepts

See [Default Alive](https://paulgraham.com/aord.html) and [42% of startups](https://fortune.com/x/).
Also [the study](https://pubsonline.informs.org/doi/10.1287/mnsc.2018.3249).

## Additional Resources

\`\`\`figure
kind: cards
cards:
  - { symbol: notebook, title: "*The Mom Test*", text: "Rob Fitzpatrick (2013)." }
  - { symbol: thought, title: "[Default Alive or Default Dead?](https://paulgraham.com/aord.html)", text: "Paul Graham (2015)." }
\`\`\`

## References

- Griffith, E. (2014) 'Why startups fail', *Fortune*. https://fortune.com/x
- Camuffo, A. et al. (2020) *Management Science*. https://doi.org/10.1287/mnsc.2018.3249
`;

describe("source collector", () => {
  it("lists references, then resources, then other links, once each", async () => {
    const { html } = await renderMarkdown(PAGE);
    const list = new SourceCollector().addPage(html).list();
    expect(list).toHaveLength(4);
    expect(list[0]).toContain("Griffith");
    expect(list[1]).toContain("Camuffo");
    expect(list[2]).toContain("The Mom Test");
    expect(list[3]).toContain("Default Alive or Default Dead?");
    expect(list.join("")).not.toContain("opens in a new tab</a> (");
  });

  it("lists a card with a cite by its cite, wherever the card is", async () => {
    const page = [
      "## Case Study",
      "",
      "```figure",
      "kind: cards",
      "cards:",
      "  - { symbol: play, title: Watch, text: \"[A talk](https://youtu.be/x)\", cite: 'A. Speaker, *A Talk*. Accessed: Nov. 9, 2026. [Online Video]. Available: [https://youtu.be/x](https://youtu.be/x)' }",
      "```",
    ].join("\n");
    const { html } = await renderMarkdown(page);
    const entries = new SourceCollector().addPage(html).entries();
    expect(entries).toHaveLength(1);
    expect(entries[0]?.kind).toBe("resources");
    expect(entries[0]?.html).toContain("A. Speaker, <em>A Talk</em>.");
  });

  it("treats a DOI the same however it is linked", () => {
    expect(urlKey("https://pubsonline.informs.org/doi/10.1287/mnsc.2018.3249")).toBe(urlKey("https://doi.org/10.1287/MNSC.2018.3249/"));
    expect(urlKey("https://www.a.com/b/#c")).toBe(urlKey("http://a.com/b"));
  });

  it("names a link by its domain when its text says nothing", () => {
    const list = new SourceCollector().addGameText("See [here](https://www.epo.org/a54.html).").list();
    expect(list).toEqual(['<a href="https://www.epo.org/a54.html">epo.org</a>']);
  });

  it("finds sources on every written topic", async () => {
    for (const path of getNavTree()) {
      for (const t of path.topics.filter((t) => !t.isPlaceholder)) {
        const doc = await getTopic(path.slug, t.slug);
        expect(new SourceCollector().addPage(doc.contentHtml).list().length, `${path.slug}/${t.slug}`).toBeGreaterThan(0);
      }
    }
  }, 60000);
});
