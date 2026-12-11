# READMEs

How the READMEs in this repo are written and kept up to date.

## Package READMEs

- **Written for users.** npmjs.com renders a package's `README.md` on its own, so a link to another file or page must
  be an absolute `https://` URL. A link to a heading in the same README, such as `#usage`, is fine. Write it for
  someone installing and using the package, not for a contributor.
- **Sponsor section and footer.** Every package README ends with a `## Support Future Development` section that
  injects `../../static/sponsor.md` and `../../static/footer.md` with `inject-markdown` markers.

## Shared files

`static/sponsor.md`, `static/footer.md` and `static/sponsor-pub.md` are copies from
[streetsidesoftware/.github](https://github.com/streetsidesoftware/.github). Change them there, not in this repo. The
Update READMEs workflow copies them with `pnpm run update:static`, injects them into every README, and opens a PR with
any change.

The `sponsor-pub.md` file is the Markdown-only version `publish.yml` swaps in for npm, since npmjs.com doesn't render
HTML like `<picture>`.

## The root packages table

The packages table in the root `README.md` lists every `packages/*` package, private ones included, with its name and
`description`. `gen-readme` writes it to `static/packages.csv`, and the README injects it. To change a row, change
the package's `description`, not the table. See [releasing](./releasing.md#new-packages) for what `private` means
here.

## Building the READMEs

The Update READMEs workflow runs `pnpm run build:readme` on `main` and opens a PR with any change, so running it
locally is optional.

In a new package's PR, leave the package README's inject markers empty, and don't run `pnpm run build:readme`: it
also rewrites the root `README.md` table and `static/packages.csv`, which conflicts with other PRs. The workflow fills
in the markers after the merge.

## Writing style

A README follows the [style rules](../CONTRIBUTING.md#style) for text users read.
