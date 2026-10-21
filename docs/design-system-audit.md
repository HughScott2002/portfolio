# Design system audit

Date: 2026-10-21
Scope: `src/css/style.css`, `index.html`, Paper file `Portfolio` (`01M5FR54E0729H8ATH9J80M8QN`)
Method: read the 1,327-line stylesheet, 71 Paper tokens, 16 artboards; sampled computed styles and JSX per frame; measured contrast.

Verdict: the visual language is coherent, the system underneath is not. Two foundations are broken: the token source is split between code and Paper, and alpha/elevation values bypass tokens. Dark mode works in prod but Paper cannot represent it. Fix those before touching components.

## Status

- P0-1 implemented: `tokens.json` → `src/css/tokens.css` + Paper sync (#8).
- P0-2 implemented: alpha/glass/elevation tokens; code has no `rgba()`; Paper frames use tokens (#9).
- P0-3: #10. P1: #11–#16. P2: #17–#22. Icons: #7.
- Workflow: `docs/tokens.md`.

## Reconciliation after #8 / #9

Verified 2026-10-21 against commit `0900ffb`, current code, live Paper tokens,
the Color specimen, and the exported JSX and screenshot of `13 Dark theme`.
The findings below this section are the original baseline, not a fresh work list.

### Already implemented — preserve, do not rebuild

| Capability | Evidence | Status |
|---|---|---|
| Light, dark, and system preferences | `src/shell/theme.ts:30–79`; startup/system-change wiring in `src/main.ts:697–706` | Exists; keep runtime behavior |
| Canonical theme values | `tokens.json:23–61`: 39 semantic colours, all with light/dark values; 26 differ | Done |
| Dark opacity | `tokens.json:102–104`: tutorial glow `0.38` / `0.55` | Done |
| Generated dark CSS | `scripts/build-tokens.mjs:47–81` emits `:root[data-theme="dark"]` | Done |
| Dark parity guard | `src/css/tokens.test.ts:18–33`; generator also rejects missing dark values | Done; do not add a duplicate test |
| Alpha and elevation | Semantic colours plus three composites in `src/css/style.css:19–29` | Code implemented; preserve recipes |
| Light Paper sync | `scripts/sync-paper-tokens.mjs:124–145` resolves light values | Implemented, not dark-aware |
| Interface font | `--font-interface` exists in canonical source and live Paper | Foundation portion of #14 already done; bindings still need checking |
| 12px spacing | `--spacing-12` exists in canonical source and live Paper | Foundation portion of #12 already done |

### Remaining representation gaps — #10

1. **Sync ignores existing dark data.** It reads `entry.value` (or a Paper
   override), never `entry.dark`; opacity sync also only reads `entry.value`.
   Extend this adapter, not the site's theme implementation.
2. **Paper dark tokens are partial and independently maintained.** Live Paper
   has 12 `--color-dark-*` tokens: eight earlier colours plus four alpha tokens.
   The earlier claim that only four dark tokens existed was incorrect.
3. **Dark frame is only partly bound.** Glass, border, and command glow now use
   Paper-only tokens (the original literal-alpha finding is stale). Text,
   titlebar, links, banner, SVG fills, and prompt pieces still include literal
   colours. Its GitHub icon has a black fill against the dark surface.
4. **Dark surface representation differs from code.** Paper's dark frame uses
   a 38%-alpha purple border; current code's `--color-surface-border` is opaque
   purple in both themes, with a separate runtime window-border rule. Code uses
   shared theme-aware elevation; the exported dark terminal surface has no
   `boxShadow`. Mirror current rendered roles, not the old issue's values.
5. **Swatch roles are misleading.** The live Color specimen has six dark
   swatches, not seven. Its `bg` uses `#1E1E24`; current code's page fallback is
   black with a sky image, while `--color-surface.dark` is `#1E1E24` and terminal
   glass is black at 90% alpha. These are distinct roles, not a reason to change
   the working page background.
6. **Dark component coverage is partial.** The existing terminal frame is a
   useful starting point, not a full dark counterpart for the component set.
   Check tutorial, input/focus, and controls using the existing dark values.

### Drift and boundaries

- Dry sync checks 78 canonical tokens, not the total Paper token count.
- Current dry run reports one mismatch: Paper `--color-link-hover-bg` is
  `#FFD21E`; canonical light value resolves to `#C4A000`. No sync was applied:
  preserve the Paper edit until its intent is confirmed.
- #10's parity-test acceptance is already met in code; its Paper binding and
  visual-parity acceptance remains unfinished. Reuse #10; do not file duplicate
  work. #14 and #12 likewise need residual-work checks, not blanket reimplementation.
- Paper edits must preserve existing layout and intentional visual decisions.
  Prefer native theme binding if supported; otherwise derive both Paper sets
  from the same canonical entries, never hand-maintain another dark palette.
- This is a theme-representation reconciliation, not a new accessibility,
  performance, or responsive audit. No new production browser captures were
  taken; rendered site/Paper parity must be checked during the adapter work.

Verification: all 20 tests across 11 files pass; production build and generated
token drift check pass. Paper dark screenshot confirms the existing frame is
present and editable, but its icon contrast and prompt/text spacing need targeted
attention. No site or Paper design changes were made during this audit.

---

## P0 — foundations

### P0-1 Two token systems, no shared vocabulary

| | Paper | Code |
|---|---|---|
| Count | 71 | 91 unique props |
| Text | `--color-text` | `--text` |
| Link | `--color-link` | `--link` |
| 16px space | `--spacing-16` | `--space-md` |
| 16px type | `--text-16` | `--terminal-font-size: 1rem` |

Same values, different names, zero overlap. Every change must be made twice.

Already drifted:

- Paper-only: `--color-surface-2 #F8F7F4`, `--color-text-muted #5B5766`, `--color-ring #F2F2F7`, `--color-dark-border #3A3A4E`, `--color-dark-muted #A7A7B4`.
- Code-only (20+): `--surface-border`, `--surface-ring`, `--surface-shadow-1/2`, `--surface-highlight`, `--focus-ring`, `--prompt-focus`, `--command-glow`, `--autocomplete-text`, `--valid-command-text`, `--prompt-default`, `--input-text`, `--titlebar-text`, `--link-highlight-text`, all `--tutorial-*`.

Fix: one canonical `tokens.json`; generate `tokens.css` and sync Paper names from it. Canonical names = the shipped CSS semantic names.

### P0-2 Alpha, glass, and elevation are literals

13 of 16 component frames contain hard-coded hex. 15 unique alpha values, including:

`#24313f1f` `#24313f21` `#24313f12` `#24313f0d` `#ffffffd9` `#5277c338` `#000000e6` `#7e7ebf61` `#3465a447` `#f26d5038` `#00000024` `#0000000f` `#d3d7cfb3` `#4e9a0642` `#ffffff2e`

The system has no alpha ramp, glass tokens, or elevation scale. Code repeats the same problem: `rgba()` literals at `style.css:596`, `597`, `620`, `1000`, `1001`, `1186`.

Fix: add `--surface-glass`, `--surface-glass-border`, `--elevation-1/2/3`, `--glow-command`, `--ring-inset`; replace literals in both code and Paper.

### P0-3 Dark mode works in prod, but Paper cannot represent it

- Prod: `:root[data-theme="dark"]` overrides 25 semantic tokens and works. No bug in the shipped site.
- Paper: the Color page has 7 dark swatches and no theme mode. `13 Dark theme` is a one-off frame using literal `#000000e6`, `#7e7ebf61`, `#3465a447`.
- Paper `--color-dark-border #3A3A4E`; code uses `rgba(126, 126, 191, 0.38)`.
- Paper documents `#1E1E24` as dark page bg, but `--adwaita-dark-bg` is unused in prod — `--bg` stays `#000`. Remove the swatch or implement it.

Fix: one semantic token set with theme overrides; Paper gets a real dark mode (or two token sets) instead of `--color-dark-*` copies. Add a test that every semantic token has a dark value and no frame contains a literal colour.

---

## P1 — visible system

### P1-4 Type scale does not match usage

Documented: `40 / 32 / 24 / 20 / 16 / 15 / 14 / 12`.
Used: `24 / 20 / 16 / 15 / 14 / 13 / 12 / 11`.

- `11px` artboard labels on all 16 frames — not in the scale.
- `13px` mobile prompt and whoami — not in the scale (code: `0.8125rem`, `style.css:1231`).
- `18px` mobile whoami name — not in the scale (`style.css:1219`).
- `32` and `40` exist only in the Type specimen; unused in components and code.
- Line heights are a zoo: `13 / 14 / 16 / 18 / 20 / 21.7 / 23.25 / 24.8px / 125%`. `--leading-*` is applied in 3 of 14 frames; the rest use px literals.

Fix: add `label 11/14 + 0.08em`, `mono 15/23.25`, `body 15/24`, `display 24/30`; delete or use 32/40; bind leading tokens per style.

### P1-5 Spacing scale is not a ramp

Tokens: `4 / 8 / 12 / 16 / 24 / 32 / 40 / 64`.
Actual: `20px` is the dominant gap in every artboard; `6`, `7`, `56` appear in components. Code has no 12px token despite 12px being used throughout (`--space-sm` is 8, `--space-md` is 16).

Fix: complete the 4px ramp (`... 16 / 20 / 24 / 32 / 40 / 48 / 64`), add 12 to code, ban values outside the ramp.

### P1-6 Radius is inconsistent

Documented: `4 / 10 / 12 / 14 / 20 / 24 / 999`.

- `09 Terminal window` and `13 Dark theme` use `18px` — not in the scale.
- `14 Mobile` uses `12px`; code resolves `clamp(10px, 3vw, 14px)` to ~`13.1px` at 438px.
- Only `999px` is bound to a token in frames; `4/10/12/24` are literals.

Fix: pick one scale, add or remove 18, bind every radius, mirror the responsive radius rule in Paper.

### P1-7 Three font families, two tokens

Product uses Geist, Geist Mono, and system-ui (`--font-interface`, `style.css:5`). Paper has only `--font-sans` and `--font-mono`. Banner contact rows hard-code `system-ui, sans-serif` in Paper; the product renders them in Geist (inherited from body). At 16px this is visible.

Fix: add `--font-interface`; decide per element: Geist for content, system-ui for chrome only; remove hard-coded families.

### P1-8 Icons mix four styles

Tracked in #7. Tabler + documented brand exceptions.

### P1-9 State coverage is incomplete

- `08 Controls`: link, two button variants, pager. No hover, pressed, focus, disabled, loading.
- `12 Input states`: focus only. No disabled, error, or loading.
- No state tokens (hover surface, pressed surface, disabled opacity).

Fix: state matrix for Link / Button / Input / IconButton, with tokens per state.

### P1-10 Focus ring fails non-text contrast

`--focus-ring` is 34% alpha:

| Theme | Rendered | Contrast | Required |
|---|---|---|---|
| Light | `#C4D1EB` on white | **1.54:1** | 3:1 |
| Dark | `#2B3F4E` on black | **1.92:1** | 3:1 |

Links survive because focus also paints a yellow background with black text. Buttons, close, and suggestions rely on the outline alone. `style.css:527`, `780`, `925`, `1130`.

Fix: solid ring — `#3465A4` light (5.93:1), `#7EBAE4` dark (7.92:1) — or 2px solid plus 2px offset.

---

## P2 — hygiene

### P2-11 Motion has no tokens

Durations: `140 / 160 / 180 / 1000 / 24000ms`.
Easings: `ease-out`, `cubic-bezier(0.2, 0, 0, 1)`, `steps(1, end)`, `linear`.
`prefers-reduced-motion` is handled (`style.css:1308`) — keep that.

Fix: `--duration-fast/base/slow`, `--ease-out`, `--ease-step`; document the cursor blink and glow loop.

### P2-12 Elevation is undocumented

`Surfaces` shows fills only. The terminal uses a four-layer shadow, inset highlight, and `blur(8px)`. There is no elevation scale.

Fix: add elevation 0/1/2/overlay with exact layer recipes.

### P2-13 Naming and aliasing

- `--color-ring` is a neutral inset (`#F2F2F7`), but “ring” normally means focus. The real focus ring is not in Paper.
- Values are duplicated instead of aliased: `link = banner = #3465A4`; `yellow = link-hover = #C4A000`; `dark link = dark command = #7EBAE4`.
- Paper-only `--color-surface-2`, `--color-ring`, `--color-dark-border` are unused in frames.

Fix: primitive → semantic aliases; one source per value.

### P2-14 Artboard numbering

- Two `08`s: `08 Tutorial modal Welcome` and `08 Controls`.
- `07 Tutorial modal` sits after the 08.
- `docs/paper-component-port.md` says 15 frames; the file has 16.

Fix: `07a / 07b`, renumber, update the doc.

### P2-15 Documentation drift

- Doc claims “Paper does not stroke SVG paths”. False — the stroke email renders correctly (verified after the icon fix).
- Doc says contact icons were substituted because of that limit. The exact site icons can now be used.
- Frame count is stale.

### P2-16 Dead tokens

Code: `--space-2xl`, `--p10k-orange`, `--p10k-red`, `--adwaita-light-bg`, `--adwaita-dark-bg`, `--border`.
Paper: `--color-surface-2`, `--color-ring`, `--text-32`, `--text-40`, `--spacing-64`, `--breakpoint-900`, `--breakpoint-1280` (unused by code).

Fix: delete or use. Dead tokens are documentation debt.

---

## What is solid

- Contrast of shipped text passes AA: text 15.97, link 5.93, command 6.21, prompt 6.19, autocomplete 9.65; dark text 15.23, dark link 7.92.
- Touch targets: 44px on buttons and on coarse pointers; 32px minimum on desktop links (above the 24px WCAG floor).
- Dark mode works in prod: 25 semantic overrides, correct text/link/command contrast.
- `prefers-reduced-motion` is implemented.
- Artboard rhythm is consistent: 32px pad / 20px gap, modals 40px.
- Base surfaces, text, link, and command tokens are correct and bound.
- Paper icons now render correctly.

## Fix order

1. P0-1/2/3 — one token file, alpha/elevation tokens, Paper dark mode.
2. P1-4/5/6/7 — type, space, radius, font tokens; rebind all frames.
3. P1-10 — focus ring.
4. P1-9 — state matrix.
5. P1-8 — icon migration (#7).
6. P2 — motion, elevation docs, naming, numbering, docs.
