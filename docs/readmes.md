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
[Update READMEs](../.github/workflows/update-readme.yml) workflow brings them in.

## The root packages table

The packages table in the root `README.md` is generated from each package's `package.json`. To change a row, change
the package's `description`, not the table. See [releasing](./releasing.md#new-packages) for what `private` means
here.

## Building the READMEs

The [Update READMEs](../.github/workflows/update-readme.yml) workflow rebuilds the READMEs on `main`, so running
`pnpm run build:readme` locally is optional.

In a new package's PR, leave the package README's inject markers empty, and don't run `pnpm run build:readme`: it
also rewrites the root `README.md` table and `static/packages.csv`, which conflicts with other PRs. The workflow fills
in the markers after the merge.

## Writing style

A README follows the [style rules](../CONTRIBUTING.md#style) for text users read.
