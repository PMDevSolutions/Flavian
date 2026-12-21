#!/usr/bin/env node
// Theme token slug check
//
// A preset slug in theme.json is not always the name WordPress uses. It builds
// each preset's class and CSS variable from _wp_to_kebab_case( slug ), which
// puts a hyphen between a digit and a letter: the font size "2x-large" becomes
// .has-2-x-large-font-size and --wp--preset--font-size--2-x-large. Markup and
// CSS written with the slug as typed then match nothing, and the text falls
// back to the body size (issue #208).
//
// Three rules, each a failure:
//
//   rewritten  the slug is not what WordPress turns it into
//   reserved   one of the slug's classes is a class core puts on blocks for its
//              own purposes. The palette slug "border" makes .has-border-color,
//              which core adds to every block with a border colour, so the
//              preset's `color: ... !important` lands on all of them
//   duplicate  two presets produce the same class or the same variable
//
//   check-token-slugs.mjs themes/my-theme           # a theme directory
//   check-token-slugs.mjs themes/*/                 # several
//   check-token-slugs.mjs path/to/theme.json        # or the file itself
//
// Exit 0 when every theme.json is clean, 1 on any finding, 2 when there was
// nothing to check. No dependencies; runs on Node 18 or later.

import { readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

// ---------------------------------------------------------------------------
// _wp_to_kebab_case(), ported from wp-includes/functions.php.
// tests/fixtures/wp-kebab-case.json holds WordPress's own output for 420
// inputs, and the tests fail if this port disagrees on any of them.
// ---------------------------------------------------------------------------

const LOWER = 'a-z\\u00df-\\u00f6\\u00f8-\\u00ff';
const UPPER = 'A-Z\\u00c0-\\u00d6\\u00d8-\\u00de';
const NON_CHAR = '\\x00-\\x2f\\x3a-\\x40\\x5b-\\x60\\x7b-\\u00bf';
const PUNCTUATION = '\\u2000-\\u206f';
const SPACE =
  ' \\t\\x0b\\f\\u00a0\\ufeff\\n\\r\\u2028\\u2029\\u1680\\u180e\\u2000-\\u200a\\u202f\\u205f\\u3000';
const BREAK = NON_CHAR + PUNCTUATION + SPACE;

const rsBreak = `[${BREAK}]`;
const rsDigits = '\\d+';
const rsLower = `[${LOWER}]`;
// WordPress writes the digits pattern, `\d+`, inside this class, so `+` is in it too.
const rsMisc = `[^${BREAK}\\d+${LOWER}${UPPER}]`;
const rsUpper = `[${UPPER}]`;
const rsMiscLower = `(?:${rsLower}|${rsMisc})`;
const rsMiscUpper = `(?:${rsUpper}|${rsMisc})`;
const rsOrdLower = '\\d*(?:1st|2nd|3rd|(?![123])\\dth)(?=\\b|[A-Z_])';
const rsOrdUpper = '\\d*(?:1ST|2ND|3RD|(?![123])\\dTH)(?=\\b|[a-z_])';

const WORDS = new RegExp(
  [
    `${rsUpper}?${rsLower}+(?=${[rsBreak, rsUpper, '$'].join('|')})`,
    `${rsMiscUpper}+(?=${[rsBreak, rsUpper + rsMiscLower, '$'].join('|')})`,
    `${rsUpper}?${rsMiscLower}+`,
    `${rsUpper}+`,
    rsOrdUpper,
    rsOrdLower,
    rsDigits,
  ].join('|'),
  'gu',
);

/** What WordPress turns a preset slug into for its class and CSS variable. */
export function wpKebabCase(input) {
  const words = String(input).replaceAll("'", '').match(WORDS) ?? [];
  // PHP's strtolower() only changes ASCII letters.
  return words.join('-').replace(/[A-Z]/g, (c) => c.toLowerCase());
}

// ---------------------------------------------------------------------------
// The preset lists, as WP_Theme_JSON::PRESETS_METADATA declares them: where
// each list sits under `settings`, its variable, and its classes.
// ---------------------------------------------------------------------------

const PRESETS = [
  {
    path: ['color', 'palette'],
    cssVar: '--wp--preset--color--$slug',
    classes: ['has-$slug-color', 'has-$slug-background-color', 'has-$slug-border-color'],
  },
  {
    path: ['color', 'gradients'],
    cssVar: '--wp--preset--gradient--$slug',
    classes: ['has-$slug-gradient-background'],
  },
  { path: ['color', 'duotone'], cssVar: null, classes: [] },
  {
    path: ['typography', 'fontSizes'],
    cssVar: '--wp--preset--font-size--$slug',
    classes: ['has-$slug-font-size'],
  },
  {
    path: ['typography', 'fontFamilies'],
    cssVar: '--wp--preset--font-family--$slug',
    classes: ['has-$slug-font-family'],
  },
  {
    path: ['typography', 'textShadowPresets'],
    cssVar: '--wp--preset--text-shadow--$slug',
    classes: ['has-$slug-text-shadow'],
  },
  { path: ['spacing', 'spacingSizes'], cssVar: '--wp--preset--spacing--$slug', classes: [] },
  { path: ['shadow', 'presets'], cssVar: '--wp--preset--shadow--$slug', classes: [] },
  { path: ['border', 'radiusSizes'], cssVar: '--wp--preset--border-radius--$slug', classes: [] },
  {
    path: ['dimensions', 'aspectRatios'],
    cssVar: '--wp--preset--aspect-ratio--$slug',
    classes: [],
  },
  {
    path: ['dimensions', 'dimensionSizes'],
    cssVar: '--wp--preset--dimension--$slug',
    classes: [],
  },
];

// Classes WordPress core puts on blocks itself, with the same shape as a preset
// class. Read from core's block-library styles and block supports (WordPress
// trunk, December 2026). A preset that generates one of these styles every
// block that carries it.
const CORE_CLASSES = new Map([
  ['has-text-color', 'core adds it to every block that has a custom text colour'],
  ['has-link-color', 'core adds it to every block that has a custom link colour'],
  ['has-border-color', 'core adds it to every block that has a custom border colour'],
  ['has-icon-color', 'core adds it to blocks that have a custom icon colour'],
  [
    'has-icon-background-color',
    'core adds it to blocks that have a custom icon background colour',
  ],
  ['has-inline-color', 'core adds it to text highlighted with an inline colour'],
  ['has-custom-font-size', 'core adds it to every block that has a custom font size'],
]);

const fill = (pattern, slug) => pattern.replace('$slug', slug);

function presetLists(settings, prefix) {
  const lists = [];
  for (const preset of PRESETS) {
    const items = preset.path.reduce((node, key) => node?.[key], settings);
    if (Array.isArray(items)) {
      lists.push({ preset, items, path: `${prefix}.${preset.path.join('.')}` });
    }
  }
  return lists;
}

/**
 * Check one parsed theme.json.
 *
 * @param {unknown} themeJson
 * @returns {Array<{ rule: 'missing'|'rewritten'|'reserved'|'duplicate', path: string, slug: string, message: string }>}
 */
export function checkThemeJson(themeJson) {
  const findings = [];
  const settings = themeJson?.settings;
  if (!settings || typeof settings !== 'object') return findings;

  // Presets set for the whole theme, then those set for one block type. Each
  // scope has its own names: a block-level palette may repeat a theme-level slug.
  const scopes = [presetLists(settings, 'settings')];
  for (const [block, blockSettings] of Object.entries(settings.blocks ?? {})) {
    if (blockSettings && typeof blockSettings === 'object') {
      scopes.push(presetLists(blockSettings, `settings.blocks.${block}`));
    }
  }

  for (const lists of scopes) {
    const seen = new Map(); // class or variable -> "path "slug"" that produced it first
    for (const { preset, items, path } of lists) {
      for (const item of items) {
        const slug = item?.slug;
        if (typeof slug !== 'string' || slug === '') {
          findings.push({
            rule: 'missing',
            path,
            slug: String(slug ?? ''),
            message: 'a preset here has no slug, so it gets no class and no variable.',
          });
          continue;
        }

        const kebab = wpKebabCase(slug);
        if (kebab !== slug) {
          const names = [...preset.classes.map((c) => `.${fill(c, kebab)}`)];
          if (preset.cssVar) names.push(fill(preset.cssVar, kebab));
          const fix =
            kebab !== '' && wpKebabCase(kebab) === kebab
              ? ` Rename the slug to "${kebab}", or to a name with no digit next to a letter.`
              : ' Rename the slug to lowercase words and numbers joined by single hyphens.';
          findings.push({
            rule: 'rewritten',
            path,
            slug,
            message:
              `WordPress rewrites this slug to "${kebab}"` +
              (names.length ? `, so it makes ${names.join(' and ')}` : '') +
              `. Anything written with "${slug}" matches nothing.` +
              fix,
          });
        }

        const mine = `${path} "${slug}"`;
        const produced = preset.classes.map((c) => fill(c, kebab));
        if (preset.cssVar) produced.push(fill(preset.cssVar, kebab));
        for (const name of produced) {
          const isClass = !name.startsWith('--');
          const shown = isClass ? `.${name}` : name;

          if (isClass && CORE_CLASSES.has(name)) {
            findings.push({
              rule: 'reserved',
              path,
              slug,
              message:
                `this slug makes the class ${shown}, and ${CORE_CLASSES.get(name)}. ` +
                'The preset would then style all of those blocks. Rename the slug.',
            });
          }

          const first = seen.get(name);
          if (first && first !== mine) {
            findings.push({
              rule: 'duplicate',
              path,
              slug,
              message: `${shown} is also made by ${first}. Rename one of the two.`,
            });
          } else if (first === mine) {
            findings.push({
              rule: 'duplicate',
              path,
              slug,
              message: `this slug is listed twice, so ${shown} is defined twice. Remove one.`,
            });
          } else {
            seen.set(name, mine);
          }
        }
      }
    }
  }

  // One line per preset and rule is enough: a slug listed twice repeats for each
  // of its classes otherwise.
  const unique = new Map();
  findings.forEach((f, index) => {
    // Presets with no slug have nothing to tell them apart, so each one is kept.
    const key = f.rule === 'missing' ? `missing|${index}` : `${f.rule}|${f.path}|${f.slug}`;
    if (!unique.has(key)) unique.set(key, f);
  });
  return [...unique.values()];
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

async function resolveThemeJson(arg) {
  try {
    const info = await stat(arg);
    return info.isDirectory() ? join(arg, 'theme.json') : arg;
  } catch {
    return arg;
  }
}

async function main(args) {
  if (args.length === 0 || args.includes('--help')) {
    console.error('Usage: check-token-slugs.mjs <theme directory | theme.json>...');
    return 2;
  }

  let checked = 0;
  let problems = 0;
  for (const arg of args) {
    const file = await resolveThemeJson(arg);
    let raw;
    try {
      raw = await readFile(file, 'utf8');
    } catch {
      console.error(`  SKIP: ${file} not found`);
      continue;
    }
    checked += 1;

    let findings;
    try {
      findings = checkThemeJson(JSON.parse(raw));
    } catch (err) {
      console.error(`  FAIL: ${file} is not valid JSON (${err.message})`);
      problems += 1;
      continue;
    }
    for (const f of findings) {
      console.error(`  FAIL: ${file}: ${f.path} "${f.slug}": ${f.message}`);
    }
    problems += findings.length;
  }

  if (checked === 0) {
    console.error('Token slugs: no theme.json found; nothing was checked.');
    return 2;
  }
  console.log(`Token slugs: ${problems} problem(s) in ${checked} theme.json file(s)`);
  return problems === 0 ? 0 : 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exit(await main(process.argv.slice(2)));
}
