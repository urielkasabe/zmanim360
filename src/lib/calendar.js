import { HDate, HebrewCalendar, Locale, Zmanim, flags, gematriya, getHolidaysOnDate } from '@hebcal/core';
import { makeHebcalLocation } from './zmanim.js';
import { addDays } from './time.js';
import { lang, t } from '../i18n/index.js';

const HE = 'he-x-NoNikud';

// Meses hebreos en transliteración sefaradí/española.
const HE_MONTHS_ES = {
  Nisan: 'Nisán',
  Iyyar: 'Iyar',
  Sivan: 'Siván',
  Tamuz: 'Tamuz',
  Av: 'Av',
  Elul: 'Elul',
  Tishrei: 'Tishrei',
  Cheshvan: 'Jeshván',
  Kislev: 'Kislev',
  Tevet: 'Tevet',
  "Sh'vat": 'Shevat',
  Adar: 'Adar',
  'Adar I': 'Adar I',
  'Adar II': 'Adar II',
};

/** Nombre del mes hebreo en el idioma actual. */
export function hebMonthName(hd) {
  const name = hd.getMonthName();
  if (lang() === 'he') return Locale.gettext(name, HE);
  if (lang() === 'en') return name;
  return HE_MONTHS_ES[name] || name;
}

/** Fecha hebrea en el idioma actual: "6 de Kislev de 5787" · "6 Kislev 5787" · "ו׳ כסלו תשפ״ז". */
export function hebDateLocal(hd) {
  if (lang() === 'he') return hd.renderGematriya(true);
  if (lang() === 'en') return `${hd.getDate()} ${hebMonthName(hd)} ${hd.getFullYear()}`;
  return `${hd.getDate()} de ${hebMonthName(hd)} de ${hd.getFullYear()}`;
}

/** Fecha hebrea en letras hebreas: "ו׳ כסלו תשפ״ז". */
export function hebDateHe(hd) {
  return hd.renderGematriya(true);
}

/** "Kislev 5787" · "כסלו תשפ״ז" */
export function hebMonthYear(hd) {
  return lang() === 'he' ? `${hebMonthName(hd)} ${gematriya(hd.getFullYear())}` : `${hebMonthName(hd)} ${hd.getFullYear()}`;
}

/** "ו׳" */
export function hebDayHe(hd) {
  return gematriya(hd.getDate());
}

