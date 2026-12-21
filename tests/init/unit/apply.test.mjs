import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, cp, writeFile, readFile, access, rm } from 'node:fs/promises';
import { constants } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as applyModule from '../../../scripts/init/apply.mjs';

const { apply, applyTheme } = applyModule;
const REPO_ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const CANVA_FIXTURE = join(REPO_ROOT, 'tests/fixtures/canva/landing');

// A project that is already set up: its .env holds values the owner chose, none
// of which match .env.example or the slug of the design being converted.
const EXISTING_ENV = [
  'WORDPRESS_DB_NAME=client_site',
  'WORDPRESS_DB_PASSWORD=s3cret',
  'WP_ADMIN_EMAIL=owner@client.test',
  'WC_DEFAULT_THEME=first-design',
  'WP_PORT=8123',
  '',
].join('\n');

async function stageProject(t, { env = EXISTING_ENV } = {}) {
  const dir = await mkdtemp(join(tmpdir(), 'apply-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  await cp(join(REPO_ROOT, '.env.example'), join(dir, '.env.example'));
  await cp(join(REPO_ROOT, '.claude/templates/theme'), join(dir, '.claude/templates/theme'), {
    recursive: true,
  });
  if (env != null) await writeFile(join(dir, '.env'), env);
  return dir;
}

function config(overrides = {}) {
  return {
    projectName: 'second-design',
    siteTitle: 'Second Design',
    themeStarter: 'blank',
    canvaExport: null,
    woocommerce: false,
    multisite: false,
    multisiteMode: 'subdirectory',
    port: 8080,
    adminEmail: 'admin@example.com',
    initGit: false,
    ...overrides,
  };
}

async function exists(path) {
  try { await access(path, constants.F_OK); return true; } catch { return false; }
}

function collect() {
  const lines = [];
  return { lines, logger: (line) => lines.push(line) };
}

test('applyTheme builds the theme and leaves an existing .env byte for byte', async (t) => {
  const dir = await stageProject(t);
  const { lines, logger } = collect();

  await applyTheme(dir, config(), logger);

  assert.equal(await readFile(join(dir, '.env'), 'utf8'), EXISTING_ENV);
  assert.ok(await exists(join(dir, 'themes/second-design/style.css')));
  assert.deepEqual(lines, ['✓ theme', '✓ verify']);
});

test('applyTheme converts a Canva export without touching .env (Trajan #7)', async (t) => {
  const dir = await stageProject(t);

  await applyTheme(dir, config({ themeStarter: 'canva', canvaExport: CANVA_FIXTURE }), () => {});

  assert.equal(await readFile(join(dir, '.env'), 'utf8'), EXISTING_ENV);
  const pattern = await readFile(
    join(dir, 'themes/second-design/patterns/canva-content.php'),
    'utf8',
  );
  assert.match(pattern, /Welcome to Acme/);
});

test('applyTheme does not create a .env, and does not need one to verify', async (t) => {
  const dir = await stageProject(t, { env: null });

  await applyTheme(dir, config(), () => {});

  assert.equal(await exists(join(dir, '.env')), false);
  assert.ok(await exists(join(dir, 'themes/second-design/theme.json')));
});

test('applyTheme skips WooCommerce and git even when the config asks for them', async (t) => {
  const dir = await stageProject(t);

  await applyTheme(dir, config({ woocommerce: true, initGit: true }), () => {});

  assert.equal(
    await exists(join(dir, 'scripts/wordpress-install/post-install.d/10-woocommerce.sh')),
    false,
  );
  assert.equal(await exists(join(dir, '.git')), false);
});

test('applyTheme fails when the built theme does not verify', async (t) => {
  const dir = await stageProject(t);
  // A template with no index.html produces a theme the verifier rejects.
  await rm(join(dir, '.claude/templates/theme/templates/index.html'));

  await assert.rejects(() => applyTheme(dir, config(), () => {}), /Verification failed/);
});

test('apply keeps an existing .env by default and says so', async (t) => {
  const dir = await stageProject(t);
  const { lines, logger } = collect();

  await apply(dir, config(), logger);

  assert.equal(await readFile(join(dir, '.env'), 'utf8'), EXISTING_ENV);
  assert.ok(
    lines.some((line) => /\.env already exists/.test(line) && /left unchanged/.test(line)),
    lines.join('\n'),
  );
  assert.ok(!lines.includes('✓ .env'), 'must not claim it wrote .env');
  assert.ok(await exists(join(dir, 'themes/second-design/style.css')));
});

test('apply with overwriteEnv rebuilds .env from the wizard answers', async (t) => {
  const dir = await stageProject(t);
  const { lines, logger } = collect();

  await apply(dir, config({ port: 8090 }), logger, { overwriteEnv: true });

  const env = await readFile(join(dir, '.env'), 'utf8');
  assert.match(env, /^WORDPRESS_DB_NAME=second-design$/m);
  assert.match(env, /^WP_PORT=8090$/m);
  assert.ok(lines.includes('✓ .env'));
});

test('apply writes .env when the project has none', async (t) => {
  const dir = await stageProject(t, { env: null });
  const { lines, logger } = collect();

  await apply(dir, config(), logger);

  assert.match(await readFile(join(dir, '.env'), 'utf8'), /^WORDPRESS_DB_NAME=second-design$/m);
  assert.ok(lines.includes('✓ .env'));
});
