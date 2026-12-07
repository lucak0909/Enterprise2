import { describe, expect, it } from "vitest";
import { getPathHome, getPathSlugs, getTopic, getTopicSlugs } from "../lib/content";
import { RACE, TEAM, getMember, resolveAuthor } from "../lib/team";

describe("team roster", () => {
  it("has the 16 Group B members with unique ids", () => {
    expect(TEAM).toHaveLength(16);
    expect(new Set(TEAM.map((m) => m.id)).size).toBe(16);
  });

  it("resolves the author strings writers actually use", () => {
    expect(resolveAuthor("Ciarán Lynch (Path Lead)")?.id).toBe("ciaran-lynch");
    expect(resolveAuthor("Peter")?.id).toBe("peter-kennedy");
    expect(resolveAuthor("Eoin")?.id).toBe("eoin-okelly");
    expect(resolveAuthor("Waleed")?.id).toBe("ahmad-waleed");
    expect(resolveAuthor("Nathan Dobbyn")?.id).toBe("nathan-dobbyn");
    expect(resolveAuthor("Rosie McInerney")?.id).toBe("rose-mcinerney");
  });

  it("returns undefined for template placeholders and unknown names", () => {
    expect(resolveAuthor("Your name")).toBeUndefined();
    expect(resolveAuthor("Your name (Path Lead)")).toBeUndefined();
    expect(resolveAuthor(undefined)).toBeUndefined();
    expect(resolveAuthor("")).toBeUndefined();
  });

  it("looks members up by id", () => {
    expect(getMember("julia-hooper")?.name).toBe("Julia Hooper");
  });

  it("gives everyone exactly one kart on the Credits page", () => {
    const crews = RACE.flatMap((l) => l.crews ?? []);
    const karts = [...RACE.flatMap((l) => [...(l.leads ?? []), ...(l.team ?? [])]), ...crews.map((c) => c.lead)];
    expect(karts.sort()).toEqual(TEAM.map((m) => m.id).sort());
    for (const id of crews.flatMap((c) => c.writers)) expect(getMember(id), id).toBeDefined();
  });

  it("matches the author of every written page to someone on the team", async () => {
    for (const path of getPathSlugs()) {
      const docs = [await getPathHome(path), ...(await Promise.all(getTopicSlugs(path).map((t) => getTopic(path, t))))];
      for (const doc of docs) if (!doc.isPlaceholder) expect(doc.author, doc.file).toBeDefined();
    }
  });
});