// Traducciones de eventos al español (basename de hebcal → español).
const EVENTS_ES = {
  'Rosh Hashana': 'Rosh Hashaná',
  'Rosh Hashana LaBehemot': 'Rosh Hashaná de los animales',
  'Erev Rosh Hashana': 'Érev Rosh Hashaná',
  'Tzom Gedaliah': 'Tzom Guedaliá',
  'Shabbat Shuva': 'Shabat Shuvá',
  'Erev Yom Kippur': 'Érev Iom Kipur',
  'Yom Kippur': 'Iom Kipur',
  'Erev Sukkot': 'Érev Sucot',
  Sukkot: 'Sucot',
  'Sukkot II': 'Sucot II',
  'Sukkot VII (Hoshana Raba)': 'Hoshaná Rabá',
  'Shmini Atzeret': 'Sheminí Atzéret',
  'Simchat Torah': 'Simjat Torá',
  'Leil Selichot': 'Leil Slijot',
  Chanukah: 'Janucá',
  'Chag HaBanot': 'Jag Habanot',
  "Asara B'Tevet": 'Asará BeTevet',
  'Tu BiShvat': 'Tu Bishvat',
  'Shabbat Shirah': 'Shabat Shirá',
  'Shabbat Shekalim': 'Shabat Shekalim',
  'Shabbat Zachor': 'Shabat Zajor',
  'Shabbat Parah': 'Shabat Pará',
  'Shabbat HaChodesh': 'Shabat Hajodesh',
  'Shabbat HaGadol': 'Shabat Hagadol',
  'Shabbat Chazon': 'Shabat Jazón',
  'Shabbat Nachamu': 'Shabat Najamú',
  "Ta'anit Esther": 'Taanit Ester',
  "Ta'anit Bechorot": 'Taanit Bejorot',
  Purim: 'Purim',
  'Shushan Purim': 'Shushán Purim',
  'Purim Katan': 'Purim Katán',
  'Shushan Purim Katan': 'Shushán Purim Katán',
  'Erev Purim': 'Érev Purim',
  'Erev Pesach': 'Érev Pésaj',
  Pesach: 'Pésaj',
  'Pesach Sheni': 'Pésaj Shení',
  'Finish eating chametz': 'Último momento para comer jametz',
  'Biur Chametz': 'Biur jametz',
  'Lag BaOmer': 'Lag Baómer',
  'Erev Shavuot': 'Érev Shavuot',
  Shavuot: 'Shavuot',
  'Tzom Tammuz': 'Tzom 17 de Tamuz',
  "Erev Tish'a B'Av": 'Érev Tishá BeAv',
  "Tish'a B'Av": 'Tishá BeAv',
  "Tu B'Av": 'Tu BeAv',
  'Yom HaShoah': 'Iom Hashoá',
  'Yom HaZikaron': 'Iom Hazikarón',
  "Yom HaAtzma'ut": 'Iom Haatzmaut',
  'Yom Yerushalayim': 'Iom Ierushalaim',
  'Yom HaAliyah': 'Iom Haaliá',
  Sigd: 'Sigd',
  'Hebrew Language Day': 'Día del idioma hebreo',
  'Family Day': 'Día de la familia',
  'Herzl Day': 'Día de Herzl',
  'Jabotinsky Day': 'Día de Jabotinsky',
  'Yom HaAliyah School Observance': 'Iom Haaliá (escuelas)',
  'Yitzhak Rabin Memorial Day': 'Día de recordación de Itzjak Rabin',
  'Ben-Gurion Day': 'Día de Ben Gurión',
  'Swords of Iron War Memorial Day': 'Día de recordación de la guerra Espadas de Hierro',
  'Candle lighting': 'Encendido de velas',
  Havdalah: 'Havdalá',
  'Fast begins': 'Comienza el ayuno',
  'Fast ends': 'Termina el ayuno',
  'Rosh Chodesh': 'Rosh Jodesh',
};

function titleEs(ev) {
  const desc = ev.getDesc();
  const base = ev.basename();
  const mask = ev.getFlags();

  if (mask & flags.PARSHA_HASHAVUA) return `Parashat ${base}`;
  if (mask & flags.ROSH_CHODESH) {
    const month = desc.replace(/^Rosh Chodesh /, '');
    return `Rosh Jodesh ${HE_MONTHS_ES[month] || month}`;
  }
  if (desc.startsWith('Chanukah')) {
    const m = desc.match(/(\d+) Candles?/);
    if (m) return `Janucá · ${m[1]} ${m[1] === '1' ? 'vela' : 'velas'}`;
    if (desc.includes('8th Day')) return 'Janucá · 8.º día';
    return 'Janucá';
  }
  // Variantes con sufijo (Pesach I, Sukkot III (CH''M), Rosh Hashana 5787, etc.)
  if (EVENTS_ES[desc]) return EVENTS_ES[desc];
  if (EVENTS_ES[base]) {
    const suffix = desc.slice(base.length).replace("(CH''M)", '(Jol Hamoed)').trim();
    if (base === 'Rosh Hashana' && /^\d+$/.test(suffix)) return `Rosh Hashaná ${suffix}`;
    return suffix ? `${EVENTS_ES[base]} ${suffix}` : EVENTS_ES[base];
  }
  return desc;
}

const isTimed = (ev) => !!ev.eventTime;

