<template>
  <section aria-labelledby="cal-title">
    <div class="z-calendar-head">
      <div class="z-calendar-title">
        <h1 id="cal-title">{{ fmtMonthYear(monthStart) }}</h1>
        <p>{{ hebMonthsLabel }}</p>
      </div>
      <div class="z-cal-actions">
        <button class="z-icon-button" type="button" :aria-label="t('calendar.prevMonth')" @click="shiftMonth(-1)">
          <ChevronLeft :size="18" aria-hidden="true" class="flip-rtl" />
        </button>
        <button class="z-icon-button" type="button" :aria-label="t('calendar.nextMonth')" @click="shiftMonth(1)">
          <ChevronRight :size="18" aria-hidden="true" class="flip-rtl" />
        </button>
      </div>
    </div>

    <div class="z-calendar-grid" role="grid" :aria-label="t('calendar.aria', { m: fmtMonthYear(monthStart) })">
      <div v-for="w in weekdayHeaders()" :key="w" class="z-weekday" role="columnheader">{{ w }}</div>
      <button
        v-for="cell in cells"
        :key="cell.key"
        type="button"
        role="gridcell"
        class="z-day"
        :class="{
          'is-muted': !cell.inMonth,
          'is-selected': sameDay(cell.date, selected),
          'is-today': sameDay(cell.date, today),
          'is-shabbat': cell.date.getDay() === 6,
        }"
        :aria-label="`${cell.date.getDate()} ${cell.events.length ? '· ' + cell.events.map((e) => e.title).join(', ') : ''}`"
        :aria-selected="sameDay(cell.date, selected)"
        @click="select(cell)"
      >
        <span class="z-day-greg num">{{ cell.date.getDate() }}</span>
        <span class="z-day-heb he">{{ cell.hebDay }}</span>
        <span v-if="cell.dots.length" class="z-day-dots" aria-hidden="true">
          <i v-for="d in cell.dots" :key="d" :class="`dot-${d}`"></i>
        </span>
      </button>
    </div>

    <div class="z-legend" aria-hidden="true">
      <span><i class="dot-chag"></i>{{ t('calendar.legendChag') }}</span>
      <span><i class="dot-fast"></i>{{ t('calendar.legendFast') }}</span>
      <span><i class="dot-roshjodesh"></i>{{ t('calendar.legendRoshJodesh') }}</span>
    </div>

    <!-- Día seleccionado -->
    <div class="z-day-detail z-card" aria-live="polite">
      <div class="z-day-detail-head">
        <div class="z-event-date">
          <strong class="num">{{ selected.getDate() }}</strong>
          <span>{{ fmtMonthShort(selected) }}</span>
        </div>
        <div class="z-day-detail-copy">
          <strong>{{ fmtGregLong(selected) }}</strong>
          <span>
            <span class="he">{{ hebDateHe(selectedHd) }}</span>
            <template v-if="hebDateLocal(selectedHd) !== hebDateHe(selectedHd)"> · {{ hebDateLocal(selectedHd) }}</template>
          </span>
        </div>
      </div>

      <ul v-if="selectedEvents.length" class="z-event-list">
        <li v-for="(e, i) in selectedEvents" :key="i" :class="`cat-${e.category}`">
          <span class="z-event-name">
            {{ e.title }}
            <small class="he" v-if="e.titleAlt">{{ e.titleAlt }}</small>
          </span>
          <span v-if="e.time" class="z-event-time num">{{ fmtTime(e.time, loc.tz, settings.hour12) }}</span>
        </li>
      </ul>
      <p v-else class="z-empty">{{ t('calendar.none') }}</p>

      <button class="z-pill-button z-see-zmanim" type="button" @click="openZmanim">
        <Clock :size="16" aria-hidden="true" /> {{ t('calendar.seeZmanim') }}
      </button>
    </div>

    <!-- Próximas festividades -->
    <div class="z-section-title">
      <h2>{{ t('calendar.upcoming') }}</h2>
      <span>{{ loc.il ? t('calendar.israel') : t('calendar.diaspora') }}</span>
    </div>
    <ul class="z-upcoming">
      <li v-for="(h, i) in upcoming" :key="i">
        <button type="button" @click="jumpTo(h.date)">
          <span class="z-up-date num">{{ h.date.getDate() }} {{ fmtMonthShort(h.date) }}</span>
          <span class="z-up-name">{{ h.title }}</span>
          <span class="z-up-in">{{ inDays(h.date) }}</span>
        </button>
      </li>
    </ul>
  </section>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { ChevronLeft, ChevronRight, Clock } from 'lucide-vue-next';
