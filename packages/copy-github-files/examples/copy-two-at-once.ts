import { copyGitHubFiles } from '@streetsidesoftware/copy-github-files';

const source = { repo: 'streetsidesoftware/.github' };
const sourceFiles = ['static/sponsor.md', 'static/footer.md'];
const target = '.';
const options = { concurrency: 2 };
const results = copyGitHubFiles(source, sourceFiles, target, options);
for await (const result of results) console.log(result);
