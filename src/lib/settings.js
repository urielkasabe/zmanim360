import { reactive, watch } from 'vue';
import { Preferences } from '@capacitor/preferences';
import { cityById, cityToLocation, DEFAULT_CITY_ID } from './cities.js';

const KEY = 'z360.settings.v1';

// Idioma inicial según el teléfono: hebreo, español o (si no) inglés.
function detectLanguage() {
  const list = (typeof navigator !== 'undefined' && (navigator.languages || [navigator.language])) || [];
  for (const l of list) {
    const code = String(l || '').toLowerCase();
    if (code.startsWith('he') || code.startsWith('iw')) return 'he';
    if (code.startsWith('es')) return 'es';
    if (code.startsWith('en')) return 'en';
  }
  return 'en';
}

export const defaults = () => ({
  // Ubicación actual (la que determina los zmanim) y ubicación habitual (guardada).
  location: cityToLocation(cityById(DEFAULT_CITY_ID)),
  homeLocation: null,
  onboarded: false,
  useGps: false,

  // Cálculo
  method: 'gra', // 'gra' | 'mga' | 'ovadia'
  candleMins: 18,
  havdalah: 'deg', // 'deg' (8.5°) | 42 | 50 | 72
  direction: 'eretz', // fuera de Israel: 'eretz' (según el mapa) | 'greatCircle'

  // Interfaz
  hour12: false,
  theme: 'auto', // 'auto' | 'light' | 'dark'
  language: detectLanguage(), // 'es' | 'he' | 'en'

  // Notificaciones
  notify: {
    enabled: false,
    leadMins: 15,
    shajrit: false,
    minja: true,
    arvit: false,
    candles: true,
  },
});

export const settings = reactive(defaults());
export const ready = { value: false };

function merge(target, src) {
  for (const k of Object.keys(src)) {
    if (
      src[k] &&
      typeof src[k] === 'object' &&
      !Array.isArray(src[k]) &&
      target[k] &&
      typeof target[k] === 'object'
    ) {
      merge(target[k], src[k]);
    } else if (src[k] !== undefined) {
      target[k] = src[k];
    }
  }
}

export async function loadSettings() {
  try {
    const { value } = await Preferences.get({ key: KEY });
    if (value) merge(settings, JSON.parse(value));
  } catch (e) {
    console.warn('No se pudieron leer los ajustes', e);
  }
  ready.value = true;
  watch(
    settings,
    () => {
      Preferences.set({ key: KEY, value: JSON.stringify(settings) }).catch(() => {});
    },
    { deep: true }
  );
}
