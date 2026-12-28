import { describe, expect, it } from 'vitest';
import { angleDelta, continuousAngle, declination, prayerDirection } from '../src/lib/mizraj.js';
import { place } from './helpers.js';

describe('la brújula gira siempre por el camino corto', () => {
  it('cruza el norte sin dar la vuelta', () => {
    expect(continuousAngle(359, 1)).toBe(361);
    expect(continuousAngle(1, 359)).toBe(-1);
  });

  it('tres vueltas completas en cada sentido: nunca salta', () => {
    for (const step of [7, -7]) {
      let shown = 0;
      for (let real = 0; Math.abs(real) <= 1080; real += step) {
        const next = continuousAngle(shown, ((real % 360) + 360) % 360);
        expect(Math.abs(next - shown)).toBeLessThanOrEqual(7.001);
        shown = next;
      }
      expect(Math.abs(shown)).toBeGreaterThan(1000);
    }
  });

  it('angleDelta sirve aunque el ángulo acumulado sea de varias vueltas', () => {
    expect(angleDelta(10, 1090)).toBe(0);
    expect(angleDelta(350, -1090)).toBe(0);
  });
});

describe('dirección de tefilá', () => {
  it.each([['buenos-aires', 53], ['new-york', 96], ['tel-aviv', 128]])('%s → %i°', (city, deg) => {
    expect(Math.round(prayerDirection(place(city), 'eretz').bearing)).toBe(deg);
  });
  it('Buenos Aires: el norte magnético está unos 10,3° al oeste', () => {
    expect(declination(-34.6037, -58.3816, new Date(Date.UTC(2026, 11, 27)))).toBeCloseTo(-10.3, 1);
  });
});
