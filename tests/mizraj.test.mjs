import test from 'node:test';
import assert from 'node:assert/strict';
import { angleDelta, greatCircleBearing, prayerDirection, rhumbBearing } from '../src/lib/mizraj.js';

const near = (actual, expected, tolerance) =>
  assert.ok(Math.abs(angleDelta(actual, expected)) <= tolerance, `${actual} is not within ${tolerance} of ${expected}`);

test('bearings match simple cases', () => {
  const target = { lat: 0, lng: 10 };
  near(greatCircleBearing(0, 0, target), 90, 0.01);
  near(rhumbBearing(0, 0, target), 90, 0.01);
  near(rhumbBearing(0, 20, target), 270, 0.01);
});

test('takes the short way across the 180° meridian', () => {
  near(rhumbBearing(0, 170, { lat: 0, lng: -170 }), 90, 0.01);
});

test('New York: map direction is east-southeast, shortest route is northeast', () => {
  const newYork = { lat: 40.7128, lng: -74.006 };
  const map = prayerDirection(newYork, 'eretz');
  const shortest = prayerDirection(newYork, 'greatCircle');
  assert.equal(map.zone, 'abroad');
  assert.ok(map.bearing > 90 && map.bearing < 112.5);
  assert.ok(shortest.bearing > 45 && shortest.bearing < 67.5);
});

test('chooses the rule by zone', () => {
  assert.equal(prayerDirection({ lat: 31.7767, lng: 35.2345 }).zone, 'jerusalem');
  assert.equal(prayerDirection({ lat: 32.0853, lng: 34.7818 }).zone, 'israel');
});

test('angleDelta returns the shortest signed turn', () => {
  assert.equal(angleDelta(10, 350), 20);
  assert.equal(angleDelta(350, 10), -20);
});
