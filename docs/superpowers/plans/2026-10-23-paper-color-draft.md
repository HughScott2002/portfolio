# Paper Color Draft Implementation Plan

> Execute inline with `executing-plans`. Paper-only work uses canvas inspection,
> screenshots and source fingerprints instead of software TDD or git commits.

**Goal:** Build the approved first slice: separate color and link/button-state
foundations, demonstrated on copies of current components.

**Architecture:** Add a new draft page and draft-only semantic tokens. Duplicate
live component subtrees; alter only copies. Keep current terminal layout and
welcome-only imagery. User controls promotion and retirement.

**Tech Stack:** Paper MCP, existing Geist typography and Paper components.

**Spec:** Approved chat brief, 2026-10-23: “Proposed first slice” and “Yes do it”.

## Global Constraints

- No original edits, shared-token changes, master promotion, Dump moves, or code sync.
- Make every component mobile-friendly.
- Photo-led styling stays welcome-only; preserve terminal layout and identity.
- Keep `whoami` untouched.
- Canvas text is names or actual UI copy; explanations stay in chat/docs.
- Derive component examples from current source subtrees, not redraws.
- Persist draft source/copy mappings without changing registered masters.

## Review Focus

- Shared token edits could alter originals: compare baseline values after work.
- Draft copies could lose images or structure: compare exports and screenshots.
- Hover padding could shift labels: reserve identical geometry across states.
- Narrow previews could clip text: inspect at 320px and use fit-content height.
- Keyboard/touch affordances could be unclear: show solid focus and 44px targets.

## Task 1: Isolated draft workspace

**Artifacts:** New Paper page; this plan; draft mappings in
`docs/paper-components.json` (existing master mappings preserved).

- [x] Capture original component exports and token baseline.
- [x] Create `Design System — Draft` and draft-only tokens.
- [x] Verify existing tokens retain their values; no original subtree is edited.

## Task 2: Color and interaction foundations

**Inputs:** Draft page and `--color-draft-*` tokens from Task 1.
**Outputs:** Color roles, link/button state artboards, copied terminal examples.

- [x] Show coordinated neutral, blue, violet and semantic-status roles.
- [x] Create link and button default/hover/focus/pressed/disabled examples
  from existing controls; retain geometry across states.
- [x] Apply palette to copied prompt/help output and both welcome cards.
- [x] Add narrow examples without changing originals or main terminal identity.
- [x] Screenshot each meaningful section; fix fit, contrast and alignment.

## Task 3: Verify and hand back

- [x] Compare original exports and token values with baseline.
- [x] Check copied component structure, actual styles and 320px fit.
- [x] Record source/copy mapping and final evidence below.
- [x] Release working indicators and link draft for user review; stop this slice.

## Execution Notes

- Scope is external Paper design, not application implementation: no worktree,
  app tests, package installation, runtime behavior changes or commits required.
- No other foundations will be rebuilt before user reviews this first slice.
- User steering: preserve shipped terminal backgrounds, not flat substitutes.
  Light glass is 85% white; dark glass is 90% black; backdrop blur is 8px.
  Preview background uses the exact `public/sky-background.webp` asset.
- Ruling: mobile prompt hides device/system metadata and tightens segment
  padding; identity/path stay visible at 320px. No shipped behavior changes.
  Cost if rejected: revise the narrow preview only.
- Mobile welcome uses the existing image assets; only responsive sizing changes.
- Corrected mobile card order and a truncated heading, retained original copy,
  and enlarged close targets without enlarging their visible red dots.
- Fresh-context visual review found no actionable issues in state/mobile boards.
  Shipped-glass previews were also checked after the background clarification.

## Verification Evidence

- Original token baseline: 109 tokens; FNV-1a of JSON export `cda3c367`.
- Original JSX baselines (FNV-1a, excluding the token metadata header):
  `1-0:1ffe4198`, `2-0:97fd4dc7`, `3-0:31acd4bb`, `4-0:ab19185d`,
  `5-0:c743710d`, `6-0:960d52ff`, `669-0:ee649e17`, `8-0:894a371b`,
  `U0-0:b6f64f0b`, `US-0:cc6687a7`, `UZ-0:9c1e6a49`, `109-0:179cbae`,
  `4NH-0:f3dafd55`, `4SM-0:8a539c77`, `5O5-0:7c82df1`, `594-0:ce7e9851`,
  `5YF-0:5e66e12b`, `9-0:4e3fc988`, `A-0:92cd66b5`, `B-0:7e8fd6c9`,
  `C-0:adccaac1`.
- Pre-draft registry JSON hash:
  `65115df5d066130f379b09be19d3115a1b475ad71180945fa1d8d68f34eaa31f`.
  Removing only the added `drafts` field must reproduce this value.
- Link/command text contrast on the darkest possible 85%-white glass is
  4.514:1 / 4.503:1. White on primary/success/secondary exceeds 6:1.
- Light/dark focus rings exceed 6:1 / 8:1 on their sample backgrounds.
- Canvas checks do not prove browser behavior, keyboard operation or real hitboxes.
- Final comparison: all 21 original JSX fingerprints and all 109 original tokens
  match baseline. Registry data excluding the new `drafts` field is unchanged.
- Eight new draft artboards; 23 draft-only tokens; no source promotion or code sync.
- All five link states retain transparent 112px-wide, 44px-high targets, with
  text-sized 20px-high highlights and 2px horizontal highlight padding.
  Buttons and close targets measure 44px high. Narrow content measures 288px
  within 320px boards; the full welcome heading wraps to two lines.
- Dark terminal glass uses exact 90% alpha from code, not the existing Paper
  token's rounded 8-bit `#000000E6` value. The original token remains unchanged.
- Registry JSON/schema assertions and `git diff --check` passed.

## Follow-up: Welcome Background Comments

- Feedback: Welcome B must share the terminal glass background in both themes.
- Cause: desktop/mobile backing layers still used the opaque subtle-surface token.
- Replaced both light backings with the terminal light-glass token and 8px blur.
- Added dark desktop/mobile copies using the terminal dark-glass token and 8px
  blur, with readable dark-theme text, demo, button and pager colors.
- Existing welcome imagery, layout, copy, source masters and shared tokens retained.
- Screenshots checked for all four variants: spacing, type, contrast, alignment
  and fit remain sound; mobile heading is complete. Registry records new copies.

## Follow-up: Link Padding

- Feedback: link padding makes hover look like a button.
- Separated visible highlights from the existing transparent interaction bounds.
  Desktop/mobile highlights use 1px vertical and 2px horizontal padding at 20px
  height; all states retain identical text placement and 44px-high targets.
- Moved existing label/icon nodes into highlight frames; retained colors and
  placed the focus ring around the text-sized highlight.
- Desktop/mobile screenshots confirm aligned labels and clear distinction from
  buttons. No button, source-master, shared-token or application-code changes.
