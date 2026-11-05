# Link Hover and Intent-Drift Research

Researched 2026-10-23. Primary sources only; shadcn source snapshot: `e55b60b1014cccfb9ac62f97e0d20b5b649f4a54`.
Scope: link-hover evidence and practices for preserving agent intent. Draft dimensions come from the conversation and execution record, not a new canvas inspection. No canvas or app changes during this research.

## Conclusion

The draft combines **three independent choices**: a compact visible highlight, 2px horizontal/1px vertical highlight padding, and an invisible 112×44 activation target. A large target has accessibility rationale; the exact blue, text-selection-like fill and padding are **custom art direction**, not a WCAG prescription or the checked shadcn link default. Terminal CSS supplies a direct precedent for filled, inverted-color link hover, but not the draft's exact padding/target recipe. This precedent was found during research, not consulted before making the draft.

## What shadcn does

- Official Button docs describe it as “Displays a button or a component that looks like a button.” `variant="link"` is a **Button styling variant**, not a global rule for every `<a>`. [Base UI docs][s-base-doc] / [Radix docs][s-radix-doc].
- Concrete [New York v4 Button source][s-ny]: `link: "text-primary underline-offset-4 hover:underline"`. No hover background fill. Separately, `size.default` is `h-9 px-4 py-2 has-[>svg]:px-3`; `defaultVariants.size` is `"default"`. Thus a link-style Button inherits shared height/padding unless overridden. With ordinary Tailwind defaults and 16px root text, that is 36px high, 16px horizontal/8px vertical padding—not a 44px rule or 2px/1px text highlight.
- Current [Base UI wrapper][s-base-src] and [Radix wrapper][s-radix-src] separate `cn-button-variant-link` from `cn-button-size-default`. [Vega CSS][s-vega] sets link styling to `text-primary underline-offset-4 hover:underline`, while default sizing is `h-9 … px-2.5` (normally 36px high/10px horizontal padding). [Nova][s-nova] uses the same link styling but `h-8 … px-2.5` (normally 32px high). [Sera][s-sera] additionally has a persistent `underline` and uses `h-10 … px-6`. **Styles and generations differ.**
- Actual [Typography example source][s-inline] uses a normal inline `<a href="#" className="font-medium text-primary underline underline-offset-4">` inside a paragraph: no Button height or padding classes. Do not infer inline-link geometry from Button defaults.
- Semantics differ by primitive: Radix docs show `asChild` to make a link look like a button. Current Base UI docs explicitly say **“Do not use `<Button render={<a />} nativeButton={false} />` for links”**, because its button role overrides anchor semantics; they prescribe `buttonVariants` on a plain `<a>` instead. Styling name `link` does not itself confer link semantics. [Base UI][s-base-doc] / [Radix][s-radix-doc].
- Avoid “all shadcn installs do X”: official introduction says “The top layer of your component code is open for modification.” Installed code, chosen style/base, theme tokens and local overrides determine behavior. [Introduction][s-intro].
- Radix **Themes** is a separate styled system, not the shadcn Radix wrapper. Its Link is a “Semantic element for navigation between pages,” based on `<a>`, with underline choices `auto`, `always`, `hover`, `none`; that API does not prescribe the draft’s filled-blue highlight. [Themes Link][s-themes].

## Target sizes: what WCAG 2.2 actually requires

- **2.5.8 Target Size (Minimum), Level AA:** “at least 24 by 24 CSS pixels,” subject to five exceptions. [Normative criterion][w-aa] / [W3C explanation][w-aa-guide].
  - **Spacing:** for each undersized target, a 24px-diameter circle centered on its bounding box must not intersect another target or another undersized target’s circle. This is not a blanket “24px gap” rule.
  - **Equivalent:** the function can be achieved through another control on the **same page** meeting this criterion.
  - **Inline:** “in a sentence or its size is otherwise constrained by the line-height of non-target text.” This does not automatically exempt every standalone navigation link.
  - Other exceptions: unmodified user-agent control; essential or legally required presentation.
- **2.5.5 Target Size (Enhanced), Level AAA:** “at least 44 by 44 CSS pixels,” with equivalent (same-page 44×44 control), inline (sentence/block of text), user-agent-control and essential exceptions. It has **no spacing exception**. [Normative criterion][w-aaa] / [W3C explanation][w-aaa-guide].
- Therefore **44px is not a universal mandatory minimum**. It is a stronger AAA criterion with exceptions and can be adopted as a product usability goal. It does not require 44px of padding, a blue rectangle, or 112px width.
- W3C explicitly notes it can help to “increase the active target area without increasing the visible target size.” This supports separating hit area from visual highlight, but does not validate this draft’s exact dimensions. [2.5.8 explanation][w-aa-guide].
- W3C [technique C44][w-c44] uses `min-inline-size`/`min-block-size: 44px` for pagination links. It says techniques “are not required” to meet WCAG. Size is the outcome; padding is one possible means. A 112×44 design box only supplies that target if the full area is genuinely activatable in the implementation and not occluded by other targets.

