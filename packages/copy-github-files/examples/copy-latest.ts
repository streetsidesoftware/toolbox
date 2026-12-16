import { copyLatestGitHubFiles } from '@streetsidesoftware/copy-github-files';

const source = { repo: 'streetsidesoftware/cspell' };
const sourceFiles = ['cspell.schema.json'];
const target = '.';
const results = copyLatestGitHubFiles(source, sourceFiles, target);
for await (const result of results) {
  if ('error' in result) {
    console.error(
      `Failed to copy ${result.path}: ${result.error.message}`,
    );
  } else {
    console.log(`Copied ${result.file}`);
  }
}
