const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
// Behavioral unit harness for actual inline script; not browser proof.
const page = fs.readFileSync(path.join(__dirname, '../src/pages/index.astro'), 'utf8');
const script = page.match(/<script is:inline[^>]*>([\s\S]*?)<\/script>/)[1];
function setup() {
  const ids = Object.fromEntries(['hero', 'hero-eyebrow', 'hero-title', 'hero-up', 'hero-ts'].map(id => [id, { dataset: {}, textContent: '' }]));
  const tiles = ['a', 'b', 'c', 'd'].map(slug => {
    const lamp = { classList: { remove() {}, add() {} } }, latency = { textContent: '—' };
    return { dataset: { slug, status: 'unknown' }, querySelector: selector => selector === '.lamp' ? lamp : latency };
  });
  let response = { services: [] };
  const context = { console: { warn() {} }, apiBase: 'http://fixture.invalid', setInterval() {},
    document: { getElementById: id => ids[id], querySelectorAll: () => tiles, querySelector: selector => tiles.find(t => selector === '[data-slug="' + t.dataset.slug + '"]') },
    fetch: async () => ({ ok: true, json: async () => response }) };
  vm.createContext(context); vm.runInContext(script.replace('    refresh()\n', ''), context);
  return { ids, tiles, refresh: async services => { response = { services, at: 1 }; await context.refresh(); } };
}
const service = (slug, status) => ({ slug, status, ms: 12 });
for (const [label, services, state, title, up] of [
  ['empty', [], 'unknown', 'Status incomplete', 0],
  ['partial', [service('a', 'up')], 'unknown', 'Status incomplete', 1],
  ['all degraded', ['a', 'b', 'c', 'd'].map(s => service(s, 'degraded')), 'degraded', 'Degraded', 0],
  ['all up', ['a', 'b', 'c', 'd'].map(s => service(s, 'up')), 'up', 'All systems operational', 4],
  ['duplicates', ['a', 'a', 'a', 'a'].map(s => service(s, 'up')), 'unknown', 'Status incomplete', 1],
  ['invalid status', [service('a', 'unexpected')], 'unknown', 'Status incomplete', 0],
  ['mixed missing/degraded', [service('a', 'degraded')], 'degraded', 'Degraded', 0]
]) test(label + ' reports accurate health and counts', async () => {
  const f = setup(); await f.refresh(services); assert.equal(f.ids.hero.dataset.state, state);
  assert.equal(f.ids['hero-title'].textContent, title); assert.equal(Number(f.ids['hero-up'].textContent), up);
});
test('later partial snapshot clears stale green tiles', async () => {
  const f = setup(); await f.refresh(['a', 'b', 'c', 'd'].map(s => service(s, 'up'))); await f.refresh([service('a', 'up')]);
  assert.deepEqual(f.tiles.map(t => t.dataset.status), ['up', 'unknown', 'unknown', 'unknown']); assert.equal(f.ids.hero.dataset.state, 'unknown');
});
test('malformed response clears previous healthy headline and count', async () => {
  const f = setup(); await f.refresh(['a', 'b', 'c', 'd'].map(s => service(s, 'up'))); await f.refresh(null);
  assert.equal(f.ids.hero.dataset.state, 'unknown'); assert.equal(f.ids['hero-title'].textContent, 'Status unavailable'); assert.equal(f.ids['hero-up'].textContent, '—');
});