/** Título del evento en el idioma pedido (sin la hora, que se muestra aparte). */
function eventTitle(ev, l) {
  if (ev.getFlags() & flags.OMER_COUNT) {
    return l === 'he' ? ev.render(HE) : t('calendar.omer', { n: ev.omer });
  }
  if (l === 'es') return titleEs(ev);
  const loc = l === 'he' ? HE : 'en';
  return isTimed(ev) && ev.renderBrief ? ev.renderBrief(loc) : ev.render(loc);
}

function categoryOf(ev) {
  const mask = ev.getFlags();
  const desc = ev.getDesc();
  if (desc === 'Candle lighting' || desc === 'Havdalah' || desc.startsWith('Fast ')) return 'time';
  if (mask & flags.PARSHA_HASHAVUA) return 'parsha';
  if (mask & flags.ROSH_CHODESH) return 'roshjodesh';
  if (mask & (flags.MAJOR_FAST | flags.MINOR_FAST)) return 'fast';
  if (mask & flags.OMER_COUNT) return 'omer';
  if (mask & (flags.CHAG | flags.LIGHT_CANDLES_TZEIS)) return 'chag';
  if (mask & flags.MODERN_HOLIDAY) return 'modern';
  return 'holiday';
}

export function candleMinsFor(loc, settingMins) {
  if (loc.il && settingMins === 18) {
    if (loc.cityId === 'jerusalem') return 40;
    if (loc.cityId === 'haifa') return 30;
  }
  return settingMins;
}

function calOptions(loc, settings, start, end) {
  const opts = {
    start,
    end,
    location: makeHebcalLocation(loc),
    il: !!loc.il,
    candlelighting: true,
    candleLightingMins: candleMinsFor(loc, settings.candleMins),
    sedrot: true,
    omer: true,
  };
  if (settings.havdalah === 'deg') opts.havdalahDeg = 8.5;
  else opts.havdalahMins = Number(settings.havdalah);
  return opts;
}

