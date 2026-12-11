# Repo Scripts

The CLIs that maintain this repo. Run any of them with `--help` for what it does and its options.

## Lint

- `fix-package-json.ts`: fixes up the `package.json` files.

## New packages

- `new-package.ts`: creates a package. See [releasing](../docs/releasing.md#new-packages).

## READMEs

See [READMEs](../docs/README.md).

- `gen-readme.ts`: writes the root README's packages table.
- `gen-api-reference.ts`: writes a package's function reference.
- `run-examples.ts`: runs each package's examples and saves what they print.

## Release

See [releasing](../docs/releasing.md).

- `update-release-please-config.ts`: keeps the Release Please files up to date.
- `release-as.ts`: sets the version a package releases next.
- `publication-candidates.ts`: lists the private packages to open a publication PR for.
- `prepare-publication.ts`: makes a private package public.
- `trusted-publishing.ts`: manages each package's npm trusted publisher.
