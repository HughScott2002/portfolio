# Paper Welcome Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Port the two approved Paper welcome masters faithfully without changing the terminal or images.

**Architecture:** Adapt the existing vanilla tutorial step data and renderer. Reuse close, focus, replay, storage and help handlers; retain existing theme tokens. Self-host original images and one small Bodoni Moda font file.

**Tech Stack:** TypeScript, CSS, Vite, Vitest; no new runtime dependencies.

**Spec:** `docs/superpowers/specs/2026-11-04-paper-welcome-design.md`

## Global Constraints

- Preserve original images byte-for-byte and all unrelated user changes.
- Only the two Components-page masters are visual authority; no Paper edits or draft promotion.
- Desktop card 341px × 427px, 20px inset and radius; adapt without clipping at 320px and short heights.
- Preserve Escape, focus containment/restoration, 30-day storage, replay and Try it! running help.
- Keep Paper copy, existing theme tokens and reduced-motion support.
- No new dependencies, commits, PRs, deployment, terminal redesign or API integration in the website.

## Review Focus

- Font unavailable: readable fallback heading without overflow or invisible text.
- Narrow/zoomed/short viewport: all copy and actions remain reachable by touch and keyboard.
- Focused Back becomes disabled after navigation: focus moves to an enabled control.
- Close and immediate replay: no duplicate listeners, stale removal or lost terminal focus.
- Theme and images: contrast remains usable without filtering or recoloring artwork.

---

### Task 1: Preserve artwork and self-host font

**Files:** create `public/tutorial/astronaut.jpg`, `public/tutorial/hugh-cat.png`, `src/css/font/BodoniModa-Bold-latin.woff2`, `public/tutorial/BodoniModa-OFL.txt`, and `public/tutorial/SOURCES.md`.

**Interfaces:** supplies stable image URLs `/tutorial/astronaut.jpg` and `/tutorial/hugh-cat.png`; font URL is imported from the existing stylesheet in Task 2. No existing source file is edited.

- [x] Download original image URLs from the parent-provided Paper export, without conversion or recompression. Verify downloaded bytes against repeat-fetch hashes and inspect dimensions.
- [x] Obtain an upstream Bodoni Moda 700 WOFF2 Latin subset at display optical size (60). Download upstream OFL notice into public/ so it ships; record exact URLs, SHA-256 hashes and font byte size in SOURCES.md. Do not install a font tool.
- [x] Verify image signatures and WOFF2 signature; ensure font is under 40KB and no remote runtime request is needed. Asset acquisition is configuration, not feature logic.
- [x] Write bounded task report with sources and verification evidence. Independent review passed after license-location correction; no commit.

### Task 2: Port two cards into existing tutorial

**Files:** modify `src/shell/tutorial.ts`, `src/shell/tutorial.test.ts`, tutorial-only sections of `src/main.ts`, tutorial-only sections and font declaration of `src/css/style.css`; add focused tests only if they exercise the new contract.

**Interfaces:** retain existing storage and navigation functions. Extend TutorialStep with `variant: "welcome" | "intro"`, `image`, `imageAlt`, and `actionLabel`; existing title/body/command remain. Task 1 supplies both assets and font. Keep `openTutorial`, `closeTutorial`, `finishTutorial` integration unchanged except local accessibility fixes required by new rendering.

- [ ] Update tutorial tests first: exactly two variants, WELCOME/GO first, introduction/Try it! and help second, local image URLs, meaningful cat alt, navigation boundaries and unchanged storage behavior. Run `bun run test src/shell/tutorial.test.ts` and capture expected failure before implementation.
- [ ] Implement the two step records and markup/rendering from the exact parent-authored brief. Match source composition; first pager target on introduction performs Back. Keep every visible small control inside a 44px target without spreading the visual pager marks apart.
- [ ] Replace scoped tutorial CSS: original photograph and cat image, normal-size geometry, 60px/72px Bodoni welcome heading with responsive sizing, source-sized pills and dots, readable intro. Preserve theme tokens and reduced motion; remove obsolete tutorial-only glow styling.
- [ ] Verify tests and build using `bun run test` and `bun run build`. Parent browser checks both cards at desktop/mobile and short heights, dark mode, font blocked, keyboard traversal, immediate replay and help completion.
- [ ] Self-review scoped diff and write report. Parent dispatches independent task review and final Codex review. No commits.

### Parent verification and completion

- [ ] Address review findings through the original implementer; independently inspect rendered screenshots against Paper.
- [ ] Run all tests, production build, diff whitespace check and Impeccable detector on changed UI files.
- [ ] Record verification evidence and actual Jev usage in the ledger. Preserve user edits and report residual limits; do not ship or merge.
