# Agent Guidelines

## GitHub Targets

For every mutating `gh` command, derive the repository from `git remote get-url origin` and pass it with `--repo`. State the resolved repository before running the command. This checkout has an `upstream` remote, so `gh`'s implicit repository selection is not a safe target.

## Paper

Before Paper canvas work, preview refreshes, or Paper/code sync, read
`docs/paper-workflow.md`.

Make every component mobile-friendly.
