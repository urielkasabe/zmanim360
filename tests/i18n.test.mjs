import test from 'node:test';
import assert from 'node:assert/strict';
import es from '../src/i18n/es.js';
import en from '../src/i18n/en.js';
import he from '../src/i18n/he.js';

const keys = (dict, prefix = '') =>
  Object.entries(dict).flatMap(([k, v]) =>
    v && typeof v === 'object' && !Array.isArray(v) ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`]
  ).sort();

test('every language has the same keys', () => {
  assert.deepEqual(keys(en), keys(es));
  assert.deepEqual(keys(he), keys(es));
});
