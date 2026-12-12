/**
 * Collects every source a page shows, for the "AI use and sources" page (/about).
 *
 * Works on the page's rendered HTML, so it lists only what readers see: HTML comments,
 * notes for editors and replaced game specs are already gone. A page's sources are
 *   1. each item under a "References" or "Sources" heading,
 *   2. each card or list item under "Additional resources" (also "Further reading",
 *      "Go deeper", "Watch"), so resources count as sources too. A card with a `cite:` (its
 *      IEEE reference) is listed by that reference, wherever on the page the card is,
 *   3. any other external link on the page or in its games that 1 and 2 didn't already list.
 * Entries are deduplicated by URL, so a link cited in the text and in the references shows once.
 */
import type { Element, ElementContent, Root, RootContent } from "hast";
import { fromHtml } from "hast-util-from-html";
import { toHtml } from "hast-util-to-html";
import { toString } from "hast-util-to-string";
import { escapeHtml } from "./world";

const REFERENCES = /^(references?|sources?|bibliography|works cited)\b/i;
const RESOURCES = /^(additional resources|further reading|go deeper|resources|watch)\b/i;
const HEADING = /^h[1-6]$/;
/** Link text that says nothing about the source, so the domain is shown instead. */
const GENERIC_TEXT = /^(\[?\d+\]?|here|link|this|source|website|read more|more|pdf)$/i;

type Kind = "references" | "resources" | "text";

