import test from 'node:test';
import assert from 'node:assert/strict';
import { METHOD_IDS, computeZmanim, nextPrayer } from '../src/lib/zmanim.js';
import { civilDate } from '../src/lib/time.js';

const buenosAires = { lat: -34.6037, lng: -58.3816, tz: 'America/Argentina/Buenos_Aires', il: false, name: 'Buenos Aires' };
const longyearbyen = { lat: 78.22, lng: 15.65, tz: 'Arctic/Longyearbyen', il: false, name: 'Longyearbyen' };
const day = civilDate({ y: 2026, m: 12, d: 27 });

for (const method of METHOD_IDS) {
  test(`${method}: the main times of the day are in order`, () => {
    const { byKey, polar } = computeZmanim(day, buenosAires, method);
    const keys = ['alot', 'netz', 'shma', 'tefila', 'chatzot', 'minchaGedola', 'minchaKetana', 'plag', 'shkia', 'tzeit'];
    const times = keys.map((k) => byKey[k].getTime());
    assert.equal(polar, false);
    assert.deepEqual(times, [...times].sort((a, b) => a - b));
  });
}

test('Magen Avraham gives an earlier latest Shema than the GRA', () => {
  const gra = computeZmanim(day, buenosAires, 'gra').byKey.shma;
  const mga = computeZmanim(day, buenosAires, 'mga').byKey.shma;
  assert.ok(mga < gra);
});

test('Rabenu Tam: night starts 72 minutes after sunset', () => {
  const { byKey } = computeZmanim(day, buenosAires, 'rt');
  assert.equal(Math.round((byKey.tzeit - byKey.shkia) / 60000), 72);
});

test('Arvit is still the current prayer after civil midnight, until chatzot', () => {
  const start = computeZmanim(day, buenosAires).prayers.find((p) => p.key === 'arvit').start;
  assert.equal(nextPrayer(day, buenosAires, 'gra', new Date(start.getTime() + 60000)).status, 'current');

  // 00:10 on Dec 28 in Buenos Aires: the prayer belongs to the previous day.
  const next = nextPrayer(civilDate({ y: 2026, m: 12, d: 28 }), buenosAires, 'gra', new Date('2026-12-28T00:10:00-03:00'));
  assert.deepEqual([next.key, next.status, next.dayOffset], ['arvit', 'current', -1]);
});

test('reports days without sunrise or sunset', () => {
  assert.equal(computeZmanim(civilDate({ y: 2026, m: 6, d: 21 }), longyearbyen).polar, true);
});
