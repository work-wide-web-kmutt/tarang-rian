import { spawnSync } from "node:child_process";
import path from "node:path";

import { describe, expect, it } from "vite-plus/test";

const root = path.resolve(import.meta.dirname, "../..");

function generate(configPath: string) {
  return spawnSync(
    process.execPath,
    ["scripts/generate-content-collections.ts", configPath],
    { cwd: root, encoding: "utf-8" }
  );
}

describe("course checks", () => {
  const fixtures = generate("scripts/__test__/fixtures/content-collections.ts");

  it("fails the command when a course file is invalid", () => {
    expect(fixtures.status).toBe(1);
  });

  it.each([
    ["invalid-time.md", "class,0,start: Use a 24-hour time"],
    ["ends-before-start.md", "class,0,end: The class must end after it starts"],
    ["ends-at-start.md", "class,0,end: The class must end after it starts"],
    ["wrong-year.md", "it belongs in courses/2025/1/"],
    ["wrong-semester.md", "it belongs in courses/2026/2/"],
    [
      "duplicate-b.md",
      "already in this term, in courses/2026/1/duplicate-a.md",
    ],
    ["unknown-tag.md", 'Unknown tag "Gened"'],
  ])("reports %s", (file, message) => {
    const report = fixtures.stderr
      .split("\n\n")
      .find((entry) => entry.startsWith(`courses/2026/1/${file}\n`));

    expect(report).toContain(message);
  });

  it("reports nothing else", () => {
    expect(fixtures.stderr.match(/^courses\//gmu)).toHaveLength(7);
  });

  it("accepts the repository's own courses", () => {
    expect(generate("content-collections.ts")).toMatchObject({
      status: 0,
      stderr: "",
    });
  });
});
