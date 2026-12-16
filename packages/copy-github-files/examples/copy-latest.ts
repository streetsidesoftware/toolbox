import { copyLatestGitHubFiles } from '@streetsidesoftware/copy-github-files';

const source = { repo: 'streetsidesoftware/cspell' };
const sourceFilePaths = ['cspell.schema.json'];
const targetFolder = '.';
const results = copyLatestGitHubFiles(
  source,
  sourceFilePaths,
  targetFolder,
);
for await (const result of results) {
  if ('error' in result) {
    console.error(
      `Failed to copy ${result.path}: ${result.error.message}`,
    );
  } else {
    console.log(`Copied ${result.file}`);
  }
}
