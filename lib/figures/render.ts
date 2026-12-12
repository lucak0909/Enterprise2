import fs from "node:fs";
import path from "node:path";
import type { Element, ElementContent } from "hast";
import YAML from "yaml";
import { pixelUrl } from "../pixelAsset";
import { figure, type Figure } from "./schema";

type Child = ElementContent | string | false | undefined;

/** Shorthand for a hast element: h("p.note", {}, "text"). */
function h(tag: string, props: Element["properties"] = {}, ...children: Child[]): Element {
  const [tagName = "div", ...classes] = tag.split(".");
  return {
    type: "element",
    tagName,
    properties: classes.length ? { className: classes, ...props } : props,
    children: children.flatMap((c) => (c ? [typeof c === "string" ? ({ type: "text", value: c } as const) : c] : [])),
  };
}

const INLINE = /\*\*(.+?)\*\*|\*(.+?)\*|`(.+?)`|\[([^[\]]+)\]\(((?:https?:\/\/|\/|#)[^)\s]+)\)/g;

/** The few bits of inline Markdown a figure's text may use. */
export function inline(text: string): ElementContent[] {
  const out: ElementContent[] = [];
  let at = 0;
  for (const m of text.matchAll(INLINE)) {
    if (m.index > at) out.push({ type: "text", value: text.slice(at, m.index) });
    if (m[1]) out.push(h("strong", {}, ...inline(m[1])));
    else if (m[2]) out.push(h("em", {}, ...inline(m[2])));
    else if (m[3]) out.push(h("code", {}, m[3]));
    else if (m[4]) out.push(h("a", { href: m[5] }, m[4]));
    at = m.index + m[0].length;
  }
  if (at < text.length) out.push({ type: "text", value: text.slice(at) });
  return out;
}

/** A picture from public/pixel, with its size read from the file. A wrong name stops the build. */
function pixelImg(name: string, className: string, alt: string, scale = 1): Element {
  const file = path.join(process.cwd(), "public", "pixel", name);
  if (!fs.existsSync(file)) throw new Error(`there is no public/pixel/${name}`);
  let width = 16;
  let height = 16;
  if (name.endsWith(".png")) {
    const head = fs.readFileSync(file).subarray(16, 24);
    width = head.readUInt32BE(0);
    height = head.readUInt32BE(4);
  }
  return h(`img.${className}.pixelated`, { src: pixelUrl(name), width: width * scale, height: height * scale, alt });
}

/** A 16x16 symbol. Decorative unless it is given words. */
export const symbol = (name: string, alt = "", className = "sym") => pixelImg(`symbols/${name}.svg`, className, alt, 2);

function body(f: Figure): Child[] {
  switch (f.kind) {
    case "art": {
      const art = pixelImg(`figures/${f.art}.png`, "fig-art", f.alt, 3);
      if (f.key.length === 0) return [art];
      if (f.layout === "triangle") {
        if (f.key.length < 3 || f.key.length > 4) throw new Error("a triangle needs three corners and at most one middle");
        return [
          h(
            "div.fig-keyed.is-triangle",
            {},
            art,
            h(
              "ul.fig-key",
              {},
              ...f.key.map((k, i) =>
                h(
                  `li.tone-${k.tone}.at-${["top", "left", "right", "middle"][i]}`,
                  {},
                  h("strong", {}, ...inline(k.title)),
                  k.text && h("span.fig-text", {}, ...inline(k.text)),
                ),
              ),
            ),
          ),
        ];
      }
      if (f.layout === "pick") {
        // Hidden radios, one per group; the picture's hotspots and the names below are their labels.
        // CSS (:has) shows the chosen group's text. No script, and the arrow keys move between groups.
        const id = `pick-${f.art}`;
        return [
          h(
            "div.fig-keyed.is-pick",
            {},
            ...f.key.map((_, i) => h("input.pick-radio", { type: "radio", name: id, id: `${id}-${i}` })),
            h(
              "div.pick-art",
              {},
              art,
              ...f.key.map((k, i) =>
                k.x ? h(`label.pick-spot.tone-${k.tone}`, { htmlFor: [`${id}-${i}`], style: `left: ${k.x[0]}%; width: ${k.x[1] - k.x[0]}%` }) : undefined,
              ),
            ),
            h(
              "div.pick-tabs",
              {},
              ...f.key.map((k, i) =>
                h(
                  `label.pick-tab.tone-${k.tone}`,
                  { htmlFor: [`${id}-${i}`] },
                  h("strong", {}, ...inline(k.title)),
                  k.value && h("span.fig-value", {}, ` ${k.value}`),
                ),
              ),
            ),
            f.prompt && h("p.pick-prompt", {}, ...inline(f.prompt)),
            h(
              "ul.pick-panels",
              { ariaLive: "polite" },
              ...f.key.map((k) => h(`li.tone-${k.tone}`, {}, h("strong", {}, ...inline(k.title)), " ", ...inline(k.text ?? ""))),
            ),
          ),
        ];
      }
      return [
        h(
          `div.fig-keyed.is-${f.layout}`,
          {},
          art,
          h(
            "ul.fig-key",
            {},
            ...f.key.map((k) =>
              h(
                `li.tone-${k.tone}`,
                {},
                h("strong", {}, ...inline(k.title)),
                k.value && h("span.fig-value", {}, ` ${k.value}`),
                k.text && h("span.fig-text", {}, ...inline(k.text)),
              ),
            ),
          ),
        ),
      ];
    }

    case "road":
      return [
        h(
          "div.road",
          { style: `--cols: ${f.phases.map((p) => `${p.steps.length}fr`).join(" ")}; --first-steps: ${f.phases[0]?.steps.length ?? 3}` },
          ...f.phases.map((p, i) =>
            h(
              `div.road-phase.tone-${p.tone}`,
              {},
              h("p.road-name", {}, h("strong", {}, p.title), " ", ...inline(p.text), p.under && h("span.road-under", {}, ...inline(p.under))),
              h(
                "ol.road-steps",
                {},
                ...p.steps.map((s) =>
                  h(
                    `li.road-step${s.focus ? ".is-focus" : ""}`,
                    {},
                    symbol(s.symbol),
                    h("strong", {}, s.title),
                    h("span.fig-text", {}, ...inline(s.text)),
                    typeof s.focus === "string" && h("span.fig-flag", {}, s.focus),
                  ),
                ),
              ),
              h("div.road-track", { ariaHidden: "true" }),
              i === 0 && f.back && h("p.road-back", {}, h("span", {}, ...inline(f.back))),
            ),
          ),
        ),
      ];

    case "stairs":
      return [
        h("p.stairs-up", {}, h("span.tri.tri-up", { ariaHidden: "true" }), ` ${f.up}`),
        h(
          "ol.stairs",
          { style: `--n: ${f.steps.length}` },
          ...f.steps.map((s, i) =>
            h(
              `li.stair${s.focus ? ".is-focus" : ""}`,
              { style: `--i: ${i}` },
              h(
                "div.stair-top",
                {},
                symbol(s.symbol),
                h("strong", {}, s.title),
                h("span.fig-text", {}, ...inline(s.text)),
                typeof s.focus === "string" && h("span.fig-flag", {}, s.focus),
              ),
            ),
          ),
        ),
        h("p.stairs-along", {}, `${f.along} `, h("span.tri", { ariaHidden: "true" })),
      ];

    case "checks":
      return [
        h(
          "ul.checks",
          {},
          ...f.checks.map((c) =>
            h(
              `li.check${c.pass ? "" : ".is-fail"}`,
              {},
              symbol(c.pass ? "tick" : "cross", c.pass ? "Passed:" : "Failed:"),
              h("div", {}, h("code", {}, c.name), " ", h("span.fig-text", {}, ...inline(c.means))),
              h("div.check-build", {}, h("span.fig-label", {}, "You build"), " ", ...inline(c.build)),
            ),
          ),
        ),
        h(`p.checks-verdict${f.checks.every((c) => c.pass) ? ".is-pass" : ""}`, {}, h("strong", {}, f.verdict), " ", ...inline(f.text)),
      ];

    case "signals":
      return [
        h(
          "div.signals",
          {},
          h("div.signals-head", { ariaHidden: "true" }, h("span", {}, f.left), h("span", {}, f.right)),
          h("div.signals-you", {}, pixelImg("figures/you.png", "signals-me", "", 4), h("strong", {}, "You"), h("span.fig-text", {}, ...inline(f.you))),
          h(
            "ul.signals-rows",
            {},
            ...f.rows.map((r) =>
              h(
                "li",
                {},
                h("div.signal-in", {}, symbol(r.symbol), h("div", {}, h("strong", {}, r.who), h("span.fig-text", {}, ...inline(r.says)))),
                h("div.signal-out", {}, h("span.sr-only", {}, `${f.right}: `), h("strong", {}, r.gives), h("span.fig-text", {}, ...inline(r.text))),
              ),
            ),
          ),
        ),
      ];

    case "cards":
      return [
        h(
          "ul.fig-deck",
          { style: `--cols: ${f.columns}` },
          ...f.cards.map((c) =>
            h(
              "li.fig-card",
              {},
              symbol(c.symbol),
              h("strong.fig-card-title", {}, ...inline(c.title)),
              h("p", {}, ...inline(c.text)),
              c.more && h("p.fig-more", {}, c.label && h("span.fig-label", {}, c.label), " ", ...inline(c.more)),
              c.cite && h("span.fig-cite", { hidden: true }, ...inline(c.cite)),
            ),
          ),
        ),
      ];

    case "swap":
      return [
        h(
          "ul.swap",
          {},
          ...f.rows.map((r) =>
            h(
              "li",
              {},
              h("div.swap-not", {}, symbol("cross"), h("div", {}, h("span.fig-label", {}, f.left), " ", ...inline(r.not))),
              h("div.swap-but", {}, symbol("tick"), h("div", {}, h("span.fig-label", {}, f.right), " ", ...inline(r.but))),
            ),
          ),
        ),
      ];
  }
}

/** One ```figure block's YAML to a <figure>. Throws, naming the figure, when something is wrong. */
export function renderFigure(source: string): Element {
  let name = "figure";
  try {
    const data: unknown = YAML.parse(source);
    const title = (data as { title?: unknown } | null)?.title;
    if (typeof title === "string") name = `figure "${title}"`;
    const f = figure.parse(data);
    return h(
      `figure.fig.fig-${f.kind}`,
      {},
      f.title && h("figcaption.fig-title", {}, ...inline(f.title)),
      ...body(f),
      f.caption && h("p.fig-caption", {}, ...inline(f.caption)),
    );
  } catch (err) {
    throw new Error(`${name}: ${err instanceof Error ? err.message : err}`);
  }
}
