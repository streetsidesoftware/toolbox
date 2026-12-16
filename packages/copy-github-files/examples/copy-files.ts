import { copyGitHubFiles } from '@streetsidesoftware/copy-github-files';

const source = { repo: 'streetsidesoftware/.github' };
const sourceFiles = ['static/sponsor.md', 'static/footer.md'];
const targetFolder = '.';
const results = copyGitHubFiles(source, sourceFiles, targetFolder);
for await (const result of results) {
  if ('error' in result) {
    console.error(
      `Failed to copy ${result.path}: ${result.error.message}`,
    );
  } else {
    console.log(`Copied ${result.file}`);
  }
}
