import { copyGitHubFiles } from '@streetsidesoftware/copy-github-files';

const source = {
  repo: 'streetsidesoftware/.github',
  userAgent: 'my-tool',
};
const sourceFilePaths = ['static/sponsor.md', 'static/footer.md'];
const targetFolder = '.';
const results = copyGitHubFiles(
  source,
  sourceFilePaths,
  targetFolder,
);
for await (const result of results) console.log(result);
