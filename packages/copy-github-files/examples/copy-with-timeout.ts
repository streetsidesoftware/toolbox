import { copyGitHubFiles } from '@streetsidesoftware/copy-github-files';

const source = { repo: 'streetsidesoftware/.github' };
const targetFolder = '.';
const files = ['static/sponsor.md', 'static/footer.md'];
const signal = AbortSignal.timeout(30_000);
const results = copyGitHubFiles(source, targetFolder, files, {
  signal,
});
for await (const result of results) console.log(result);
