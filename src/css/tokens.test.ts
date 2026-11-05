import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), "utf8");

const css = `${read("./tokens.css")}\n${read("./style.css")}`;
const runtime = read("../styles.ts");

describe("token usage", () => {
  it("keeps alpha colours in the token file", () => {
    const componentCss = read("./style.css");

    expect(componentCss).not.toMatch(/rgba?\(/i);
    expect(componentCss).not.toMatch(/#[0-9a-f]{3,8}\b/i);
  });

  it("gives every theme-dependent token a dark value", () => {
    const tokens = JSON.parse(read("../../tokens.json"));

    for (const group of ["colors", "opacities"]) {
      const missing = Object.entries(tokens[group]).filter(
        ([name, entry]) =>
          !(group === "colors" && !name.startsWith("--color-")) &&
          (typeof entry !== "object" ||
            entry === null ||
            !("value" in entry) ||
            !("dark" in entry)),
      );

      expect(missing, group).toEqual([]);
    }
  });

  it("defines every custom property it reads", () => {
    const defined = new Set(
      [...css.matchAll(/(--[a-z0-9-]+)\s*:/gi)].map((match) => match[1]),
    );
    const runtimeOnly = new Set(["--ascii-fit-size", "--detail-label-width"]);
    const refs = [...`${css}\n${runtime}`.matchAll(/var\((--[a-z0-9-]+)/gi)].map(
      (match) => match[1],
    );
    const missing = [...new Set(refs)].filter(
      (name) => !defined.has(name) && !runtimeOnly.has(name),
    );

    expect(missing).toEqual([]);
  });
});
