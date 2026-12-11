# Releasing

How packages in this repo get versioned and published. Releases run in CI, driven by conventional commits.
Publishing a new package for the first time is done by hand once (see [New packages](#new-packages)).

## How a release happens

1. **Changes collect in a release PR.** `.github/workflows/release-please.yml` keeps a release PR open with every
   package that will be released, its new version, and its changelog. A `feat:` or `fix:` commit marks the packages
   whose files it touches. Nothing is released until the release PR is merged.
2. **Merging the release PR creates the releases.** Each package gets its own GitHub release and tag, and so does
   the root package.
3. **The root package's tag triggers publishing.** The Publish to NPM workflow (`publish.yml`) publishes every
   `packages/*` version that isn't on npm yet, through [Trusted Publishing](#trusted-publishing). Private packages
   are skipped.

## Rules

- **Never edit `release-please-config.json` or `.release-please-manifest.json` by hand.** The
  [Update Release Please Config](https://github.com/streetsidesoftware/toolbox/actions/workflows/update-release-please-config.yml)
  workflow keeps both up to date and opens a `chore:` PR with any change. Merge it.
- **Release state isn't lint.** `pnpm run lint` and `lint-ci` don't touch either file.
  `pnpm run release-please-config:check` reports whether they and `static/published.json` are up to date.
- **Only `packages/*` is released.** Private code lives in `internal/*` and `scripts/`.
- **New packages start private.** Leave the `private` flag, version and `description` that `new-package` sets until
  a maintainer publishes the package.

## Release a package at a set version

To release a package at a version you choose, such as `2.0.0` or `3.2.0-alpha.0`, run the
[Set Package Version release-as](https://github.com/streetsidesoftware/toolbox/actions/workflows/release-as.yml)
workflow, or `pnpm run release-as --version <version> <package>`. After the release, merge the PR the Update Release
Please Config workflow opens to remove `release-as`.

## Try changes as alphas

To try risky changes, release a package at a prerelease version, such as `3.2.0-alpha.0` (see
[Release a package at a set version](#release-a-package-at-a-set-version)).

- CI publishes prerelease versions under the npm `alpha` tag, so users who install the package still get `latest`.
- Later releases stay alphas, such as `3.2.1-alpha.0`. To end the alphas, release the latest alpha's version
  without `-alpha`, such as `3.2.1`.

## New packages

A new package starts private and isn't published. Once it's ready, a maintainer with npm publish rights for
`@streetsidesoftware` makes it public.

Trusted Publishing only works for a package that's already on npm. So the maintainer publishes the first version by
hand, as an alpha, and CI publishes every version after it, starting with `1.0.0`.

### 1. Add the package

- Run `pnpm run new-package <name>`, then `pnpm install`. Its `--help` lists the options. The package it creates
  is private, which only keeps it off npm until it's verified. It's still public in this repo and listed in
  the root `README.md` like any other package.
- Keep `files` as the template sets it, and every published `src/*.ts` file in `tsdown.config.ts`'s `entry`.
- Write the `README.md` following [READMEs](./readmes.md), which says what to leave out of a new package's PR.
- Run `pnpm run lint`.
- Merge it. The Update Release Please Config workflow then opens a `chore:` PR that adds the package. Merge
  that too.

Don't edit `release-please-config.json`, `.release-please-manifest.json` or `static/published.json` in the package's
PR: workflows maintain them.

### 2. The publication PR opens

Merging the Update Release Please Config PR from step 1 makes the
[Prepare a New Package for Publication](https://github.com/streetsidesoftware/toolbox/actions/workflows/prepare-publication.yml)
workflow open a `feat(<dir>): publish to npm` PR for the package. Its description says what it changes, how to
rebuild it, and how to keep the package from ever being published.

### 3. Publish the first version by hand

Follow the checklist in the PR.

### 4. Merge

- Merge the publication PR. The release PR then includes the package at `1.0.0`.
- Merge the release PR. CI publishes `1.0.0` through Trusted Publishing.
- Merge the PR the Update Release Please Config workflow opens to remove `release-as`.

## Trusted Publishing

Every package is published by the [Publish to NPM](https://github.com/streetsidesoftware/toolbox/actions/workflows/publish.yml)
workflow through [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers), so each package has to name
`publish.yml` as its trusted publisher on npm. The `pnpm run trusted-publishing` script manages that, and its `--help` says
what it needs. Commit the `static/published.json` it updates.

## Fixing a changelog entry after merge

If a PR was merged with the wrong type, correct it on the merged PR. Don't edit the release PR: release-please
rewrites it on every run. Add a block like this to the end of the merged PR's description:

```text
BEGIN_COMMIT_OVERRIDE
chore: corrected commit message
END_COMMIT_OVERRIDE
```

The next time release-please runs, it uses that message instead of the commit's. This only works for squash-merged
PRs.

See [`CONTRIBUTING.md`](../CONTRIBUTING.md) for the commit conventions.
