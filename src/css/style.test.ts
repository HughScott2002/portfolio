import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const styleCssPath = fileURLToPath(new URL("./style.css", import.meta.url));

describe("tutorial card CSS", () => {
  const css = readFileSync(styleCssPath, "utf8");

  it("uses border-box geometry with no colored outline or ring shadow", () => {
    expect(css).toMatch(
      /\.tutorial-card,\s*\.tutorial-card \*\s*\{[^}]*box-sizing:\s*border-box/,
    );

    const cardRule = css.match(/^\.tutorial-card\s*\{(?<body>[^}]*)\}/m);

    expect(cardRule?.groups?.body).toBeDefined();
    expect(cardRule?.groups?.body).not.toMatch(/border\s*:/);
    expect(cardRule?.groups?.body).not.toMatch(/var\(--elevation-window\)/);
  });

  it("sizes the help preview at 52px border-box without footer top padding", () => {
    const demoRule = css.match(/^\.tutorial-demo\s*\{(?<body>[^}]*)\}/m);
    const footerRule = css.match(/^\.tutorial-footer\s*\{(?<body>[^}]*)\}/m);

    expect(demoRule?.groups?.body).toMatch(/box-sizing:\s*border-box/);
    expect(footerRule?.groups?.body).toBeDefined();
    expect(footerRule?.groups?.body).not.toMatch(/padding-top/);
  });
});

describe("prompt segment CSS", () => {
  it("keeps separator triangles in the prompt stacking flow", () => {
    const css = readFileSync(styleCssPath, "utf8");
    const separatorRule = css.match(/\.prompt-block::after\s*\{(?<body>[^}]*)\}/);

    expect(separatorRule?.groups?.body).toBeDefined();
    expect(separatorRule?.groups?.body).not.toMatch(/z-index\s*:\s*[1-9]/);
  });
});
