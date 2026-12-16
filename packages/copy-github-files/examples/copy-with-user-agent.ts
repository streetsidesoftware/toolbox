import { copyGitHubFiles } from '@streetsidesoftware/copy-github-files';

const source = {
  repo: 'streetsidesoftware/.github',
  userAgent: 'my-tool',
};
const files = ['static/sponsor.md', 'static/footer.md'];
const results = copyGitHubFiles(source, files, '.');
for await (const result of results) console.log(result);
