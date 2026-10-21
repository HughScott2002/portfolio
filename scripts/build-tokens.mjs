#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const source = `${root}tokens.json`;
const target = `${root}src/css/tokens.css`;

const groups = [
  ["colors", "colors"],
  ["fonts", "fonts"],
  ["fontSizes", "type"],
  ["fontWeights", "weight"],
  ["letterSpacing", "tracking"],
  ["lineHeights", "leading"],
  ["opacities", "opacity"],
  ["spacing", "spacing"],
  ["radii", "radius"],
  ["containers", "containers"],
];

const tokens = JSON.parse(readFileSync(source, "utf8"));

const names = new Set();
for (const [key] of groups) {
  for (const name of Object.keys(tokens[key] ?? {})) {
    if (names.has(name)) throw new Error(`Duplicate token ${name}`);
    names.add(name);
  }
}

for (const [key] of groups) {
  for (const [name, entry] of Object.entries(tokens[key] ?? {})) {
    if ((name.startsWith("--color-") || key === "opacities") && (typeof entry === "string" || !entry.dark)) {
      throw new Error(`${name} needs light and dark values`);
    }
    const values = typeof entry === "string" ? [entry] : Object.values(entry);
    for (const value of values) {
      if (typeof value !== "string") continue;
      for (const [, ref] of value.matchAll(/var\((--[a-z0-9-]+)\)/gi)) {
        if (!names.has(ref)) throw new Error(`${name} references unknown ${ref}`);
      }
    }
  }
}

function line(name, entry, mode) {
  if (typeof entry === "string") return `  ${name}: ${entry};`;
  if (mode === "dark") return `  ${name}: ${entry.dark};`;
  if (entry.stack) return `  ${name}: ${entry.stack};`;
  return `  ${name}: ${entry.value};`;
}

function section(mode) {
  const out = [];
  for (const [key, label] of groups) {
    const entries = Object.entries(tokens[key] ?? {});
    const visible = entries.filter(([, entry]) => {
      if (typeof entry === "string") return mode === "light";
      return mode === "dark" ? entry.dark !== undefined : true;
    });
    if (!visible.length) continue;
    out.push(`  /* ${label} */`);
    for (const [name, entry] of visible) out.push(line(name, entry, mode));
    out.push("");
  }
  if (out.at(-1) === "") out.pop();
  return out.join("\n");
}

const css = `/* Generated from tokens.json by scripts/build-tokens.mjs. Do not edit. */

:root {
${section("light")}
}

:root[data-theme="dark"] {
  color-scheme: dark;

${section("dark")}
}
`;

if (process.argv.includes("--check")) {
  let current = "";
  try {
    current = readFileSync(target, "utf8");
  } catch {
    console.error(`Missing ${target}. Run: npm run tokens:build`);
    process.exit(1);
  }
  if (current !== css) {
    console.error(`Stale ${target}. Run: npm run tokens:build`);
    process.exit(1);
  }
  console.log("tokens.css is up to date");
} else {
  writeFileSync(target, css);
  console.log(`Wrote ${target}`);
}
