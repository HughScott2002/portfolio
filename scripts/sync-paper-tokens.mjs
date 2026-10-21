#!/usr/bin/env node
/**
 * Push tokens.json foundation tokens into the open Paper file.
 * Requires the Paper desktop app (local MCP server).
 *
 *   PAPER_FILE=... npm run tokens:paper
 *   PAPER_FILE=... npm run tokens:paper -- --dry
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const tokens = JSON.parse(readFileSync(`${root}tokens.json`, "utf8"));
const fileId = process.env.PAPER_FILE;
const dry = process.argv.includes("--dry");
const endpoint = process.env.PAPER_MCP_URL ?? "http://127.0.0.1:29979/mcp";

if (!fileId) {
  console.error("Set PAPER_FILE to the Paper file id.");
  process.exit(1);
}

const PROTOCOL_VERSION = "2025-06-18";
let sessionId = null;
let nextId = 1;

async function rpc(method, params = {}, notify = false) {
  const body = { jsonrpc: "2.0", method, params };
  if (!notify) body.id = nextId++;
  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
  };
  if (sessionId) {
    headers["mcp-session-id"] = sessionId;
    headers["MCP-Protocol-Version"] = PROTOCOL_VERSION;
  }
  const response = await fetch(endpoint, { method: "POST", headers, body: JSON.stringify(body) });
  const sid = response.headers.get("mcp-session-id");
  if (sid) sessionId = sid;
  if (notify) return null;
  const text = await response.text();
  const data = text
    .split("\n")
    .filter((line) => line.startsWith("data:"))
    .map((line) => line.slice(5).trim())
    .join("");
  const parsed = JSON.parse(data || text);
  if (parsed.error) throw new Error(JSON.stringify(parsed.error));
  return parsed.result;
}

async function call(name, args) {
  if (!sessionId) {
    await rpc("initialize", {
      protocolVersion: PROTOCOL_VERSION,
      capabilities: {},
      clientInfo: { name: "tokens-sync", version: "1" },
    });
    await rpc("notifications/initialized", {}, true);
  }
  const result = await rpc("tools/call", { name, arguments: { fileId, ...args } });
  if (result.structuredContent) return result.structuredContent;
  const text = (result.content ?? [])
    .map((part) => (part.type === "text" ? part.text : ""))
    .join("\n");
  if (!text) throw new Error(`Empty ${name} response`);
  const split = text.indexOf("}\n{");
  return split === -1 ? JSON.parse(text) : JSON.parse(text.slice(split + 2));
}

function resolve(value, map) {
  return String(value).replace(/var\((--[a-z0-9-]+)\)/gi, (_, name) => {
    if (!(name in map)) throw new Error(`Unknown token ${name}`);
    return resolve(map[name], map);
  });
}

function hexAlpha(alpha) {
  return Math.round(Number(alpha) * 255)
    .toString(16)
    .padStart(2, "0");
}

function normalise(value) {
  if (typeof value === "number") return String(value);
  let text = String(value).trim().toLowerCase();
  const rgba = text.match(/^rgba?\(([^)]+)\)$/);
  if (rgba) {
    const [rgbPart, alphaPart] = rgba[1].split("/").map((part) => part.trim());
    const parts = rgbPart.split(/[\s,]+/).filter(Boolean).map(Number);
    const [r, g, b] = parts;
    let alpha = 1;
    if (alphaPart) {
      alpha = alphaPart.endsWith("%") ? Number(alphaPart.slice(0, -1)) / 100 : Number(alphaPart);
    } else if (parts[3] !== undefined) {
      alpha = parts[3];
    }
    return `#${[r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("")}${hexAlpha(alpha)}`;
  }
  text = text.replace(/\s+/g, "");
  if (/^#[0-9a-f]{3}$/.test(text)) {
    return `#${text
      .slice(1)
      .split("")
      .map((c) => c + c)
      .join("")}ff`;
  }
  if (/^#[0-9a-f]{6}$/.test(text)) return `${text}ff`;
  return text;
}

const colourMap = Object.fromEntries(
  Object.entries(tokens.colors)
    .filter(([, value]) => typeof value === "string")
    .map(([name, value]) => [name, value]),
);

const wanted = [];
function add(name, type, value) {
  wanted.push({ name, type, value });
}

for (const [name, entry] of Object.entries(tokens.colors)) {
  if (!name.startsWith("--color-")) continue;
  const light = typeof entry === "string" ? entry : entry.value;
  const paper =
    typeof entry === "object" && entry.paper
      ? typeof entry.paper === "string"
        ? entry.paper
        : entry.paper.value
      : light;
  add(name, "color", resolve(paper, colourMap));
}
for (const [name, entry] of Object.entries(tokens.fonts)) add(name, "fontFamily", entry.family);
for (const [name, value] of Object.entries(tokens.fontSizes)) {
  add(name, "fontSize", value.endsWith("rem") ? `${Number(value.slice(0, -3)) * 16}px` : value);
}
for (const [name, value] of Object.entries(tokens.fontWeights)) add(name, "fontWeight", Number(value));
for (const [name, value] of Object.entries(tokens.letterSpacing)) add(name, "letterSpacing", value);
for (const [name, value] of Object.entries(tokens.lineHeights)) add(name, "lineHeight", value);
for (const [name, entry] of Object.entries(tokens.opacities)) add(name, "opacity", Number(entry.value));
for (const [name, value] of Object.entries(tokens.spacing)) add(name, "spacing", value);
for (const [name, value] of Object.entries(tokens.radii)) add(name, "radius", value);
for (const [name, value] of Object.entries(tokens.containers)) add(name, "container", value);

function normOpacity(value) {
  const text = String(value).trim();
  return text.endsWith("%") ? Number(text.slice(0, -1)) / 100 : Number(text);
}

function normLineHeight(value) {
  const text = String(value).trim();
  return text.endsWith("%") ? Number(text.slice(0, -1)) / 100 : Number(text);
}

function normLength(value) {
  const text = String(value).trim().toLowerCase();
  const match = text.match(/^(-?\d*\.?\d+)(px|rem|%)?$/);
  if (!match) return text;
  const number = Number(match[1]);
  if (match[2] === "rem") return `${number * 16}px`;
  if (match[2] === "%") return `${number}%`;
  return `${number}px`;
}

function sameValue(token, found) {
  switch (token.type) {
    case "opacity":
      return normOpacity(found.value) === normOpacity(token.value);
    case "lineHeight":
      return normLineHeight(found.value) === normLineHeight(token.value);
    case "fontSize":
    case "spacing":
    case "radius":
    case "container":
    case "breakpoint":
      return normLength(found.value) === normLength(token.value);
    default:
      return normalise(found.value) === normalise(token.value);
  }
}

let existingTokens;
try {
  existingTokens = [];
  let cursor;
  do {
    const page = await call("get_tokens", cursor ? { cursor } : {});
    existingTokens.push(...(page.tokens ?? []));
    cursor = page.nextCursor;
  } while (cursor);
} catch (error) {
  console.error(`Cannot read Paper tokens at ${endpoint}. Is the desktop app running?\n${error.message}`);
  process.exit(1);
}

const current = new Map(existingTokens.map((token) => [token.name, token]));

const updates = [];
const creates = [];

for (const token of wanted) {
  const found = current.get(token.name);
  if (!found) {
    creates.push(token);
    continue;
  }
  if (!sameValue(token, found)) {
    updates.push({ ...token, from: found.value });
  }
}

console.log(`Paper: ${wanted.length} tokens, ${updates.length} updates, ${creates.length} new`);
for (const token of updates) console.log(`  ~ ${token.name}: ${token.from} -> ${token.value}`);
for (const token of creates) console.log(`  + ${token.name}: ${token.value}`);

if (dry) process.exit(0);

if (creates.length) {
  await call("create_tokens", {
    tokens: creates.map(({ name, type, value }) => ({ name, type, value })),
  });
}
if (updates.length) {
  await call("set_tokens", {
    tokens: updates.map(({ name, value }) => ({ name, value })),
  });
}
console.log("Paper tokens synced");