import { settings } from '../lib/settings.js';
import { ui, now } from '../lib/state.js';
import {
  eventsBetween,
  eventsOn,
  hdateOf,
  hebDateHe,
  hebDateLocal,
  hebDayHe,
  hebMonthYear,
  upcomingHolidays,
} from '../lib/calendar.js';
import {
  addDays,
  fmtGregLong,
  fmtMonthShort,
  fmtMonthYear,
  fmtTime,
  sameDay,
  todayCivil,
  weekdayHeaders,
} from '../lib/time.js';
import { t } from '../i18n/index.js';

const loc = computed(() => settings.location);
const today = computed(() => {
  void now.value;
  return todayCivil(loc.value.tz);
});

const monthStart = ref(new Date(today.value.getFullYear(), today.value.getMonth(), 1));
const selected = ref(today.value);

function shiftMonth(n) {
  const d = monthStart.value;
  monthStart.value = new Date(d.getFullYear(), d.getMonth() + n, 1);
  const td = today.value;
  selected.value =
    td.getFullYear() === monthStart.value.getFullYear() && td.getMonth() === monthStart.value.getMonth()
      ? td
      : monthStart.value;
}

function jumpTo(date) {
  monthStart.value = new Date(date.getFullYear(), date.getMonth(), 1);
  selected.value = date;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

const gridStart = computed(() => addDays(monthStart.value, -monthStart.value.getDay()));
const gridEnd = computed(() => {
  const last = new Date(monthStart.value.getFullYear(), monthStart.value.getMonth() + 1, 0);
  return addDays(last, 6 - last.getDay());
});

const byDay = computed(() => eventsBetween(gridStart.value, gridEnd.value, loc.value, settings));

const DOT_ORDER = ['chag', 'fast', 'roshjodesh'];
function dotsFor(events) {
  const set = new Set();
  for (const e of events) {
    if (e.category === 'chag' || e.category === 'holiday' || e.category === 'modern') set.add('chag');
    else if (e.category === 'fast') set.add('fast');
    else if (e.category === 'roshjodesh') set.add('roshjodesh');
  }
  return DOT_ORDER.filter((d) => set.has(d));
}

const cells = computed(() => {
  const out = [];
  for (let d = new Date(gridStart.value); d <= gridEnd.value; d = addDays(d, 1)) {
    const events = eventsOn(byDay.value, d).filter((e) => e.category !== 'time' && e.category !== 'omer');
    out.push({
      key: d.toDateString(),
      date: new Date(d),
      inMonth: d.getMonth() === monthStart.value.getMonth(),
      hebDay: hebDayHe(hdateOf(d)),
      events,
      dots: dotsFor(events),
    });
  }
  return out;
});

const hebMonthsLabel = computed(() => {
  const a = hebMonthYear(hdateOf(monthStart.value));
  const b = hebMonthYear(hdateOf(new Date(monthStart.value.getFullYear(), monthStart.value.getMonth() + 1, 0)));
  return a === b ? a : `${a} · ${b}`;
});

function select(cell) {
  if (!cell.inMonth) {
    jumpTo(cell.date);
    return;
  }
  selected.value = cell.date;
}

const selectedHd = computed(() => hdateOf(selected.value));
const selectedEvents = computed(() => {
  const list = eventsOn(byDay.value, selected.value);
  return list.length ? list : eventsOn(eventsBetween(selected.value, selected.value, loc.value, settings), selected.value);
});

const upcoming = computed(() => upcomingHolidays(today.value, loc.value, settings, 6));

function inDays(date) {
  const n = Math.round((date - today.value) / 86400000);
  if (n === 0) return t('calendar.today');
  if (n === 1) return t('calendar.tomorrow');
  return t('calendar.inDays', { n });
}

function openZmanim() {
  ui.dayOffset = Math.round((selected.value - today.value) / 86400000);
  ui.tab = 'today';
}

// Si cambia la ubicación (zona horaria), mantener el mes visible coherente.
watch(
  () => loc.value.tz,
  () => {
    selected.value = today.value;
    monthStart.value = new Date(today.value.getFullYear(), today.value.getMonth(), 1);
  }
);
</script>

<style scoped>
.z-calendar-head {
  align-items: center;
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.z-calendar-title h1 {
  font-family: var(--font-serif);
  font-size: 1.65rem;
  font-weight: 400;
}

.z-calendar-title p {
  color: var(--z-muted);
  font-size: 0.8rem;
  margin-top: 3px;
}

.z-cal-actions {
  display: flex;
  gap: 8px;
}

.z-calendar-grid {
  display: grid;
  gap: 4px;
  grid-template-columns: repeat(7, minmax(0, 1fr));
}

.z-weekday {
  color: var(--z-muted);
  font-size: 0.65rem;
  padding: 5px 1px;
  text-align: center;
  text-transform: uppercase;
}

.z-day {
  aspect-ratio: 1 / 1.15;
  background: var(--z-surface);
  border: 1px solid var(--z-line);
  border-radius: 10px;
  color: var(--z-ink);
  min-height: 46px;
  min-width: 0;
  padding: 5px 6px;
  position: relative;
  text-align: start;
}

.z-day.is-shabbat {
  background: var(--z-surface-soft);
}

.z-day.is-muted {
  opacity: 0.4;
}

.z-day.is-today {
  border-color: var(--z-gold);
  box-shadow: inset 0 0 0 1px var(--z-gold);
}

.z-day.is-selected {
  background: var(--z-navy-solid);
  border-color: var(--z-navy-solid);
  color: var(--z-on-navy);
}

.z-day-greg {
  font-size: 0.85rem;
  display: block;
}

.z-day-heb {
  bottom: 5px;
  color: var(--z-muted);
  font-size: 0.68rem;
  inset-inline-start: 6px;
  position: absolute;
}

.z-day.is-selected .z-day-heb {
  color: rgba(255, 250, 240, 0.7);
}

.z-day-dots {
  display: flex;
  gap: 3px;
  position: absolute;
  inset-inline-end: 6px;
  top: 7px;
}

.z-day-dots i,
.z-legend i {
  border-radius: 50%;
  display: inline-block;
  height: 6px;
  width: 6px;
}

.dot-chag {
  background: var(--z-gold);
}

.dot-fast {
  background: var(--z-danger);
}

.dot-roshjodesh {
  background: var(--z-navy);
}

.z-day.is-selected .dot-roshjodesh {
  background: #9fd2e4;
}

.z-legend {
  color: var(--z-muted);
  display: flex;
  flex-wrap: wrap;
  font-size: 0.72rem;
  gap: 14px;
  margin: 10px 2px 0;
}

.z-legend span {
  align-items: center;
  display: inline-flex;
  gap: 6px;
}

.z-day-detail {
  margin-top: 14px;
  padding: 14px;
}

.z-day-detail-head {
  align-items: center;
  display: flex;
  gap: 12px;
}

.z-event-date {
  align-items: center;
  background: var(--z-gold-soft);
  border-radius: 12px;
  display: flex;
  flex: 0 0 48px;
  flex-direction: column;
  height: 48px;
  justify-content: center;
  line-height: 1.1;
}

.z-event-date strong {
  font-size: 1.1rem;
  font-weight: 600;
}

.z-event-date span {
  color: var(--z-gold-text);
  font-size: 0.65rem;
  text-transform: uppercase;
}

.z-day-detail-copy strong {
  display: block;
  font-size: 0.92rem;
  font-weight: 600;
}

.z-day-detail-copy > span {
  color: var(--z-muted);
  display: block;
  font-size: 0.8rem;
  margin-top: 2px;
}

.z-event-list {
  list-style: none;
  margin: 12px 0 0;
  padding: 0;
}

.z-event-list li {
  align-items: center;
  border-top: 1px solid var(--z-line);
  display: flex;
  gap: 12px;
  justify-content: space-between;
  min-height: 46px;
  padding: 6px 0;
}

.z-event-name {
  font-size: 0.9rem;
}

.z-event-name small {
  color: var(--z-muted);
  display: block;
  font-size: 0.75rem;
  text-align: start;
}

.cat-chag .z-event-name,
.cat-holiday .z-event-name {
  font-weight: 600;
}

.cat-fast .z-event-name {
  color: var(--z-danger);
  font-weight: 600;
}

.z-event-time {
  font-size: 1rem;
}

.z-empty {
  color: var(--z-muted);
  font-size: 0.85rem;
  margin-top: 12px;
}

.z-see-zmanim {
  margin-top: 12px;
  width: 100%;
}

.z-upcoming {
  list-style: none;
  margin: 0;
  padding: 0;
}

.z-upcoming button {
  align-items: center;
  background: transparent;
  border: 0;
  border-bottom: 1px solid var(--z-line);
  display: grid;
  gap: 12px;
  grid-template-columns: 64px 1fr auto;
  min-height: 50px;
  padding: 6px 0;
  text-align: start;
  width: 100%;
}

.z-up-date {
  color: var(--z-gold-text);
  font-size: 0.8rem;
  font-weight: 600;
}

.z-up-name {
  font-size: 0.9rem;
}

.z-up-in {
  color: var(--z-muted);
  font-size: 0.75rem;
}

@media (min-width: 760px) {
  .z-calendar-grid {
    gap: 6px;
  }
  .z-day {
    aspect-ratio: 1 / 0.84;
    border-radius: 12px;
    padding: 9px;
  }
  .z-day-greg {
    font-size: 0.9rem;
  }
  .z-day-heb {
    bottom: 8px;
    inset-inline-start: 9px;
    font-size: 0.75rem;
  }
}
</style>
