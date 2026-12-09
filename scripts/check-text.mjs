// Checks that restyling a page kept every word its author wrote.
//
//   npm run check:text -- content/mnc/ethics
//
// Compares the topic's content.md and game YAML with main. Every piece of the old text (a sentence, a
// list item, a table cell) must still be there, in the page or its figures. Markup may change; words
// may not. It fails on missing text, and lists new text on the page for you to look at.

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";

const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 1e8, stdio: ["ignore", "pipe", "ignore"] });
const topic = (process.argv[2] ?? "").replace(/\\/g, "/").replace(/\/$/, "");
if (!fs.existsSync(path.join(topic, "content.md"))) {
  console.error("Usage: npm run check:text -- content/<path>/<topic>");
  process.exit(2);
}

/** Where this branch left main, on whichever remote is the group's. */
function base() {
  for (const ref of ["upstream/main", "origin/main", "main"]) {
    try {
      return git("merge-base", "HEAD", ref).trim();
    } catch {
      // No such branch here: try the next.
    }
  }
  throw new Error("Can't find main. Run: git fetch");
}

/** Only letters, digits and the symbols that change a meaning, so markup and line breaks don't count. */
const plain = (s) =>
  s
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/!?\[([^\]]*)\]\[[^\]]*\]/g, "$1")
    .replace(/<[^>]*>/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}%€$£+<>=×÷]+/gu, " ")
    .trim();

const strings = (v) => (typeof v === "string" ? [v] : v && typeof v === "object" ? Object.values(v).flatMap(strings) : []);
/** Figure fields that aren't words on the page. */
const NOT_WORDS = new Set(["kind", "symbol", "art", "tone", "layout", "alt", "columns"]);
const words = (v) =>
  typeof v === "string"
    ? [v]
    : Array.isArray(v)
      ? v.flatMap(words)
      : v && typeof v === "object"
        ? Object.entries(v).flatMap(([k, x]) => (NOT_WORDS.has(k) ? [] : words(x)))
        : [];

/** A page as pieces of text: sentences, list items, table cells and figure fields. */
function pieces(md) {
  const out = [];
  const body = md
    .replace(/\r/g, "")
    .replace(/^---\n[\s\S]*?\n---\n/, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/```figure\n([\s\S]*?)```/g, (_, y) => (out.push(...words(YAML.parse(y))), "\n\n"));
  for (const block of body.split(/\n\s*\n|\n(?=\s*(?:[-*•#|>]|\d+[.)])\s*)/)) {
    const cells = block.trim().startsWith("|") ? block.split("|") : [block];
    for (const c of cells) out.push(...c.replace(/^\s*(?:[-*•>#]+|\d+[.)])\s+/, "").replace(/\n/g, " ").split(/(?<=[.!?:]["”’)*_]*)\s+/));
  }
  return out;
}

const from = base();
const was = (file) => {
  try {
    return git("show", `${from}:${file}`);
  } catch {
    return "";
  }
};
const links = (s) => [...new Set(s.match(/(?:https?:\/\/|\]\(\/)[^\s)>\]"']+/g) ?? [])];
const missing = [];

const page = `${topic}/content.md`;
const before = was(page);
const after = fs.readFileSync(page, "utf8").replace(/\r/g, "");
const all = ` ${pieces(after).map(plain).filter(Boolean).join(" ")} `;
const old = ` ${pieces(before).map(plain).filter(Boolean).join(" ")} `;
for (const p of pieces(before)) if (plain(p) && !all.includes(` ${plain(p)} `)) missing.push(`${page}: ${p.trim()}`);
for (const l of links(before)) if (!after.includes(l)) missing.push(`${page}: link ${l}`);
const front = (s) => s.replace(/\r/g, "").match(/^---\n[\s\S]*?\n---/)?.[0];
if (front(before) !== front(after)) missing.push(`${page}: the details at the top (title, author, ai_use...) changed`);

// Game text may move between files, so look for it anywhere in the topic's games.
const dir = `${topic}/interactive`;
const now = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /\.ya?ml$/.test(f)) : [];
const kept = new Set(now.flatMap((f) => strings(YAML.parse(fs.readFileSync(`${dir}/${f}`, "utf8")))).map(plain));
for (const file of git("ls-tree", "--name-only", from, `${dir}/`).split("\n").filter((f) => /\.ya?ml$/.test(f))) {
  // How a game is played may change (and who drafted it); its words may not.
  const game = Object.entries(YAML.parse(was(file))).filter(([key]) => !["component", "device", "draft_by"].includes(key));
  for (const t of strings(game.map(([, value]) => value))) if (!kept.has(plain(t))) missing.push(`${file}: ${t.trim()}`);
}

const added = pieces(after).filter((p) => plain(p) && !old.includes(` ${plain(p)} `));
if (added.length) console.log(`New on the page (headings and labels only, never new claims):\n${added.map((a) => `  + ${a.trim()}`).join("\n")}\n`);
if (missing.length) {
  console.error(`Missing or changed. Put these back exactly as the author wrote them:\n${missing.map((m) => `  - ${m}`).join("\n")}`);
  process.exit(1);
}
console.log("Every word and link is still there.");
