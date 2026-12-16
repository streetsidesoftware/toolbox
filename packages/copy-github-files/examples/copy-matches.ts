import {
  copyGitHubFiles,
  findGitHubFiles,
} from '@streetsidesoftware/copy-github-files';

const source = { repo: 'streetsidesoftware/.github' };
const patterns = ['static/*.md'];
const options = { exclude: ['footer.md'] };
const found = await findGitHubFiles(source, patterns, options);
for (const pattern of found.unmatched) {
  console.error(`No file matches ${pattern}`);
}

const target = '.';
const results = copyGitHubFiles(source, found.files, target);
for await (const result of results) {
  if ('error' in result) {
    console.error(
      `Failed to copy ${result.path}: ${result.error.message}`,
    );
  } else {
    console.log(`Copied ${result.file}`);
  }
}
