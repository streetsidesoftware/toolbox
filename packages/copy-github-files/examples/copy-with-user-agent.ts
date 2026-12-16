import { copyGitHubFiles } from '@streetsidesoftware/copy-github-files';

const source = {
  repo: 'streetsidesoftware/.github',
  userAgent: 'my-tool',
};
const sourceFiles = ['static/sponsor.md', 'static/footer.md'];
const targetFolder = '.';
const results = copyGitHubFiles(source, sourceFiles, targetFolder);
for await (const result of results) console.log(result);
