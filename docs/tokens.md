# Tokens

Source of truth: `tokens.json`.
Generated file: `src/css/tokens.css` — do not edit by hand.
Paper mirror: design tokens in the `Portfolio` file, pushed by script.

## Workflow

```sh
# after editing tokens.json
npm run tokens:build

# push the same values into the open Paper file
PAPER_FILE=01M5FR54E0729H8ATH9J80M8QN npm run tokens:paper

# both
PAPER_FILE=01M5FR54E0729H8ATH9J80M8QN npm run tokens:sync
```

`npm run dev` regenerates `tokens.css` on start. `npm run build` fails if the generated file is stale. `npm run tokens:check` is the same check on its own.

## Structure

| Group | Names | Example |
|---|---|---|
| Palette | `--p10k-*`, `--nixos-*`, `--adwaita-*` | `--p10k-blue` |
| Semantic colour | `--color-*` | `--color-link` |
| Type size | `--text-*` | `--text-15` |
| Weight / tracking / leading | `--font-weight-*`, `--tracking-*`, `--leading-*` | `--leading-body` |
| Spacing | `--spacing-*` | `--spacing-16` |
| Radius | `--radius-*` | `--radius-12` |
| Layout | `--container-*` | `--container-terminal` |
| Opacity | `--tutorial-glow-opacity` | `0.38` / `0.55` dark |

Semantic colours reference palette tokens, so changing a primitive updates every alias:

```json
"--color-link": { "value": "var(--p10k-blue)", "dark": "var(--nixos-light-blue)" }
```

Dark values live under the same semantic name in `:root[data-theme="dark"]`. There is no separate `--color-dark-*` theme layer in code.

## Elevation

Composite shadows are CSS-only (`style.css`), because Paper has no shadow token type:

| Token | Layers |
|---|---|
| `--elevation-window` | `0 0 0 1px var(--color-surface-ring)`, `0 var(--terminal-shadow-y) var(--terminal-shadow-blur) var(--color-shadow-1)`, `0 10px clamp(18px, 1.7vw, 24px) var(--color-shadow-2)`, `inset 0 1px 0 var(--color-surface-highlight)` |
| `--elevation-control` | `inset 0 0 0 1px var(--color-control-shadow)`, `0 1px 1px var(--color-control-shadow)` |
| `--elevation-prompt` | `inset 0 -1px 0 var(--color-prompt-shadow)`, `0 1px 1px var(--color-prompt-shadow-soft)` |

`--elevation-window` is shared by the terminal and tutorial card. Colour tokens hold the alpha; the composite tokens hold only geometry and layer order.

| Colour token | Light | Dark |
|---|---|---|
| `--color-glass` | `rgba(255,255,255,.85)` | `rgba(0,0,0,.9)` |
| `--color-surface-ring` | `rgba(255,255,255,.3)` | `rgba(255,255,255,.08)` |
| `--color-shadow-1` | `rgba(36,49,63,.13)` | `rgba(0,0,0,.54)` |
| `--color-shadow-2` | `rgba(36,49,63,.06)` | `rgba(0,0,0,.34)` |
| `--color-surface-highlight` | `rgba(255,255,255,.86)` | `rgba(126,126,191,.16)` |
| `--color-control-shadow` | `rgba(36,49,63,.12)` | same |
| `--color-prompt-shadow` | `rgba(0,0,0,.14)` | same |
| `--color-prompt-shadow-soft` | `rgba(0,0,0,.06)` | same |

## Paper rules

- Paper receives resolved light values, not `var()` aliases, so its colour picker shows a real colour.
- Font sizes are `rem` in CSS (browser text settings still scale) and `px` in Paper. The sync converts at 16px.
- `--color-surface` is the opaque artboard surface. `--color-glass` is the translucent terminal, titlebar, and modal surface.
- `--color-border` is the Paper modal border (`#DCE0F1`). `--color-border-window` is the purple window frame used by `styles.ts`.
- Paper-only tokens (`--color-dark-*`, `--color-text-muted`, `--color-ring`, `--color-surface-2`, `--breakpoint-*`) are not deleted by the sync. They are tracked by #19 / #22.
- The static dark mock uses `--color-dark-glass`, `--color-dark-surface-border`, `--color-dark-command-glow`, and `--color-dark-autocomplete`. They are Paper-only until #10.
- Paper has no dark theme yet (#10). Dark values are not pushed.

## Adding a token

1. Add it to the right group in `tokens.json`.
2. `npm run tokens:build`.
3. `npm run tokens:paper` if it belongs in Paper.
4. Use the name in `style.css` or a Paper frame.

Palette values are the only place raw colours should appear. Component tokens may alias foundations but must not introduce new colours.

Line heights are unitless (`1.55`, not `155%`) so they inherit as a ratio. Percentage line heights compute to a fixed length and stop scaling in descendants.

CSS custom properties cannot be used in `@media` queries, so breakpoints stay in the stylesheet, not `tokens.json`.
