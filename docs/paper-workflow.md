# Paper workflow

## Canvas

- Design the thing and name it. Outside actual UI copy, canvas text is names
  only. No explanations, caveats, status paragraphs, or agent notes; keep those
  in chat or docs.
- Read live components and comments first; preserve user edits.
- Keep `Master` on source artboard names only. Name components by purpose and
  controls individually; copies must retain useful names.

## Components

- When locating masters, composing components, or refreshing previews, read
  `docs/paper-components.json`; verify its pointers against the live file.
- One user-designated master per component. Missing or ambiguous? Ask.
- Edit masters in place. Derive previews from their actual subtree; never redraw.
- Bind shared values to tokens. Mark generated previews in layer/artboard names,
  not explanatory canvas text. Refresh from master; verify styles, text, structure.
  Unsupported change? Stop.
- Paper clones aren't linked instances. Tokens propagate values, not structure.
- Keep durable source/preview mappings in the repo registry, not `/tmp`.

## Code sync

- Paper owns current design. Sync code only when requested; agree on one owner
  before mapping each approved master to one reusable code implementation.
