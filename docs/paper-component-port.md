# Paper component port — WebShell portfolio

Paper file: `Portfolio` (`01M5FR54E0729H8ATH9J80M8QN`) → https://app.paper.design/file/01M5FR54E0729H8ATH9J80M8QN

Pages: `Components` (p-1-0), `Design System` (p-2-0), `Moodboard` (p-3-0), `Screens` (p-4-0).

## What the port covers

Component library (`Components` page) — 15 frames, all editable, all on the 71 existing tokens:

| # | Frame | Notes |
|---|-------|-------|
| 01 | Titlebar | unchanged from the first port |
| 02 | Prompt | unchanged from the first port (segment arrows, chevron, cursor) |
| 03 | Banner + hero | **rebuilt** — solid `██` art, contact icons, red command tokens |
| 04 | Projects output | unchanged |
| 05 | Experience output | unchanged |
| 06 | whoami output | unchanged |
| 07 | Tutorial modal | **rebuilt** — terminal titlebar, single red close dot, glow clipped inside the card, terminal gutters |
| 08 | Controls | unchanged |
| 09 | Terminal window shell | **new** — glass surface, border, radius, blur, titlebar slot |
| 10 | Help output | **new** — command/description list + key hints |
| 11 | Unknown command | **new** — `COMMAND NOT FOUND` state |
| 12 | Input + focus states | **new** — suggestion chip, focused chevron, link hover |
| 13 | Dark theme | **new** — full shell in `data-theme=dark` |
| 14 | Mobile 390 | **new** — shell, banner, prompt at 390px |
| 15 | Icons | **new** — nixos, email, github, linkedin, huggingface |

`Screens` page — the real page rebuilt **out of the component frames** (clones, not re-draws):

- `Desktop 1440` — 1440×900, real `sky-background.webp` backdrop, `09 Terminal window` clone at (80, 32).
- `Phone 390` — 390×844, real `sky-background-mobile.webp` backdrop, `14 Mobile` clone at (8, 8).

## Modularity breakdown

What is one component today but should be split, and why:

1. **Prompt segment** — `02 Prompt` ships one node per segment, but the segment is really
   `block + notch + label`. The notch is a CSS `::after` triangle in the site; in Paper it is a
   separate shape node (`clip-path`). Needs a `Segment` primitive: `bg`, `notch`, `label`,
   `radius` (first segment only rounds the left). Currently every segment carries its own
   duplicated triangle + shadow.
2. **Prompt line** — top line (corner + segments) and bottom line (corner + chevron + input) are
   two different shapes sharing the corner glyph. Split into `PromptCorner`, `PromptSegments`,
   `PromptInput`.
3. **Contact row** — icon slot + label + value are one component with three states:
   desktop (icon + label | value), compact (`≤560px`, label hidden, icon + short label only),
   stacked. One component, two layout variants — needs a `variant` prop, not two drawings.
4. **Hint line** — `Type` + command tokens + detail. The command tokens are the only coloured
   spans; they repeat in four places. Needs a `CommandToken` primitive + a `HintLine` container.
5. **Terminal detail row** — label/value grid in `whoami`; stacks to one column under 560px.
   Same component as `ContactRow` but a different layout — they should share a `DetailRow` base
   with a `columns` prop.
6. **Output rows** — `04/05/06/10/11` are five different row shapes that all render as
   `label | value` pairs. One `OutputRow` primitive with `label`, `value`, `count` variants
   would cover all five.
7. **Ascii art** — a text block with a custom fit rule (`--ascii-fit-size`, per-viewport
   font-size clamp). It is a component with a font-size contract, not a static image: desktop
   16px / mobile 6.435px.
8. **Window shell** — surface + border + radius + shadow + blur + titlebar slot. The radius,
   page padding and gutter all change at the 560px and 380px breakpoints — the shell should
   carry the breakpoint variants, not each screen.
