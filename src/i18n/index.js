// Internacionalización mínima: español (base), hebreo e inglés.
// `t()` lee settings.language, que es reactivo: cualquier computed/plantilla que lo use
// se actualiza al cambiar el idioma.
import { settings } from '../lib/settings.js';
import es from './es.js';
import en from './en.js';
import he from './he.js';

const DICTS = { es, en, he };

export const LANGUAGES = [
  { id: 'es', label: 'Español' },
  { id: 'he', label: 'עברית' },
  { id: 'en', label: 'English' },
];

export function lang() {
  return DICTS[settings.language] ? settings.language : 'es';
}

export const isRTL = () => lang() === 'he';

/** Locale para Intl (fechas, horas, números). */
export function intlLocale() {
  return { es: 'es', en: 'en-US', he: 'he-IL' }[lang()];
}

function lookup(dict, key) {
  let v = dict;
  for (const part of key.split('.')) {
    if (v == null) return undefined;
    v = v[part];
  }
  return v;
}

function interpolate(str, params, escape) {
  if (!params) return str;
  return str.replace(/\{(\w+)\}/g, (m, k) => {
    if (!(k in params)) return m;
    const v = String(params[k]);
    return escape ? escapeHtml(v) : v;
  });
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

/** Valor crudo (por ejemplo, listas). */
export function tv(key) {
  const v = lookup(DICTS[lang()], key);
  return v !== undefined ? v : lookup(es, key);
}

/** Texto traducido con parámetros {nombre}. */
export function t(key, params) {
  const v = tv(key);
  if (typeof v !== 'string') return key;
  return interpolate(v, params, false);
}

/** Igual que t(), para textos con <b>…</b> propios del diccionario; los parámetros se escapan. */
export function tHtml(key, params) {
  const v = tv(key);
  if (typeof v !== 'string') return escapeHtml(key);
  return interpolate(v, params, true);
}
