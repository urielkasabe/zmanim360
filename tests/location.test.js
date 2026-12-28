import { beforeEach, describe, expect, it, vi } from 'vitest';

const geo = vi.hoisted(() => ({ checkPermissions: vi.fn(), requestPermissions: vi.fn(), getCurrentPosition: vi.fn() }));
vi.mock('@capacitor/geolocation', () => ({ Geolocation: geo }));
vi.mock('@capacitor/core', async (original) => {
  const core = await original();
  return { ...core, Capacitor: { ...core.Capacitor, isNativePlatform: () => true, getPlatform: () => 'android' } };
});

const { getGpsLocation } = await import('../src/lib/location.js');
const { t } = await import('../src/i18n/index.js');

const fail = (n, message) => Object.assign(new Error(message), { code: `OS-PLUG-GLOC-${n}` });
const OFF = fail('0007', 'Location services are not enabled.');
const buenosAires = { coords: { latitude: -34.6037, longitude: -58.3816 } };

beforeEach(() => {
  vi.resetAllMocks();
  geo.checkPermissions.mockResolvedValue({ location: 'granted', coarseLocation: 'granted' });
  geo.getCurrentPosition.mockResolvedValue(buenosAires);
});

describe('cuando el usuario toca "Usar mi ubicación actual"', () => {
  it('con el GPS apagado deja que Android ofrezca activarlo', async () => {
    geo.checkPermissions.mockRejectedValue(OFF);
    geo.requestPermissions.mockRejectedValue(OFF);
    expect((await getGpsLocation({ ask: true })).cityId).toBe('buenos-aires');
  });

  it.each([
    ['0009', 'Request to enable location was denied.', 'location.off'],
    ['0007', 'Location services are not enabled.', 'location.off'],
    ['0017', 'Unable to retrieve location because device has both Network and Location turned off.', 'location.off'],
    ['0003', 'Location permission request was denied.', 'location.denied'],
    ['0010', 'Could not obtain location in time.', 'location.failed'],
  ])('el error %s se muestra traducido', async (code, message, key) => {
    geo.getCurrentPosition.mockRejectedValue(fail(code, message));
    await expect(getGpsLocation({ ask: true })).rejects.toThrow(t(key));
    expect(t(key)).not.toBe(key);
  });
});

describe('al actualizar sola, sin que el usuario lo pida', () => {
  it('con el GPS apagado no abre ningún cartel', async () => {
    geo.checkPermissions.mockRejectedValue(OFF);
    await expect(getGpsLocation()).rejects.toThrow();
    expect(geo.getCurrentPosition).not.toHaveBeenCalled();
    expect(geo.requestPermissions).not.toHaveBeenCalled();
  });

  it('sin permiso tampoco lo pide', async () => {
    geo.checkPermissions.mockResolvedValue({ location: 'denied', coarseLocation: 'denied' });
    await expect(getGpsLocation()).rejects.toThrow();
    expect(geo.getCurrentPosition).not.toHaveBeenCalled();
    expect(geo.requestPermissions).not.toHaveBeenCalled();
  });

  it('con todo activado actualiza la ubicación', async () => {
    expect((await getGpsLocation()).cityId).toBe('buenos-aires');
  });
});