## Hover, focus and established precedent

- **Focus Visible, 2.4.7 AA:** keyboard focus must have a visible indicator. W3C says this criterion “does not specify what that form is.” A pointer hover fill is not a substitute for keyboard focus indication, and matching hover/focus styling is not prescribed. [W3C][w-focus].
- **Use of Color, 1.4.1 A:** color cannot be the only visual means of conveying information/indicating action. Preserve an appropriate non-color distinction or qualifying contrast-based treatment; a blue hover state alone does not establish that resting links are discoverable. W3C explicitly allows sufficiently contrasting foreground/background inversion, so filled treatment is not inherently forbidden. [W3C][w-color].
- **Content on Hover or Focus, 1.4.13 AA** covers **additional content** (such as tooltips/submenus): dismissible, hoverable, persistent, with specified exceptions. A background-color change on the existing link is not itself that additional content; the criterion does not mandate a highlight shape. [W3C][w-hover].
- **GOV.UK documented alternative:** “Links are blue and underlined by default”; remove underlines only where context identifies a link. [Guidance][g-links]. Its actual [link SCSS][g-source] changes hover text color and underline thickness. Its [focused-text SCSS][g-focus] applies a background fill and underline-like shadow on **focus**, not the ordinary hover. This is real precedent for filled **focus** treatment, not proof of the draft's exact filled-blue **hover** pattern.
- **Terminal-style filled hover exists:** the [Terminal CSS demo][t-demo] loads [this stylesheet][t-css], which contains `a:hover{background-color:var(--primary-color);color:var(--invert-font-color)}`. This establishes a genuine terminal-themed precedent for foreground/background inversion; it supplies no 2px/1px padding or 112×44 target rule. Finding a precedent afterward does not establish it was the original inspiration or that it matches this user's preference.

## How teams address intent drift

These are reported engineering practices, not guarantees and not studies of this Paper design. The proposed application to visual work below is our recommendation.

- **Keep a small, discoverable source of truth.** OpenAI describes a short `AGENTS.md` as a map to versioned product specs, design docs, plans and decision logs. Its team reports that a giant instruction manual caused crowding, stale rules and local pattern matching. It distinguishes enforcing invariants from micromanaging implementations. [Harness engineering][d-openai].
- **Work incrementally and leave reliable state.** Anthropic describes one feature at a time, explicit feature requirements and progress artifacts so later sessions do not have to guess what was intended or completed. This addresses continuity; it does not decide aesthetic intent for the user. [Long-running harnesses][d-anthropic].
- **Correct intent before patching output again.** Thoughtworks' SPDD workflow keeps requirements, design intent, scope and safeguards in a maintained artifact, with targeted updates rather than a fresh rewrite. Its iterative-review guidance explicitly warns that repeated patches can cause solution drift. [SPDD][d-spdd] / [Iterative review][d-review].
- **Review alignment separately from implementation quality.** A Meta/Concordia 2026 preprint describes inferring intent from human/agent conversations and linked artifacts, independently summarizing the actual diff, then comparing the two. This is a useful review model, not a proven solution to visual taste alignment; the paper's rollout has self-selection and single-organization limitations. [ARCTIC preprint, sections 2.3–2.4 and 5][d-arctic].
- **Keep fixes bounded and verify their effect.** Thoughtworks' Technology Radar reports compounding architectural drift when agents and humans replicate degraded patterns; it recommends small focused fixes and an additional verification loop. This is architecture evidence, not proof that the draft's link treatment is right. [Radar][d-radar].

## Application to this portfolio — recommendation, not new approved rules

1. Keep one short intent brief: purpose, what stays fixed, what may change, approved visual references, and explicit anti-goals. Link to it rather than expanding always-loaded instructions.
2. Label important choices as **user-approved**, **reference-derived**, or **custom proposal**. A reference needs an actual source; custom choices need a reason and a reviewable example.
3. Before editing a disputed interaction, agree on the rule it should express. For this case, “links should read as text navigation, not buttons” is more useful than repeatedly changing padding numbers.
4. Show two small alternatives when the visual rule is unsettled. Technical checks and taste/intent approval are separate gates; neither substitutes for the other.
5. Preserve an approved visual baseline and decision rationale. Update the brief when a rule changes, then make the smallest matching edit. Do not treat an exploratory draft as a final standard.

