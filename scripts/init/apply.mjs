import { writeEnv } from './generators/env.mjs';
import { setupTheme } from './generators/theme.mjs';
import { setupWooCommerce } from './generators/woocommerce.mjs';
import { initGit } from './generators/git.mjs';
import { verify } from './verifier.mjs';

async function runVerify(targetDir, config, logger, options) {
  const result = await verify(targetDir, config, options);
  if (!result.ok) {
    for (const f of result.failures) logger(`✗ ${f.check}: ${f.reason}`);
    throw new Error('Verification failed');
  }
  logger('✓ verify');
}

/**
 * The whole project setup: `.env`, theme, WooCommerce hook, git, verification.
 *
 * An existing `.env` is kept unless the caller passes `overwriteEnv: true`. The
 * setup wizard does (its answers belong in that file). A caller that does not,
 * such as a desktop app released before `applyTheme` existed and running its
 * Canva conversion through here, can then no longer replace a project's
 * database name and passwords.
 */
export async function apply(targetDir, config, logger = console.log, { overwriteEnv = false } = {}) {
  const { written } = await writeEnv(targetDir, config, { overwrite: overwriteEnv });
  logger(written
    ? '✓ .env'
    : '- .env already exists; left unchanged (delete it first to have setup write a new one)');

  const steps = [
    { name: 'theme',        run: () => setupTheme(targetDir, config) },
    { name: 'woocommerce',  run: () => setupWooCommerce(targetDir, config) },
    { name: 'git',          run: () => initGit(targetDir, config) },
  ];

  for (const step of steps) {
    await step.run();
    logger(`✓ ${step.name}`);
  }

  await runVerify(targetDir, config, logger);
}

/**
 * Build the theme and nothing else, for converting a design inside a project
 * that is already set up. It never reads or writes `.env`, adds no WooCommerce
 * hook and does not touch git, whatever the config says.
 */
export async function applyTheme(targetDir, config, logger = console.log) {
  await setupTheme(targetDir, config);
  logger('✓ theme');

  await runVerify(targetDir, config, logger, { env: false });
}