9. **Theme** — light/dark is a token swap, but only if every component reads tokens. Frames
   09/13/14 currently carry literal colours; they should read `var(--color-*)` so the dark
   frame is a theme change, not a redraw.
10. **Icons** — five icons are used in three components (titlebar logo, prompt logo, contact
    rows). `15 Icons` holds them, but the banner/titlebar embed their own copies. One icon
    set, referenced everywhere.

## Fidelity

Measured by pixel-diffing the Paper screen against a headless-Chrome render of the built site
(same viewport, same assets):

- Desktop 1440×900: **3.19 %** of pixels differ by >24/255, **1.01 %** by >90/255.
- Phone 390×844: **6.95 %** / **2.88 %** (the phone render is small, so text rasterization
  differences weigh more).

### Ascii art — rebuilt as vector, 1:1

The first port drew the art as live text. Paper's font stack gives the box-drawing glyphs
(`╗ ║ ╔ ╝ ╚ ═`) a different advance than Chrome's Geist Mono, so the six lines measured
806 / 835 / 711 / 704 / 777 / 726px instead of a uniform 787.2px, and the letter columns
drifted apart.

Fix: the art is now **vector cells taken from the real render** — the ink of every glyph is
extracted from the headless-Chrome screenshot of the built site, thresholded into a 1px mask,
merged into maximal rectangles, and rebuilt in Paper as one SVG path per breakpoint:

- desktop: 313 rectangles, ink box 788×111 at (121, 131), fill `var(--color-link)`
- mobile: 177 rectangles, ink box 316×45 at (25, 100), from the 6.435px render

Result — art ink rows measured in both images: desktop `132–233` (real) vs `132–234` (Paper),
mobile `100–140` vs `100–140`. The art is pixel-aligned with the site.

### Remaining gaps

1. **Text rasterization.** Placement is exact (the text nodes sit at the browser's measured
   rects), but Paper's text engine rasterizes ~1px differently: baselines land 0–2px off
   depending on size (14px titlebar: 1px high, 16px hints: 2px high, 16px contact row: exact),
   and Paper's glyph left bearing is ~1px wider, so runs read 1–2px wider. Only fixable by
   converting text to outlines, which would cost editability.
2. **Contact icons.** The site's email icon is stroke-based (`fill="none" stroke="currentColor"`);
   Paper does not stroke SVG paths, so the port substitutes a filled envelope. GitHub, LinkedIn,
   Hugging Face and the NixOS mark port exactly.
3. **Blur.** `backdrop-filter: blur(8px)` works in Paper and is used on the window surface and
   the tutorial card, so the glass effect matches.


## How the port was produced

Reproducible pipeline, kept out of the repo (scratch, `/tmp/opencode`):

1. `bun run build` + static server on `:4173`.
2. Headless Chrome over CDP (`--remote-debugging-port`) → `Runtime.evaluate` walks the live DOM
   and dumps every node: rect, computed styles, per-line text rects, SVG markup.
   Dumps: desktop 1440×900, phone 390×844, dark (`prefers-color-scheme: dark`), and the
   `help` / unknown-command outputs (typed into the real input, then dumped).
3. Dumps → component HTML (`write_html`), then Screens page assembled with
   `<x-paper-clone node-id="…">` of the component content frames.
4. The ascii art is rebuilt from the render itself: the screenshot is loaded into a canvas,
   the art's ink is thresholded into a 1px mask, merged into maximal rectangles, and written
   back as an SVG path per breakpoint.

Paper CSS support confirmed by probe: absolute positioning, flex, grid, `gap`, `clip-path`,
`box-shadow` (incl. inset), `rgba`, `linear-gradient`, `backdrop-filter`, `text-shadow`,
`letter-spacing`, `text-transform`, CSS variables, `data:` and `https:` images.
Not supported / needs work: `stroke` on SVG paths, pseudo-elements (no `::after` → notches and
arrows must be real nodes), `background-image` with a local file path (use `data:` or `https:`).
