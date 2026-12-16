import { copyGitHubFiles } from '@streetsidesoftware/copy-github-files';

const source = { repo: 'streetsidesoftware/.github' };
const sourceFilePaths = ['static/sponsor.md', 'static/footer.md'];
const options = { signal: AbortSignal.timeout(30_000) };
const targetFolder = '.';
const results = copyGitHubFiles(
  source,
  sourceFilePaths,
  targetFolder,
  options,
);
for await (const result of results) console.log(result);
