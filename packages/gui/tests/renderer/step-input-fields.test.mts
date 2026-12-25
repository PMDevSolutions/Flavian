import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { InlineText } from '../../src/renderer/components/InlineText';
import { PipelinePanel } from '../../src/renderer/components/PipelinePanel';
import { StepInputFields } from '../../src/renderer/components/StepInputFields';
import { PRODUCTS, getScreen, getStep } from '../../src/shared/product';

// What the pipeline form shows, rendered from the real manifests.

function fields(product: string, stepId: string, values: Record<string, string> = {}): string {
  const { inputs = [] } = getStep(getScreen(PRODUCTS[product], 'pipeline'), stepId);
  return renderToStaticMarkup(createElement(StepInputFields, { inputs, values, onChange: () => {} }));
}

test('manifest copy renders its code and strong spans and nothing else', () => {
  const html = (text: string) => renderToStaticMarkup(createElement(InlineText, { text }));
  assert.equal(html('Run `pnpm dev` in the **Wix site** tab.'), 'Run <code>pnpm dev</code> in the <strong>Wix site</strong> tab.');
  assert.equal(html('2 * 3 <b>plain</b> `open'), '2 * 3 &lt;b&gt;plain&lt;/b&gt; `open');
});

test("Flavian's Figma form keeps its field and its Dev Mode note", () => {
  assert.equal(
    fields('flavian', 'figma'),
    '<label class="field"><span>Figma file URL (Dev Mode)</span>' +
      '<input placeholder="https://www.figma.com/design/…" spellcheck="false" value=""/></label>' +
      '<p class="hint-note">Figma conversion needs <strong>Figma Dev Mode</strong> (a Figma ' +
      'Professional plan or higher) and opens a headless Claude Code session — Claude Code with ' +
      'Figma access must be configured.</p>',
  );
});

test("Flavian's Canva and InDesign forms keep their picker next to the field", () => {
  const picker = (label: string, placeholder: string) =>
    `<div class="field"><span>${label}</span><div class="input-row">` +
    `<input placeholder="${placeholder}" spellcheck="false" value=""/>` +
    '<button type="button">Browse…</button></div></div>';
  assert.equal(fields('flavian', 'canva'), picker('Canva export directory', './canva-export'));
  assert.equal(fields('flavian', 'indesign'), picker('InDesign file (.idml or .pdf)', './brochure.idml'));
});

test('a field complains about a bad value, not about one still empty', () => {
  const message = '<span class="field-error">Enter a valid figma.com URL.</span>';
  assert.ok(fields('flavian', 'figma', { figmaUrl: 'https://example.com' }).includes(message));
  assert.ok(!fields('flavian', 'figma', { figmaUrl: '  ' }).includes('field-error'));
  assert.ok(!fields('flavian', 'figma', { figmaUrl: 'https://figma.com/x' }).includes('field-error'));
});

test("Vespasian's Canva form explains the Claude Code session it opens", () => {
  assert.match(fields('vespasian', 'canva'), /<\/div><p class="hint-note">Canva conversion opens/);
});

test('the panel opens on the first conversion, with nothing to launch yet', () => {
  const html = renderToStaticMarkup(createElement(PipelinePanel));
  assert.match(html, /<option value="figma" selected="">Figma<\/option><option value="canva">/);
  assert.match(html, /<span>Theme slug<\/span><input placeholder="my-theme"/);
  assert.match(html, /<button type="submit" disabled="">Launch conversion<\/button>/);
});
