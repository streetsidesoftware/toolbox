import {
  copyGitHubFiles,
  fetchLatestGitHubReleaseTag,
  findGitHubFiles,
} from '@streetsidesoftware/copy-github-files';

const repo = 'streetsidesoftware/cspell';
const ref = await fetchLatestGitHubReleaseTag({ repo });
console.log(`Copying from ${ref ?? 'the default branch'}`);

const source = { repo, ref };
const targetFolder = '.';
const found = await findGitHubFiles(source, ['*.schema.json']);
const results = copyGitHubFiles(source, targetFolder, found.files);
for await (const result of results) {
  if ('error' in result) {
    console.error(
      `Failed to copy ${result.path}: ${result.error.message}`,
    );
  } else {
    console.log(`Copied ${result.file}`);
  }
}
