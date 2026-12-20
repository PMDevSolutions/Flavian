#!/usr/bin/env node
// Run `node --test` on the files matching one or more globs, and fail when the
// globs match nothing.
//
// `node --test` alone, or with a glob that matches no file, prints "tests 0" and
// exits 0. A renamed directory or a typo in the pattern would turn the suite
// into a check that cannot fail (issue #225). This wrapper resolves the globs
// first, refuses an empty list, and then hands the files to `node --test`.
//
//   node scripts/run-node-tests.mjs "tests/init/**/*.test.mjs"
//   node scripts/run-node-tests.mjs "tests/**/*.test.mjs" -- --test-concurrency=1
//
// Globs resolve against the current directory. Anything after `--` goes to
// `node --test` unchanged.

import { spawnSync } from 'node:child_process';
import { globSync } from 'node:fs';

const args = process.argv.slice(2);
const split = args.indexOf('--');
const patterns = split === -1 ? args : args.slice(0, split);
const passthrough = split === -1 ? [] : args.slice(split + 1);

if (patterns.length === 0) {
	console.error('usage: run-node-tests.mjs <glob>... [-- <node --test options>]');
	process.exit(2);
}

const files = [...new Set(patterns.flatMap((pattern) => globSync(pattern)))]
	.filter((file) => !file.split(/[\\/]/).includes('node_modules'))
	.sort();

if (files.length === 0) {
	console.error(`run-node-tests: no test files match ${patterns.join(', ')} in ${process.cwd()}`);
	process.exit(1);
}

console.error(`run-node-tests: ${files.length} test file(s)`);
const result = spawnSync(process.execPath, ['--test', ...passthrough, ...files], { stdio: 'inherit' });
if (result.error) {
	console.error(`run-node-tests: ${result.error.message}`);
	process.exit(1);
}
process.exit(result.status ?? 1);
