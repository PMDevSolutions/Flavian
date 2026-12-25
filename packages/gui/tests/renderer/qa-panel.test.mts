import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { QaExtraArtifacts, QaPanel, qaInputs } from '../../src/renderer/components/QaPanel';
import { PRODUCTS, getScreen } from '../../src/shared/product';

// The QA screen: Flavian's is pinned as it was before the screen read its copy, inputs and
// artifact sections from the manifest; the declared sections are rendered from sample artifacts.

test("Flavian's QA screen opens exactly as before", () => {
  assert.equal(
    renderToStaticMarkup(createElement(QaPanel)),
    '<section class="panel"><header class="panel-header"><h1>Visual QA</h1>' +
      '<button type="button">Refresh</button></header>' +
      '<p class="panel-intro">Run visual regression and Lighthouse, then review the artifacts. ' +
      'These need a running, seeded WordPress site (start it from the WordPress tab).</p>' +
      '<div class="button-row"><button type="button">Run visual diff</button>' +
      '<button type="button">Run Lighthouse</button></div>' +
      '<div class="group"><h2>Visual regression</h2><p class="panel-intro">No tests/visual/report.json ' +
      'yet — run the visual diff.</p></div>' +
      '<div class="group"><h2>Lighthouse</h2><p class="panel-intro">No .lighthouseci results yet — ' +
      'run Lighthouse.</p></div></section>',
  );
});

test('the QA form asks once for an input several steps share', () => {
  assert.deepEqual(qaInputs(getScreen(PRODUCTS.flavian, 'qa').steps), []);
  assert.deepEqual(
    qaInputs(getScreen(PRODUCTS.aurelius, 'qa').steps).map((i) => i.name),
    ['url'],
  );
});

const extra = (props: Parameters<typeof QaExtraArtifacts>[0]): string =>
  renderToStaticMarkup(createElement(QaExtraArtifacts, props));

test('a gallery shows one captioned image per file', () => {
  const html = extra({
    declared: true,
    reports: [],
    galleries: [
      {
        title: 'Regression diffs',
        relDir: '.claude/visual-qa/diffs/regression',
        images: ['.claude/visual-qa/diffs/regression/home.png', '.claude/visual-qa/diffs/regression/about.png'],
      },
    ],
  });
  assert.match(html, /^<div class="group"><h2>Regression diffs<\/h2><div class="diff-images">/);
  assert.match(html, /<figcaption>home\.png<\/figcaption>/);
  assert.match(html, /<figcaption>about\.png<\/figcaption>/);
  assert.ok(!html.includes('No QA artifacts yet'));
});

test('a product that declares artifacts and has none yet says so', () => {
  assert.equal(
    extra({ declared: true, reports: [], galleries: [] }),
    '<p class="panel-intro">No QA artifacts yet — run a step above.</p>',
  );
});

test('a product that declares none gets no extra section at all', () => {
  assert.equal(extra({ declared: false, reports: [], galleries: [] }), '');
});
