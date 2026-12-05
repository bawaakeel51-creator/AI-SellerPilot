import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

test('QA preview selects only the four bundled pages and ignores unknown selections', () => {
  const html = readFileSync(new URL('../qa-preview.html', import.meta.url), 'utf8');
  const elements = Object.fromEntries(['preview','page','width','check','status'].map(id => [id, {}]));
  // The committed fixture contains a single inline script.
  const start = html.indexOf('<script>');
  const end = html.indexOf('</script>', start);
  assert.ok(start >= 0 && end > start);
  runInNewContext(html.slice(start + '<script>'.length, end), {
    document: { getElementById: id => elements[id] }
  });
  const select = value => elements.page.onchange({target: {value}});
  for (const page of ['listing.html','workspace.html','research.html','index.html']) {
    select(page);
    assert.equal(elements.preview.src, page);
  }
  select('unlisted.html');
  assert.equal(elements.preview.src, 'index.html');
});