const dateKey = (d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

function toItem(ev) {
  const l = lang();
  const category = categoryOf(ev);
  return {
    title: eventTitle(ev, l),
    // Nombre en hebreo como segunda línea cuando la app no está en hebreo.
    titleAlt: l !== 'he' && category !== 'time' && category !== 'omer' ? eventTitle(ev, 'he') : '',
    category,
    group: ev.basename(),
    time: ev.eventTime || null,
    desc: ev.getDesc(),
  };
}

/**
 * Eventos entre dos fechas civiles, agrupados por día ("y-m-d").
 * Cada evento: { title, titleAlt, category, group, time? (Date) }
 */
export function eventsBetween(start, end, loc, settings) {
  const evs = HebrewCalendar.calendar(calOptions(loc, settings, start, end));
  const byDay = new Map();
  for (const ev of evs) {
    const key = dateKey(ev.getDate().greg());
    if (!byDay.has(key)) byDay.set(key, []);
    byDay.get(key).push(toItem(ev));
  }
  return byDay;
}

export function eventsOn(byDay, civil) {
  return byDay.get(dateKey(civil)) || [];
}

/** Próximo Shabat (o el actual si hoy es viernes/sábado): velas, havdalá y parashá. */
export function upcomingShabbat(fromCivil, loc, settings) {
  const end = new Date(fromCivil);
  end.setDate(end.getDate() + 8);
  const evs = HebrewCalendar.calendar(calOptions(loc, settings, fromCivil, end));
  let candles = null;
  let havdalah = null;
  let parsha = null;
  for (const ev of evs) {
    const greg = ev.getDate().greg();
    const desc = ev.getDesc();
    if (!candles && desc === 'Candle lighting' && greg.getDay() === 5) candles = ev.eventTime;
    if (candles && !havdalah && desc === 'Havdalah' && greg.getDay() === 6) havdalah = ev.eventTime;
    if (!parsha && ev.getFlags() & flags.PARSHA_HASHAVUA) parsha = eventTitle(ev, lang());
    if (candles && havdalah && parsha) break;
  }
  // Si hoy es sábado, las velas fueron ayer: buscamos desde el viernes.
  if (!candles && fromCivil.getDay() === 6) {
    const fri = new Date(fromCivil);
    fri.setDate(fri.getDate() - 1);
    return upcomingShabbat(fri, loc, settings);
  }
  return { candles, havdalah, parsha };
}

const isDate = (d) => d instanceof Date && !isNaN(d);

/**
 * Períodos de Shabat y Iom Tov que tocan las fechas pedidas: [{ start, end, title }].
 * Van del encendido de velas a la Havdalá; los días sagrados seguidos forman uno solo.
 * Se arman a partir de los DÍAS (no de los horarios), así también funcionan en el norte,
 * donde en verano no llega a oscurecer 8,5° y el calendario no da hora de Havdalá.
 */
export function restWindows(from, to, loc, settings) {
  const byDay = eventsBetween(addDays(from, -4), addDays(to, 4), loc, settings);
  const gloc = makeHebcalLocation(loc);
  const timeOf = (civil, desc) => eventsOn(byDay, civil).find((e) => e.desc === desc)?.time;
  const holidayOf = (civil) => (getHolidaysOnDate(new HDate(civil), !!loc.il) || []).find((e) => e.getFlags() & flags.CHAG);
  const isHoly = (civil) => civil.getDay() === 6 || !!holidayOf(civil);
  const shifted = (d, mins) => (isDate(d) ? new Date(d.getTime() + mins * 60000) : null);

  const out = [];
  for (let d = addDays(from, -4); d <= to; d = addDays(d, 1)) {
    if (!isHoly(d)) continue;
    const eve = addDays(d, -1);
    const first = d;
    while (isHoly(addDays(d, 1))) d = addDays(d, 1);

    const eveZm = new Zmanim(gloc, eve, false);
    const lastZm = new Zmanim(gloc, d, false);
    const start =
      timeOf(eve, 'Candle lighting') ||
      shifted(eveZm.sunset(), -candleMinsFor(loc, settings.candleMins)) ||
      eveZm.chatzot();
    const end = timeOf(d, 'Havdalah') || shifted(lastZm.sunset(), 72) || shifted(lastZm.chatzot(), 12 * 60);

    const holiday = holidayOf(first);
    const parsha = eventsOn(byDay, first).find((e) => e.category === 'parsha');
    const title = holiday ? groupTitle(toItem(holiday)) : parsha ? parsha.title : '';
    if (end >= from) out.push({ start, end, title });
  }
  return out;
}

/** Nombre de un grupo de días (Janucá, Pésaj…) sin "día 3", "1 vela", etc. */
function groupTitle(item) {
  const l = lang();
  if (l === 'es') {
    if (EVENTS_ES[item.group]) return EVENTS_ES[item.group];
    return item.title
      .replace(/ · .*$/, '')
      .replace(/ (I|II|III|IV|V|VI|VII|VIII)( \(Jol Hamoed\))?$/, '')
      .replace(/ \d{4}$/, '');
  }
  if (l === 'he') return Locale.gettext(item.group, HE) || item.title;
  return item.group;
}

/** Lista de próximas festividades/ayunos (sin parashiot ni horarios). */
export function upcomingHolidays(fromCivil, loc, settings, count = 6) {
  const end = new Date(fromCivil);
  end.setDate(end.getDate() + 120);
  const byDay = eventsBetween(fromCivil, end, loc, settings);
  const out = [];
  const seen = new Set();
  for (const [key, items] of byDay) {
    for (const it of items) {
      if (!['chag', 'fast', 'holiday', 'roshjodesh'].includes(it.category)) continue;
      if (seen.has(it.group)) continue;
      seen.add(it.group);
      const [y, m, d] = key.split('-').map(Number);
      out.push({ ...it, title: groupTitle(it), date: new Date(y, m - 1, d) });
      if (out.length >= count) return out;
    }
  }
  return out;
}

export function hdateOf(civil) {
  return new HDate(civil);
}
