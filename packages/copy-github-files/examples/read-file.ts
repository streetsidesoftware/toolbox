import { fetchGitHubFile } from '@streetsidesoftware/copy-github-files';

const source = { repo: 'streetsidesoftware/.github' };
const content = await fetchGitHubFile(source, 'static/sponsor.md');
console.log(new TextDecoder().decode(content));
