import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import {
  getNavTree,
  getPathHome,
  getPathSlugs,
  getReadingOrder,
  getTopic,
  getTopicSlugs,
} from "../lib/content.js";

describe("content loader", () => {
  it("finds all four paths", () => {
    expect(getPathSlugs()).toEqual(["founder", "mnc", "not-for-profit", "startup"]);
  });

  it("finds at least four topics per path", () => {
    for (const pathSlug of getPathSlugs()) {
      expect(getTopicSlugs(pathSlug).length).toBeGreaterThanOrEqual(4);
    }
  });

  it("picks up a section that isn't named content.md", async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "content-"));
    const dir = path.join(root, "content", "founder", "ethics");
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "a-notes.md"), "Notes without frontmatter");
    fs.writeFileSync(path.join(dir, "my-section.md"), ["---", "title: Ethics", "---", "Hello"].join(os.EOL));
    const cwd = vi.spyOn(process, "cwd").mockReturnValue(root);
    try {
      vi.resetModules();
      const content = await import("../lib/content.js");
      expect(content.getTopicSlugs("founder")).toEqual(["ethics"]);
      expect((await content.getTopic("founder", "ethics")).file).toBe("content/founder/ethics/my-section.md");
    } finally {
      cwd.mockRestore();
      vi.resetModules();
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it("orders written topics by topic_order and puts unstarted templates last", () => {
    const topics = (path: string) => getNavTree().find((p) => p.slug === path)?.topics ?? [];
    expect(topics("founder")[0]?.slug).toBe("contract-negotiations");
    expect(topics("startup").at(-1)?.slug).toBe("intellectual-property");
  });

  it("loads a path home page with frontmatter and rendered html", async () => {
    const home = await getPathHome("founder");
    expect(home.frontmatter.path).toBe("founder");
    expect(home.contentHtml).toContain("<h2");
    expect(home.author?.id).toBe("ciaran-lynch");
  });

  it("falls back to the path label for an unwritten home page", async () => {
    // Every real home page is now written, so test against a copy of the blank template.
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "content-"));
    const dir = path.join(root, "content", "mnc");
    fs.mkdirSync(dir, { recursive: true });
    fs.copyFileSync(path.join(process.cwd(), "content", "_template", "home.md"), path.join(dir, "home.md"));
    fs.copyFileSync(path.join(process.cwd(), "content", "mnc", "world.yaml"), path.join(dir, "world.yaml"));
    const cwd = vi.spyOn(process, "cwd").mockReturnValue(root);
    try {
      vi.resetModules();
      const content = await import("../lib/content.js");
      const home = await content.getPathHome("mnc");
      expect(home.isPlaceholder).toBe(true);
      expect(home.title).toBe("Joining an MNC");
      expect(home.isEmpty).toBe(true);
    } finally {
      cwd.mockRestore();
      vi.resetModules();
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it("loads a topic with frontmatter, html and a file reference", async () => {
    const topic = await getTopic("founder", "finance-valuation");
    expect(topic.frontmatter.path).toBe("founder");
    expect(topic.contentHtml).toContain('data-answer="31.5"');
    expect(topic.file).toBe("content/founder/finance-valuation/content.md");
  });

  it("throws for a folder with no section", async () => {
    await expect(getTopic("founder", "does-not-exist")).rejects.toThrow();
  });

  it("lists every page in reading order", () => {
    const order = getReadingOrder();
    expect(order[0]).toEqual({ href: "/founder", title: "Becoming a founder" });
    const topicCount = getPathSlugs().reduce((n, p) => n + getTopicSlugs(p).length, 0);
    expect(order).toHaveLength(getPathSlugs().length + topicCount);
  });
});
