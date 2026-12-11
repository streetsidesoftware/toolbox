# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

The contributor guide and the build guide apply in full. Both are imported here, so they load with this file:

@CONTRIBUTING.md

@docs/build-and-packaging.md

## Read before you start

- Read [Writing comments and JSDoc](docs/writing-comments.md) before writing or changing a comment. The JSDoc of an
  exported function follows stricter rules there, since users read it on hover.
- Read [READMEs](docs/readmes.md) before writing or changing a `README.md`.
- Read [Dependency licenses](docs/dependency-licenses.md) before adding a dependency, bundling one, or copying code
  or data in.
- Read [Releasing](docs/releasing.md) before adding, renaming or removing a package, or changing
  `release-please-config.json`, `.release-please-manifest.json` or `static/published.json`.

## Pull requests

After pushing more commits to an already-open PR, re-check that its body still matches "PR descriptions" in the
contributor guide.

## Code style

In a workflow step, put `env` above `run`, so the reader sees what the command is given before the command itself.

## Docs

Guides and other docs for people never point to `CLAUDE.md`. If a guide needs something that's only here, move
it into its own doc under `docs/` and link to that from both.

## Dependency updates

Dependency updates are handled by Dependabot (`.github/dependabot.yml`) — dev and production dependencies are
grouped into separate PRs, as are GitHub Actions version bumps. The Update Dependencies workflow raises every range
to the newest version within its major and refreshes `pnpm-lock.yaml`, weekly and after a change to either on `main`.
