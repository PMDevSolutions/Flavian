// Slug helpers shared by the mapper's token builders. Derived tokens are always
// namespaced so they never overwrite the base theme's curated slugs.

/**
 * Turn an arbitrary name into a kebab-case slug fragment.
 *
 * @param {unknown} name
 * @returns {string}
 */
export function slugify(name) {
	return String(name ?? '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
}

/**
 * Put a hyphen between a letter and a digit. WordPress does the same when it
 * builds a preset's class and CSS variable (`heading1` gives
 * `.has-heading-1-font-size`), so a token slug has to be in that form already
 * or the classes and variables written from it match nothing.
 *
 * @param {string} slug  A slug from slugify().
 * @returns {string}
 */
function splitLettersFromDigits(slug) {
	return slug.replace(/([a-z])(?=[0-9])|([0-9])(?=[a-z])/g, '$1$2-');
}

/**
 * Build a namespaced, collision-free slug from a name. Appends a numeric suffix
 * if the namespaced slug is already taken. The result is a slug WordPress
 * leaves unchanged.
 *
 * @param {unknown} name
 * @param {string} namespace
 * @param {Set<string>} used  Slugs already in use (mutated by the caller after).
 * @param {string} [fallback] Used when the name slugifies to empty.
 * @returns {string}
 */
export function namespacedSlug(name, namespace, used, fallback = 'token') {
	const stem = slugify(name) || fallback;
	const base = splitLettersFromDigits(namespace ? `${namespace}-${stem}` : stem);
	let slug = base;
	let n = 2;
	while (used.has(slug)) {
		slug = `${base}-${n}`;
		n += 1;
	}
	return slug;
}
