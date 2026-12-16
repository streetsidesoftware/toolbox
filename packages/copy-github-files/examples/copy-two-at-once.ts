import { copyGitHubFiles } from '@streetsidesoftware/copy-github-files';

const source = { repo: 'streetsidesoftware/.github' };
const sourceFiles = ['static/sponsor.md', 'static/footer.md'];
const targetFolder = '.';
const options = { concurrency: 2 };
const results = copyGitHubFiles(
  source,
  sourceFiles,
  targetFolder,
  options,
);
for await (const result of results) console.log(result);
