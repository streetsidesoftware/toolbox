import { fetchGitHubPath } from '@streetsidesoftware/copy-github-files';

const source = { repo: 'streetsidesoftware/.github' };
const found = await fetchGitHubPath(source, 'static');
if (found.type === 'dir') {
  for (const entry of found.entries) {
    console.log(`${entry.type} ${entry.path}`);
  }
} else {
  console.log(`A file of ${found.content.length} bytes.`);
}
