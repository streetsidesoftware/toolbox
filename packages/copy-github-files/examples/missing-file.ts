import {
  copyGitHubFiles,
  GitHubError,
} from '@streetsidesoftware/copy-github-files';

const source = { repo: 'streetsidesoftware/.github' };
const sourceFilePaths = ['static/sponsor.md', 'static/missing.md'];
const targetFolder = '.';
const results = copyGitHubFiles(
  source,
  sourceFilePaths,
  targetFolder,
);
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
