# Agent Guidelines

## GitHub Targets

For every mutating `gh` command, derive the repository from `git remote get-url origin` and pass it with `--repo`. State the resolved repository before running the command. This checkout has an `upstream` remote, so `gh`'s implicit repository selection is not a safe target.

## Paper component masters

- Read live components and comments first; preserve user edits.
- One user-designated `Master · name` per component. Missing/ambiguous? Ask.
- Name actual component roots `<Name> Master` and nested groups by purpose;
  artboard names alone aren't enough. Leave no generic `Frame` names in edited subtrees.
- Edit masters in place; derive previews from their actual subtree. Never redraw.
- Bind shared values to tokens. Label copies `Generated preview`; refresh only
  from master, verifying styles/text/structure. Unsupported change? Stop.
- Paper clones aren't linked instances. Tokens propagate values, not structure.
- Persist source/preview mappings in repo, not `/tmp`, when leaving prototype stage.
  Current registry: `docs/paper-components.json`.
- Paper owns current design. No code sync unless requested; agree on one owner
  before mapping each approved master to one reusable code implementation.
