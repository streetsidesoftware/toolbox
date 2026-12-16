import {
  copyGitHubFiles,
  GitHubError,
} from '@streetsidesoftware/copy-github-files';

const source = { repo: 'streetsidesoftware/.github' };
const output = '.';
const files = ['static/sponsor.md', 'static/missing.md'];
const results = copyGitHubFiles(source, output, files);
for await (const result of results) {
  if ('error' in result) {
    const { path, error } = result;
    if (error instanceof GitHubError && error.status === 404) {
      console.warn(`No file at ${path}.`);
    } else {
      console.error(`Failed to copy ${path}: ${error.message}`);
    }
  }
}
