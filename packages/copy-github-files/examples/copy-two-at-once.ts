import { copyGitHubFiles } from '@streetsidesoftware/copy-github-files';

const source = { repo: 'streetsidesoftware/.github' };
const output = '.';
const files = ['static/sponsor.md', 'static/footer.md'];
const options = { concurrency: 2 };
const results = copyGitHubFiles(source, output, files, options);
for await (const result of results) console.log(result);
