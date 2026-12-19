#!/usr/bin/env node
import { run } from './cli/index.ts';

// A reader such as `head` closes the pipe when it has enough. The run goes on, since it may still have files to write.
process.stdout.on('error', (error: NodeJS.ErrnoException) => {
  if (error.code !== 'EPIPE') throw error;
});

process.exitCode = await run(process.argv.slice(2));
