import { copyLatestGitHubFiles } from '@streetsidesoftware/copy-github-files';

const source = { repo: 'streetsidesoftware/cspell' };
const files = ['cspell.schema.json'];
const results = copyLatestGitHubFiles(source, files, '.');
for await (const result of results) {
  if ('error' in result) {
    console.error(`${result.path}: ${result.error.message}`);
  } else {
    console.log(`Copied ${result.file}`);
  }
}