## Local decision record

- The earlier Paper Controls and Input States examples already showed white-on-blue link hover with horizontal padding. That was the local starting point, not shadcn.
- The draft initially made the visible link box 44px high, combining activation geometry with visual emphasis. This was an agent choice, not an accessibility requirement.
- After the user's padding feedback, the draft separated compact visible highlights from large transparent interaction bounds. Retaining a selection-like fill was still a custom interpretation; the user had not selected that as the final link rule.
- The plan's review focus checked label stability, narrow-screen fit and focus/touch affordances (`docs/superpowers/plans/2026-10-23-paper-color-draft.md:27–33`). Its follow-up records the link geometry change (`:119–128`). These checks establish implementation properties, not agreement with the user's intended aesthetic.
- Evidence here is the current conversation and project execution record. This is not a full transcript audit or a diagnosis of any skill, harness, memory mechanism or model-wide failure.

## Evidence boundaries

These sources support larger, usable activation areas and clear link/focus affordances. They do **not** explain why this particular draft chose a terminal/text-selection-like blue highlight, 2px/1px padding or 112px width. Call those design choices, not “what shadcn does” or “required for accessibility.” Establishing the original author’s intent needs conversation/design history, not retroactive attribution to these standards.

## Sources

[s-base-doc]: https://ui.shadcn.com/docs/components/base/button#as-link
[s-radix-doc]: https://ui.shadcn.com/docs/components/radix/button#as-child
[s-intro]: https://ui.shadcn.com/docs#open-code
[s-ny]: https://github.com/shadcn-ui/ui/blob/e55b60b1014cccfb9ac62f97e0d20b5b649f4a54/apps/v4/registry/new-york-v4/ui/button.tsx
[s-base-src]: https://github.com/shadcn-ui/ui/blob/e55b60b1014cccfb9ac62f97e0d20b5b649f4a54/apps/v4/registry/bases/base/ui/button.tsx
[s-radix-src]: https://github.com/shadcn-ui/ui/blob/e55b60b1014cccfb9ac62f97e0d20b5b649f4a54/apps/v4/registry/bases/radix/ui/button.tsx
[s-vega]: https://github.com/shadcn-ui/ui/blob/e55b60b1014cccfb9ac62f97e0d20b5b649f4a54/apps/v4/registry/styles/style-vega.css#L145-L187
[s-nova]: https://github.com/shadcn-ui/ui/blob/e55b60b1014cccfb9ac62f97e0d20b5b649f4a54/apps/v4/registry/styles/style-nova.css#L149-L191
[s-sera]: https://github.com/shadcn-ui/ui/blob/e55b60b1014cccfb9ac62f97e0d20b5b649f4a54/apps/v4/registry/styles/style-sera.css
[s-inline]: https://github.com/shadcn-ui/ui/blob/e55b60b1014cccfb9ac62f97e0d20b5b649f4a54/apps/v4/examples/base/typography-demo.tsx#L16-L24
[s-themes]: https://www.radix-ui.com/themes/docs/components/link
[w-aa]: https://www.w3.org/TR/WCAG22/#target-size-minimum
[w-aa-guide]: https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
[w-aaa]: https://www.w3.org/TR/WCAG22/#target-size-enhanced
[w-aaa-guide]: https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html
[w-c44]: https://www.w3.org/WAI/WCAG22/Techniques/css/C44
[w-focus]: https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html
[w-color]: https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html
[w-hover]: https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html
[g-links]: https://design-system.service.gov.uk/styles/links/
[g-source]: https://github.com/alphagov/govuk-frontend/blob/main/packages/govuk-frontend/src/govuk/helpers/_links.scss
[g-focus]: https://github.com/alphagov/govuk-frontend/blob/main/packages/govuk-frontend/src/govuk/helpers/_focused.scss
[t-demo]: https://terminalcss.xyz/dark/
[t-css]: https://terminalcss.xyz/terminal.min.css
[d-openai]: https://openai.com/index/harness-engineering/
[d-anthropic]: https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents
[d-spdd]: https://martinfowler.com/articles/structured-prompt-driven/
[d-review]: https://martinfowler.com/articles/structured-prompt-driven/iterative-review.html
[d-arctic]: https://arxiv.org/html/2607.29516v1
[d-radar]: https://www.thoughtworks.com/en-us/radar/techniques/architecture-drift-reduction-with-llms
