import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  wpKebabCase,
  checkThemeJson,
} from '../../scripts/theme-token-auditor/check-token-slugs.mjs';

const fixture = JSON.parse(
  await readFile(new URL('../fixtures/wp-kebab-case.json', import.meta.url), 'utf8'),
);

/** A theme.json with one preset list filled in. */
function theme({ palette = [], fontSizes = [], fontFamilies = [], spacingSizes = [], gradients = [] }) {
  return {
    version: 3,
    settings: {
      color: { palette, gradients },
      typography: { fontSizes, fontFamilies },
      spacing: { spacingSizes },
    },
  };
}
const color = (slug) => ({ slug, color: '#123456', name: slug });
const size = (slug) => ({ slug, size: '1rem', name: slug });

test('wpKebabCase gives what WordPress gives, on every case in the table', () => {
  // The table was produced by WordPress's own _wp_to_kebab_case(); see its "source".
  assert.ok(fixture.cases.length >= 400);
  const wrong = fixture.cases
    .filter(([input, expected]) => wpKebabCase(input) !== expected)
    .map(([input, expected]) => `${JSON.stringify(input)}: want ${expected}, got ${wpKebabCase(input)}`);
  assert.deepEqual(wrong, []);
});

test('a theme with safe slugs has no findings', () => {
  const findings = checkThemeJson(
    theme({
      // "background" is safe: core's marker class is .has-background, not .has-background-color.
      palette: [color('background'), color('primary'), color('primary-hover'), color('neutral-900')],
      fontSizes: [size('small'), size('x-large'), size('xx-large'), size('heading-1'), size('21st')],
      fontFamilies: [{ slug: 'open-sans', fontFamily: 'Open Sans' }],
      spacingSizes: [size('20'), size('110')],
    }),
  );
  assert.deepEqual(findings, []);
});

test('a slug WordPress rewrites is a finding that names the rewritten form', () => {
  const findings = checkThemeJson(theme({ fontSizes: [size('large'), size('2x-large')] }));
  assert.equal(findings.length, 1);
  assert.equal(findings[0].rule, 'rewritten');
  assert.equal(findings[0].path, 'settings.typography.fontSizes');
  assert.equal(findings[0].slug, '2x-large');
  assert.match(findings[0].message, /2-x-large/);
  assert.match(findings[0].message, /--wp--preset--font-size--2-x-large/);
});

test('every preset list is checked for rewritten slugs, block-level ones too', () => {
  const json = theme({
    palette: [color('brand2')],
    gradients: [{ slug: 'sunsetGlow', gradient: 'linear-gradient(red, blue)' }],
    fontFamilies: [{ slug: 'font2go', fontFamily: 'Font2Go' }],
    spacingSizes: [size('4px')],
  });
  json.settings.shadow = { presets: [{ slug: 'shadow_sm', shadow: '0 1px 2px #000' }] };
  json.settings.blocks = { 'core/button': { color: { palette: [color('cta2')] } } };

  const found = checkThemeJson(json).map((f) => `${f.path}:${f.slug}`);
  assert.deepEqual(found.sort(), [
    'settings.blocks.core/button.color.palette:cta2',
    'settings.color.gradients:sunsetGlow',
    'settings.color.palette:brand2',
    'settings.shadow.presets:shadow_sm',
    'settings.spacing.spacingSizes:4px',
    'settings.typography.fontFamilies:font2go',
  ]);
});

test('palette slugs that collide with a class core puts on blocks are findings', () => {
  for (const slug of ['text', 'link', 'border', 'icon', 'inline']) {
    const findings = checkThemeJson(theme({ palette: [color('primary'), color(slug)] }));
    assert.equal(findings.length, 1, slug);
    assert.equal(findings[0].rule, 'reserved', slug);
    assert.equal(findings[0].slug, slug);
    assert.match(findings[0].message, new RegExp(`\\.has-${slug}-color`));
  }
});

test('the font size slug "custom" collides with .has-custom-font-size', () => {
  const findings = checkThemeJson(theme({ fontSizes: [size('custom')] }));
  assert.deepEqual(findings.map((f) => f.rule), ['reserved']);
  // The same word is fine where it makes a different class.
  assert.deepEqual(checkThemeJson(theme({ palette: [color('custom')] })), []);
  assert.deepEqual(checkThemeJson(theme({ fontSizes: [size('text'), size('border')] })), []);
});

test('two presets that produce the same class are a finding', () => {
  // .has-primary-background-color comes from "primary" (as a background) and
  // from "primary-background" (as a text colour).
  const clash = checkThemeJson(theme({ palette: [color('primary'), color('primary-background')] }));
  assert.deepEqual(clash.map((f) => f.rule), ['duplicate']);
  assert.match(clash[0].message, /\.has-primary-background-color/);

  const twice = checkThemeJson(theme({ spacingSizes: [size('40'), size('40')] }));
  assert.deepEqual(twice.map((f) => f.rule), ['duplicate']);
  assert.match(twice[0].message, /--wp--preset--spacing--40/);
});

test('a preset with no usable slug is a finding', () => {
  const findings = checkThemeJson(theme({ palette: [{ color: '#fff' }, { slug: '', color: '#000' }] }));
  assert.deepEqual(findings.map((f) => f.rule), ['missing', 'missing']);
});

test('a theme.json with no settings has nothing to find', () => {
  assert.deepEqual(checkThemeJson({ version: 3 }), []);
});
