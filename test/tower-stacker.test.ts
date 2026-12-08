import { describe, expect, it } from "vitest";
import { crackedBy, eventsScene, floorsOf, roomsOf, sharesOf, strengthOf, testedFloors } from "../components/interactive/games/tower-stacker/logic";
import { getInteractives } from "../lib/content";
import { advance, choose, newGame } from "../lib/game/engine";
import type { DecisionGame } from "../lib/game/schema";

const game = getInteractives("founder", "contract-negotiations").find((g) => g.id === "founders-agreement") as DecisionGame;
const play = (...ids: string[]) => ids.reduce((s, id) => choose(game, s, id), newGame(game));
const floors = floorsOf(game);
const floor = (id: string) => floors.find((f) => f.scene.id === id)!;
const strength = (scene: string, choice: string) => strengthOf(game, floor(scene), floor(scene).scene.choices.find((c) => c.id === choice)!);
const events = eventsScene(game)!.items;
const names = (fs: Array<{ name: string }>) => fs.map((f) => f.name);

describe("Tower Stacker", () => {
  it("plays on the tower", () => {
    expect(game.device).toBe("tower-stacker");
  });

  it("builds one floor per clause, the split at the bottom", () => {
    expect(names(floors)).toEqual(["Equity split", "Vesting", "Tie-break on disagreements", "Intellectual property", "Leaver terms"]);
  });

  it("tests the floors the brief names for each event", () => {
    expect(events.map((e) => names(testedFloors(floors, e.when)))).toEqual([
      ["Vesting"],
      ["Leaver terms"],
      ["Tie-break on disagreements"],
      ["Intellectual property"],
      ["Vesting", "Intellectual property"],
    ]);
  });

  it("never tests the split, so it is only the ground floor", () => {
    for (const c of floor("split").scene.choices) expect(strength("split", c.id)).toBe("ground");
  });

  it("makes None and sort-it-later hollow, and a real clause solid", () => {
    expect(strength("vesting", "vest-none")).toBe("hollow");
    expect(strength("vesting", "vest-4")).toBe("part");
    expect(strength("vesting", "vest-cliff")).toBe("solid");
    expect(strength("tiebreak", "tb-none")).toBe("hollow");
    expect(strength("tiebreak", "tb-ceo")).toBe("solid");
    expect(strength("tiebreak", "tb-adviser")).toBe("solid");
    expect(strength("ip", "ip-later")).toBe("hollow");
    expect(strength("ip", "ip-assigned")).toBe("solid");
    expect(strength("leaver", "leaver-none")).toBe("hollow");
    expect(strength("leaver", "leaver-clause")).toBe("solid");
  });

  it("cracks only the floor at fault", () => {
    const s = play("split-equal", "vest-cliff", "tb-ceo", "ip-later", "leaver-clause");
    expect(events.map((e) => names(crackedBy(game, s, e.when)))).toEqual([[], [], [], ["Intellectual property"], ["Intellectual property"]]);
    const t = play("split-steep", "vest-4", "tb-none", "ip-assigned", "leaver-none");
    expect(events.map((e) => names(crackedBy(game, t, e.when)))).toEqual([["Vesting"], ["Leaver terms"], ["Tie-break on disagreements"], [], []]);
  });

  it("scores the same whatever the split", () => {
    for (const split of ["split-equal", "split-weighted", "split-steep"]) {
      const s = advance(game, play(split, "vest-cliff", "tb-adviser", "ip-assigned", "leaver-clause"));
      expect(s.ending).toBe("bulletproof");
    }
    expect(advance(game, play("split-equal", "vest-none", "tb-none", "ip-later", "leaver-none")).ending).toBe("exposed");
  });

  it("divides the ground floor into rooms in proportion", () => {
    expect(roomsOf(floor("split").scene.title)).toEqual(["Builder", "Connector", "Part-Timer"]);
    expect(sharesOf("50 / 30 / 20")).toEqual([50, 30, 20]);
    expect(sharesOf("33 / 33 / 33").map(Math.round)).toEqual([33, 33, 33]);
    expect(sharesOf("custom")).toEqual([]);
  });
});
