import { copyGitHubFiles } from '@streetsidesoftware/copy-github-files';

const source = { repo: 'streetsidesoftware/.github' };
const targetFolder = '.';
const files = ['static/sponsor.md', 'static/footer.md'];
const options = { concurrency: 2 };
const results = copyGitHubFiles(source, targetFolder, files, options);
for await (const result of results) console.log(result);
