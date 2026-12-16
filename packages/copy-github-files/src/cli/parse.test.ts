// cspell:ignore outptu
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { testEach } from '@streetsidesoftware/test-each';

import type { CommandLine } from './parse.ts';
import { parseCommandLine } from './parse.ts';

describe('parseCommandLine', () => {
  test('reads the repository, the paths and every option', () => {
    const args = ['owner/repo', 'a.md', 'b.md', '--output', 'docs', '--ref', 'v2', '--concurrency', '2'];

    const more = [
      '--exclude',
      'banner.png',
      '--exclude',
      '!logo.png',
      '--user-agent',
      'my-tool',
      '--fail-fast',
      '--silent',
    ];

    assert.deepEqual(parseCommandLine([...args, ...more]), {
      repo: 'owner/repo',
      paths: ['a.md', 'b.md'],
      output: 'docs',
      latest: false,
      defaultBranch: false,
      ref: 'v2',
      exclude: ['banner.png', '!logo.png'],
      concurrency: 2,
      userAgent: 'my-tool',
      failFast: true,
      silent: true,
      help: false,
    });
  });

  test('gives the defaults for the options left out', () => {
    assert.deepEqual(parseCommandLine(['owner/repo', 'a.md']), {
      repo: 'owner/repo',
      paths: ['a.md'],
      output: '.',
      latest: false,
      defaultBranch: false,
      ref: undefined,
      exclude: [],
      concurrency: undefined,
      userAgent: undefined,
      failFast: false,
      silent: false,
      help: false,
    });
  });

  testEach`
    option             | rawName
    ${'--outptu'}      | ${'--outptu'}
    ${'--outptu=docs'} | ${'--outptu'}
    ${'-o'}            | ${'-o'}
  `('names the unknown option in $option', ({ option, rawName }) => {
    assert.equal(
      parseCommandLine(['owner/repo', 'a.md', option]),
      `Unknown option ${rawName}. The options are --output, --latest, --default-branch, --ref, --exclude, --concurrency, --user-agent, --fail-fast, --silent and --help.`,
    );
  });

  testEach`
    args
    ${['--ref']}
    ${['--ref', '--output', 'docs']}
  `('names the option without its value in $args', ({ args }) => {
    assert.equal(
      parseCommandLine(['owner/repo', 'a.md', ...args]),
      'The --ref option must name a branch, tag or commit.',
    );
  });

  test('accepts a value that starts with a dash when written with =', () => {
    const commandLine = parseCommandLine(['owner/repo', 'a.md', '--ref=-v1']) as CommandLine;

    assert.equal(commandLine.ref, '-v1');
  });

  testEach`
    option
    ${'--help=yes'}
    ${'--latest=yes'}
    ${'--default-branch=yes'}
    ${'--silent=yes'}
    ${'--fail-fast=yes'}
  `('refuses a value for $option', ({ option }) => {
    const rawName = option.slice(0, option.indexOf('='));

    assert.equal(parseCommandLine(['owner/repo', 'a.md', option]), `The ${rawName} option takes no value.`);
  });

  test('reads --latest and --default-branch', () => {
    const latest = parseCommandLine(['owner/repo', 'a.md', '--latest']) as CommandLine;
    const defaultBranch = parseCommandLine(['owner/repo', 'a.md', '--default-branch']) as CommandLine;

    assert.deepEqual([latest.latest, latest.defaultBranch], [true, false]);
    assert.deepEqual([defaultBranch.latest, defaultBranch.defaultBranch], [false, true]);
  });

  testEach`
    args
    ${['--latest', '--default-branch']}
    ${['--latest', '--ref', 'main']}
    ${['--default-branch', '--ref', 'main']}
    ${['--latest', '--default-branch', '--ref', 'main']}
  `('refuses $args together', ({ args }) => {
    assert.equal(
      parseCommandLine(['owner/repo', 'a.md', ...args]),
      'Only one of --latest, --default-branch and --ref can be given.',
    );
  });

  testEach`
    option        | message
    ${'--output='} | ${'The --output option must name a folder.'}
    ${'--ref='}    | ${'The --ref option must name a branch, tag or commit.'}
    ${'--exclude='} | ${'The --exclude option must name a file or folder, such as footer.md.'}
    ${'--user-agent='} | ${'The --user-agent option must name a user agent, such as my-tool.'}
  `('refuses an empty $option', ({ option, message }) => {
    assert.equal(parseCommandLine(['owner/repo', 'a.md', option]), message);
  });

  testEach`
    value
    ${'0'}
    ${'-1'}
    ${'1.5'}
    ${'many'}
    ${''}
    ${'08'}
  `('refuses --concurrency=$value', ({ value }) => {
    assert.equal(
      parseCommandLine(['owner/repo', 'a.md', `--concurrency=${value}`]),
      'The --concurrency option must be a whole number of at least 1.',
    );
  });
});
