// Utilidades de fecha/hora con zona horaria explícita y textos en el idioma actual.
import { intlLocale, lang, t } from '../i18n/index.js';

// Devuelve {y, m, d} de "hoy" (o de `date`) en la zona horaria indicada.
export function ymdInTz(date, tz) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const get = (type) => Number(parts.find((p) => p.type === type).value);
  return { y: get('year'), m: get('month'), d: get('day') };
}

// Fecha "civil" (medianoche local del dispositivo) que hebcal usa como día de cálculo.
export function civilDate({ y, m, d }) {
  return new Date(y, m - 1, d);
}

export function todayCivil(tz) {
  return civilDate(ymdInTz(new Date(), tz));
}

export function addDays(date, n) {
  const r = new Date(date);
  r.setDate(r.getDate() + n);
  return r;
}

export function sameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

const cap = (s) => (lang() === 'he' ? s : s.charAt(0).toUpperCase() + s.slice(1));

export function fmtTime(date, tz, hour12) {
  if (!date || isNaN(date)) return '—';
  const s = new Intl.DateTimeFormat(intlLocale(), {
    timeZone: tz,
    hour: '2-digit',
    minute: '2-digit',
    hour12: !!hour12,
  }).format(date);
  // En hebreo, aislar la hora de izquierda a derecha para que "05:39 AM" no se invierta.
  return lang() === 'he' ? `⁦${s}⁩` : s;
}

// Fechas civiles: se formatean en UTC con los campos y/m/d para no depender de zonas.
const asUTC = (civil) => new Date(Date.UTC(civil.getFullYear(), civil.getMonth(), civil.getDate(), 12));

/** "Lunes, 16 de noviembre de 2026" · "Monday, November 16, 2026" · "יום שני, 16 בנובמבר 2026" */
export function fmtGregLong(civil) {
  return cap(
    new Intl.DateTimeFormat(intlLocale(), {
      timeZone: 'UTC',
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(asUTC(civil))
  );
}

/** "Noviembre 2026" */
export function fmtMonthYear(civil) {
  const month = new Intl.DateTimeFormat(intlLocale(), { timeZone: 'UTC', month: 'long' }).format(asUTC(civil));
  return `${cap(month)} ${civil.getFullYear()}`;
}

/** "nov" / "Nov" / "נוב׳" */
export function fmtMonthShort(civil) {
  return new Intl.DateTimeFormat(intlLocale(), { timeZone: 'UTC', month: 'short' })
    .format(asUTC(civil))
    .replace('.', '');
}

/** Nombre del día de la semana ("Lunes"). */
export function fmtWeekday(civil) {
  return cap(new Intl.DateTimeFormat(intlLocale(), { timeZone: 'UTC', weekday: 'long' }).format(asUTC(civil)));
}

/** Encabezados de la grilla del calendario, de domingo a sábado. */
export function weekdayHeaders() {
  if (lang() === 'he') return ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];
  const fmt = new Intl.DateTimeFormat(intlLocale(), { timeZone: 'UTC', weekday: 'short' });
  // 4 de enero de 1970 fue domingo.
  return Array.from({ length: 7 }, (_, i) => cap(fmt.format(new Date(Date.UTC(1970, 0, 4 + i, 12)))).replace('.', ''));
}

/** Día corto de un instante en la zona del lugar ("vie" / "Fri" / "יום ו׳"). */
export function weekdayShortInTz(date, tz) {
  return new Intl.DateTimeFormat(intlLocale(), { timeZone: tz, weekday: 'short' }).format(date).replace('.', '');
}

// "2 h 18 min" / "45 min" / "menos de 1 min"
export function fmtDuration(ms) {
  const totalMin = Math.floor(ms / 60000);
  if (totalMin < 1) return t('duration.lessThanMin');
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h === 0) return t('duration.m', { m });
  if (m === 0) return t('duration.h', { h });
  return t('duration.hm', { h, m });
}
