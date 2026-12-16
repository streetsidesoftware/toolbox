import { copyGitHubFiles } from '@streetsidesoftware/copy-github-files';

const source = { repo: 'streetsidesoftware/.github' };
const sourceFiles = ['static/sponsor.md', 'static/footer.md'];
const signal = AbortSignal.timeout(30_000);
const targetFolder = '.';
const results = copyGitHubFiles(source, sourceFiles, targetFolder, {
  signal,
});
for await (const result of results) console.log(result);