/** A comparable form of a URL: no scheme, "www.", fragment or trailing slash. */
export function urlKey(href: string): string {
  const doi = /(?:doi\.org\/|\/doi\/(?:abs\/|full\/|pdf\/)?)(10\.\d{4,}\/[^\s?#]+)/i.exec(href);
  if (doi) return `doi:${(doi[1] as string).toLowerCase().replace(/\/+$/, "")}`;
  return href
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/#.*$/, "")
    .replace(/\/+$/, "");
}

function hostOf(href: string): string {
  try {
    return new URL(href).hostname.replace(/^www\./, "");
  } catch {
    return href;
  }
}

function isExternal(href: unknown): href is string {
  return typeof href === "string" && /^https?:\/\//i.test(href);
}

function classes(node: Element): string[] {
  const c = node.properties?.className;
  return Array.isArray(c) ? c.map(String) : [];
}

function linksIn(node: Element | Root): string[] {
  const out: string[] = [];
  const walk = (n: Element | Root | RootContent | ElementContent) => {
    if (n.type === "element" && n.tagName === "a" && isExternal(n.properties?.href)) out.push(n.properties.href);
    if ("children" in n) n.children.forEach(walk);
  };
  walk(node);
  return out;
}

/** Visible text only: skips the "(opens in a new tab)" note and icons the site adds to links. */
function visibleText(node: Element | ElementContent): string {
  if (node.type === "text") return node.value;
  if (node.type !== "element") return "";
  if (classes(node).some((c) => c === "sr-only" || c === "ext")) return "";
  return node.children.map(visibleText).join("");
}

function inner(node: Element): string {
  return toHtml(node.children).trim();
}

function linkEntry(href: string, text: string): string {
  const label = text.trim().replace(/\s+/g, " ");
  const host = hostOf(href);
  const shown = !label || GENERIC_TEXT.test(label) || label === href ? host : label;
  const suffix = shown === host ? "" : ` (${escapeHtml(host)})`;
  return `<a href="${escapeHtml(href)}">${escapeHtml(shown)}</a>${suffix}`;
}

/** Markdown links and bare URLs in a game's text: [text](url) or https://... */
function linksInText(text: string): Array<{ href: string; text: string }> {
  const out: Array<{ href: string; text: string }> = [];
  const md = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g;
  for (const m of text.matchAll(md)) out.push({ text: m[1] as string, href: m[2] as string });
  const bare = text.replace(md, "");
  for (const m of bare.matchAll(/https?:\/\/[^\s)"'<>\]]+/g)) out.push({ text: "", href: m[0].replace(/[.,;]+$/, "") });
  return out;
}

export class SourceCollector {
  private readonly entries_: Array<{ kind: Kind; html: string }> = [];
  private readonly seenUrls = new Set<string>();
  private readonly seenText = new Set<string>();

  /** Adds an entry unless every link in it (or, with no link, its text) is already listed. */
  private add(kind: Kind, html: string, urls: string[], text: string): void {
    const keys = urls.map(urlKey);
    const plain = text.replace(/\s+/g, " ").trim().toLowerCase();
    if (!plain) return;
    if (keys.length > 0 ? keys.every((k) => this.seenUrls.has(k)) : this.seenText.has(plain)) return;
    keys.forEach((k) => this.seenUrls.add(k));
    this.seenText.add(plain);
    this.entries_.push({ kind, html });
  }

  /** Citation strings that already read as sources, e.g. world.yaml `sources:` lines rendered as HTML. */
  addCitations(htmlLines: string[]): this {
    for (const line of htmlLines) {
      const tree = fromHtml(line, { fragment: true });
      this.add("references", line, linksIn(tree), toString(tree));
    }
    return this;
  }

  /** Reads one rendered page. References go first, then resources, then other links. */
  addPage(html: string): this {
    const tree = fromHtml(html, { fragment: true });
    const found: Record<Kind, Array<() => void>> = { references: [], resources: [], text: [] };
    let h2 = "";
    let h3 = "";
    const kindNow = (): Kind => {
      for (const h of [h3, h2]) {
        if (REFERENCES.test(h)) return "references";
        if (RESOURCES.test(h)) return "resources";
      }
      return "text";
    };

    const walk = (node: Root | RootContent | ElementContent) => {
      if (node.type !== "element") {
        if ("children" in node) node.children.forEach(walk);
        return;
      }
      if (HEADING.test(node.tagName)) {
        const title = toString(node).trim();
        if (node.tagName === "h2" || node.tagName === "h1") [h2, h3] = [title, ""];
        else h3 = title;
        return;
      }
      const kind = kindNow();
      // A card with a `cite:` (an IEEE reference, rendered hidden): list the reference itself,
      // wherever the card is. A resource card or a "Watch" card under a case study.
      const cite =
        node.tagName === "li" && classes(node).includes("fig-card")
          ? node.children.find((c): c is Element => c.type === "element" && classes(c).includes("fig-cite"))
          : undefined;
      if (cite) {
        found[kind === "references" ? "references" : "resources"].push(() =>
          this.add(kind === "references" ? "references" : "resources", inner(cite), linksIn(node), toString(cite)),
        );
        return;
      }
      if (kind !== "text" && node.tagName === "li" && classes(node).includes("fig-card")) {
        // A resource card: its title (usually the link) then the author's one-line description.
        const title = node.children.find((c): c is Element => c.type === "element" && classes(c).includes("fig-card-title"));
        const text = node.children.find((c): c is Element => c.type === "element" && c.tagName === "p");
        if (title) {
          const html = text && toString(text).trim() ? `<cite>${inner(title)}</cite>. ${inner(text)}` : `<cite>${inner(title)}</cite>`;
          found[kind].push(() => this.add(kind, html, linksIn(node), toString(node)));
        }
        return;
      }
      const isItem =
        (node.tagName === "li" || (node.tagName === "p" && (kind === "references" || linksIn(node).length > 0))) &&
        !node.children.some((c) => c.type === "element" && /^(ul|ol)$/.test(c.tagName));
      if (kind !== "text" && isItem) {
        found[kind].push(() => this.add(kind, inner(node), linksIn(node), toString(node)));
        return;
      }
      if (node.tagName === "a" && isExternal(node.properties?.href)) {
        const href = node.properties.href;
        found.text.push(() => this.add("text", linkEntry(href, visibleText(node)), [href], href));
        return;
      }
      node.children.forEach(walk);
    };
    walk(tree);
    [...found.references, ...found.resources, ...found.text].forEach((f) => f());
    return this;
  }

  /** Links inside a page's games (their YAML text), when the page doesn't already list them. */
  addGameText(text: string): this {
    for (const { href, text: label } of linksInText(text)) this.add("text", linkEntry(href, label), [href], href);
    return this;
  }

  /** Every entry with where it came from, in the order list() gives them. */
  entries(): Array<{ kind: Kind; html: string }> {
    const order: Kind[] = ["references", "resources", "text"];
    return order.flatMap((k) => this.entries_.filter((e) => e.kind === k));
  }

  /** Entries as safe inline HTML, references first, then resources, then other links. */
  list(): string[] {
    const order: Kind[] = ["references", "resources", "text"];
    return order.flatMap((k) => this.entries_.filter((e) => e.kind === k).map((e) => e.html));
  }
}
