import { test } from 'node:test';
import assert from 'node:assert/strict';
import { namespacedSlug, slugify } from '../../src/indesign/map/slug.js';
import { wpKebabCase } from '../../../../scripts/theme-token-auditor/check-token-slugs.mjs';

// WordPress builds a preset's class and CSS variable from _wp_to_kebab_case( slug ),
// which splits a letter from a digit. A token slug that is not already in that
// form leaves the generated classes and variables matching nothing (issue #208).

const STYLE_AND_SWATCH_NAMES = [
	'H1',
	'Heading1',
	'Heading 1',
	'Body2',
	'2nd Level',
	'Caption 9pt',
	'PANTONE 185 C',
	'C=100 M=0 Y=0 K=0',
	'Brand Blue 2',
	'Font2Go',
	'Source Sans 3',
	'DIN 2014',
	'R=12 G=34 B=56',
	'Text',
	'été 2026',
	'',
];

test('a token slug splits letters from digits, the way WordPress will', () => {
	assert.equal(namespacedSlug('H1', 'id', new Set()), 'id-h-1');
	assert.equal(namespacedSlug('Heading1', 'id', new Set()), 'id-heading-1');
	assert.equal(namespacedSlug('Body2', 'id', new Set()), 'id-body-2');
	assert.equal(namespacedSlug('Caption 9pt', 'id', new Set()), 'id-caption-9-pt');
	assert.equal(namespacedSlug('Font2Go', '', new Set()), 'font-2-go');
});

test('names that were already safe keep their slug', () => {
	assert.equal(namespacedSlug('Heading 1', 'id', new Set()), 'id-heading-1');
	assert.equal(namespacedSlug('PANTONE 185 C', 'id', new Set()), 'id-pantone-185-c');
	assert.equal(namespacedSlug('Brand Blue', 'id', new Set()), 'id-brand-blue');
});

test('WordPress leaves every token slug unchanged, whatever the name or namespace', () => {
	for (const namespace of ['id', '', 'brochure2026', 'acme']) {
		const used = new Set();
		for (const name of STYLE_AND_SWATCH_NAMES) {
			const slug = namespacedSlug(name, namespace, used);
			used.add(slug);
			assert.equal(wpKebabCase(slug), slug, `${JSON.stringify(name)} in "${namespace}" gave ${slug}`);
		}
	}
});

test('two names that end up alike still get different slugs', () => {
	const used = new Set();
	const first = namespacedSlug('Heading1', 'id', used);
	used.add(first);
	const second = namespacedSlug('Heading 1', 'id', used);
	assert.equal(first, 'id-heading-1');
	assert.equal(second, 'id-heading-1-2');
	assert.equal(wpKebabCase(second), second);
});

test('slugify itself is unchanged: theme folder names keep their digits where they are', () => {
	assert.equal(slugify('Summer2026 Brochure'), 'summer2026-brochure');
});
