# TODOS

Deferred work. GitHub Issues are the durable record; this file is the agent-facing summary.

## Portfolio

- [ ] Design and test a first screen that works without typing. Issue: #23 (related: #3, #4).

**Next push to `HughScott2002/portfolio` (audit at `fc04d78`):** No open issue was verified complete by the ten local commits. Use `Refs` for partial work, not `Closes`. Recheck the issue bodies against the final diff before publishing; include `Closes #N` only for verified fixes reaching `main`, then confirm their state on GitHub.

- #4 needs newcomer comparisons, mobile keyboard and screen-reader evidence, and a decision about its explicit no-modal criterion.
- #6 has local artwork and metadata, but the issue asks for an explicit role keyword and contact information on the card while the layout spec calls for text-free art. Reconcile the criteria and collect live share previews before closing.
- #7, #16 and #17 remain open: OS artwork does not migrate contact icons to Tabler; the tutorial hover fix does not verify focus contrast across controls; the wallpaper fade does not tokenize motion.

- [ ] **Ship new portfolio link preview that explains my value to hiring teams** — Issue: #6
  The 1200×630 terminal artwork and alt text are ready. After deployment, force re-scrapes and verify the card in WhatsApp and Telegram.
  Why: famous engineers can ship a two-word bio; I have no recognition yet, so the preview must carry the weight — explain the work, show proof, earn the click.
  Layout spec: `docs/preview-layout.md` (renders per platform + every crop the image must survive).
  Research: `docs/x-brand-research.md`, `docs/positioning-examples.md`.

- [x] **Decide one career niche for headline positioning** — AI engineering vs design engineering vs full-stack product. Picked: AI engineer who ships, with design taste as the differentiator. Locked in the preview copy.
