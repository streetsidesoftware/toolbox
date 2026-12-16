import { copyLatestGitHubFiles } from '@streetsidesoftware/copy-github-files';

const source = { repo: 'streetsidesoftware/cspell' };
const targetFolder = '.';
const files = ['cspell.schema.json'];
const results = copyLatestGitHubFiles(source, targetFolder, files);
for await (const result of results) {
  if ('error' in result) {
    console.error(
      `Failed to copy ${result.path}: ${result.error.message}`,
    );
  } else {
    console.log(`Copied ${result.file}`);
  }
}
