import { readFile, writeFile, access } from 'node:fs/promises';
import { constants } from 'node:fs';
import { join } from 'node:path';

async function exists(path) {
  try { await access(path, constants.F_OK); return true; } catch { return false; }
}

/**
 * Build `.env` from `.env.example` plus the wizard's answers.
 *
 * A project's `.env` holds its database name and passwords, so an existing file
 * is left alone unless the caller passes `overwrite: true`. Returns
 * `{ written }` so the caller can say which of the two happened.
 */
export async function writeEnv(targetDir, config, { overwrite = false } = {}) {
  const envPath = join(targetDir, '.env');
  if (!overwrite && await exists(envPath)) return { written: false };

  const examplePath = join(targetDir, '.env.example');
  try {
    await access(examplePath, constants.R_OK);
  } catch {
    throw new Error(`.env.example not found in ${targetDir}`);
  }

  const lines = (await readFile(examplePath, 'utf8')).split(/\r?\n/);
  const overrides = {
    WORDPRESS_DB_NAME: config.projectName,
    WP_ADMIN_EMAIL: config.adminEmail,
    WP_SITE_TITLE: config.siteTitle,
    WP_PORT: String(config.port),
    WC_DEFAULT_THEME: config.projectName,
    WP_MULTISITE: String(Boolean(config.multisite)),
  };

  // Only commit a multisite mode and network title when multisite is enabled;
  // otherwise leave the .env.example defaults (e.g. MS_NETWORK_TITLE) untouched.
  if (config.multisite) {
    overrides.WP_MULTISITE_MODE = config.multisiteMode ?? 'subdirectory';
    overrides.MS_NETWORK_TITLE = config.siteTitle;
  }

  const seen = new Set();
  const out = lines.map(line => {
    const m = /^([A-Z_]+)=/.exec(line);
    if (!m) return line;
    seen.add(m[1]);
    return overrides[m[1]] != null ? `${m[1]}=${overrides[m[1]]}` : line;
  });

  for (const [key, value] of Object.entries(overrides)) {
    if (!seen.has(key)) out.push(`${key}=${value}`);
  }

  // `wx` fails if a .env appeared since the check above, so a file this run did
  // not expect is never replaced.
  await writeFile(envPath, out.join('\n') + '\n', overwrite ? undefined : { flag: 'wx' });
  return { written: true };
}
