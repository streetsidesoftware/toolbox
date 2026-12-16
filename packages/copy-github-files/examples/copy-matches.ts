import {
  copyGitHubFiles,
  findGitHubFiles,
} from '@streetsidesoftware/copy-github-files';

const source = { repo: 'streetsidesoftware/.github' };
const folder = '.';
const patterns = ['static/*.md'];
const options = { exclude: ['footer.md'] };
const found = await findGitHubFiles(source, patterns, options);
for (const pattern of found.unmatched) {
  console.error(`No file matches ${pattern}`);
}

const results = copyGitHubFiles(source, folder, found.files);
for await (const result of results) {
  if ('error' in result) {
    console.error(
      `Failed to copy ${result.path}: ${result.error.message}`,
    );
  } else {
    console.log(`Copied ${result.file}`);
  }
}
