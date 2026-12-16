import { copyGitHubFiles } from '@streetsidesoftware/copy-github-files';

const source = {
  repo: 'streetsidesoftware/.github',
  userAgent: 'my-tool',
};
const folder = '.';
const files = ['static/sponsor.md', 'static/footer.md'];
const results = copyGitHubFiles(source, folder, files);
for await (const result of results) console.log(result);
