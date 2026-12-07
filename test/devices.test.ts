import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";
import { getInteractives, getTopicSlugs } from "../lib/content";
import { isComponentGame, isCustomGame, parseInteractive } from "../lib/game/schema";
import { WORLD_ORDER } from "../lib/world";

const GAMES = path.join(process.cwd(), "components", "interactive", "games");

describe("games with their own device", () => {
  const games = WORLD_ORDER.flatMap((p) => getTopicSlugs(p).flatMap((t) => getInteractives(p, t)));

  it("have a folder in components/interactive/games", () => {
    for (const g of games) {
      if (isComponentGame(g) || g.device === "cabinet") continue;
      expect(fs.existsSync(path.join(GAMES, g.device, "index.tsx")), `${g.id}: games/${g.device}/index.tsx`).toBe(true);
    }
  });

  it("have data that fits the `schema` in their data.ts", async () => {
    for (const g of games.filter(isCustomGame)) {
      const { schema } = await import(/* @vite-ignore */ pathToFileURL(path.join(GAMES, g.device, "data.ts")).href);
      const result = schema.safeParse(g.data);
      expect(result.success, `${g.id}: ${result.error}`).toBe(true);
    }
  });

  it("take their own data, and nothing else", () => {
    const game = { id: "x", title: "X", device: "x-game", data: { a: 1 } };
    expect(parseInteractive(game)).toEqual(game);
    expect(() => parseInteractive({ ...game, scenes: [] })).toThrow();
    expect(() => parseInteractive({ ...game, device: "../x" })).toThrow(/kebab/);
  });
});
