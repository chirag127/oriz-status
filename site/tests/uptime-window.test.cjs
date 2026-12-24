const { test } = require('node:test');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const worker = import(pathToFileURL(path.join(__dirname, '../workers/status-api.ts')).href);
for (const [raw, days] of [[null, 30], ['abc', 30], ['NaN', 30], ['Infinity', 30], ['-Infinity', 30], ['2.9', 2], ['0.9', 1], ['0', 1], ['-5', 1], ['1000', 90], ['45', 45]]) {
  test('window ' + JSON.stringify(raw) + ' preserves samples with ' + days + ' finite days', async () => {
    const { default: api, clampDays } = await worker; assert.equal(clampDays(raw), days);
    const day = new Date().toISOString().slice(0, 10);
    const env = { STATUS_KV: { get: async () => JSON.stringify({ history: { [day]: { fixture: { up: 3, down: 1, total: 4 } } } }) } };
    const url = new URL('https://fixture.invalid/api/uptime?slug=fixture'); if (raw !== null) url.searchParams.set('days', raw);
    const response = await api.fetch(new Request(url), env); assert.equal(response.status, 200);
    const body = await response.json(); assert.equal(body.days, days); assert.equal(body.daily.length, days); assert.equal(body.samples, 4); assert.equal(body.uptime, 75);
  });
}
