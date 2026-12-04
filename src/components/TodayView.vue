<template>
  <section aria-labelledby="today-title">
    <h1 id="today-title" class="sr-only">{{ t('today.title') }}</h1>

    <!-- Hero: próxima tefilá + fecha -->
    <div class="z-hero">
      <div class="z-hero-main">
        <template v-if="isToday && next">
          <div class="z-eyebrow z-hero-eyebrow">
            {{ next.status === 'current' ? t('today.current') : next.dayOffset ? t('today.nextPrayerTomorrow') : t('today.nextPrayer') }}
          </div>
          <div class="z-next-row">
            <span class="z-next-name">{{ next.name }}</span>
            <span class="z-next-time num">{{ fmt(next.status === 'current' ? next.end : next.start) }}</span>
          </div>
          <div class="z-countdown">
            <template v-if="next.status === 'current'">
              {{ t(next.key === 'arvit' ? 'today.untilChatzot' : 'today.untilLimit', { d: fmtDuration(next.end - now) }) }}
            </template>
            <template v-else>{{ t('today.startsIn', { d: fmtDuration(next.start - now) }) }}</template>
          </div>
        </template>
        <template v-else>
          <div class="z-eyebrow z-hero-eyebrow">{{ t('today.zmanimFor') }}</div>
          <div class="z-next-row">
            <span class="z-next-name">{{ fmtWeekday(civil) }}</span>
          </div>
          <div class="z-countdown">{{ relativeDay }}</div>
        </template>
      </div>

      <div class="z-date-block">
        <div class="z-hebrew-date he">{{ hebHe }}</div>
        <div v-if="hebLocal !== hebHe" class="z-hebrew-local">{{ hebLocal }}</div>
        <div class="z-greg-date">{{ gregLong }}</div>
        <div v-if="afterNightfall" class="z-night-note">
          <Moon :size="12" aria-hidden="true" /> {{ t('today.sinceNightfall') }}
        </div>
      </div>

      <ul v-if="dayEvents.length" class="z-chips" :aria-label="t('today.dayEvents')">
        <li v-for="(e, i) in dayEvents" :key="i" :class="['z-chip', `cat-${e.category}`]">{{ e.title }}</li>
      </ul>
    </div>

    <!-- Navegación de días -->
    <div class="z-date-nav" :aria-label="t('today.changeDay')">
      <button class="z-icon-button" type="button" :aria-label="t('today.prevDay')" @click="ui.dayOffset--">
        <ChevronLeft :size="18" aria-hidden="true" class="flip-rtl" />
      </button>
      <button class="z-pill-button" type="button" :aria-pressed="isToday" @click="ui.dayOffset = 0">
        {{ isToday ? t('today.today') : t('today.backToday') }}
      </button>
      <button class="z-icon-button" type="button" :aria-label="t('today.nextDay')" @click="ui.dayOffset++">
        <ChevronRight :size="18" aria-hidden="true" class="flip-rtl" />
      </button>
    </div>

    <div v-if="day.polar" class="z-warning" role="alert">
      <AlertTriangle :size="18" aria-hidden="true" />
      <span>{{ t('today.polar') }}</span>
    </div>

    <!-- Tarjetas de tefilot -->
    <div class="z-times" aria-live="polite">
      <article
        v-for="p in day.prayers"
        :key="p.key"
        class="z-time-card"
        :class="{ 'is-next': isNextCard(p), 'is-past': isToday && p.end && now > p.end }"
      >
        <div class="z-time-meta">
          <component :is="icons[p.icon]" :size="15" aria-hidden="true" />
          {{ isNextCard(p) ? (next.status === 'current' ? t('today.badgeCurrent') : t('today.badgeNext')) : p.periodLabel.toLocaleUpperCase() }}
        </div>
        <div class="z-time-main">
          <span class="z-time-name">{{ p.name }}</span>
          <span class="z-time-value num">{{ fmt(p.start) }}</span>
        </div>
        <div class="z-time-until num">{{ t('today.until', { t: fmt(p.end) }) }}</div>
      </article>
    </div>

    <!-- Shabat -->
    <button class="z-shabbat" type="button" @click="ui.tab = 'calendar'" v-if="shabbat.candles">
      <div class="z-shabbat-icon"><Flame :size="20" aria-hidden="true" /></div>
      <div class="z-shabbat-copy">
        <strong>{{ shabbat.parsha || t('today.shabbat') }}</strong>
        <span class="num">
          {{ t('today.candles', { day: weekdayShortInTz(shabbat.candles, loc.tz), t: fmt(shabbat.candles) }) }}
          <template v-if="shabbat.havdalah"> · {{ t('today.havdalah', { day: weekdayShortInTz(shabbat.havdalah, loc.tz), t: fmt(shabbat.havdalah) }) }}</template>
        </span>
      </div>
      <ChevronRight :size="18" aria-hidden="true" class="z-shabbat-chev flip-rtl" />
    </button>

    <!-- Lista completa de zmanim -->
    <div class="z-section-title">
      <h2>{{ t('today.zmanimTitle') }}</h2>
      <span>{{ t('today.method', { m: methodInfo(settings.method).short }) }}</span>
    </div>
    <div class="z-zmanim">
      <div
        v-for="z in day.list"
        :key="z.key"
        class="z-zman-row"
        :class="{ 'is-past': isToday && z.time < now }"
      >
        <span class="z-zman-label">
          {{ z.label }}
          <small v-if="z.hint">{{ z.hint }}</small>
        </span>
        <span class="z-zman-value num">{{ fmt(z.time) }}</span>
      </div>
    </div>

    <p class="z-footnote">
      {{ t('today.footnote', { place: locationLabel(loc), tz: loc.tz.replace(/_/g, ' ') }) }}
    </p>
  </section>
</template>

<script setup>
import { computed } from 'vue';
import { AlertTriangle, ChevronLeft, ChevronRight, Flame, Moon, Sun, Sunrise } from 'lucide-vue-next';
import { settings } from '../lib/settings.js';
import { ui, now } from '../lib/state.js';
import { computeZmanim, nextPrayer, methodInfo } from '../lib/zmanim.js';
import { eventsBetween, eventsOn, hdateOf, hebDateHe, hebDateLocal, upcomingShabbat } from '../lib/calendar.js';
import { addDays, fmtDuration, fmtGregLong, fmtTime, fmtWeekday, todayCivil, weekdayShortInTz } from '../lib/time.js';
import { locationLabel } from '../lib/location.js';
import { t } from '../i18n/index.js';

const icons = { sunrise: Sunrise, sun: Sun, moon: Moon };

const loc = computed(() => settings.location);
const fmt = (d) => fmtTime(d, loc.value.tz, settings.hour12);

// Fecha de hoy en la zona horaria del lugar (depende de `now` para cambiar a medianoche).
const realToday = computed(() => {
  void now.value;
  return todayCivil(loc.value.tz);
});

const next = computed(() => nextPrayer(realToday.value, loc.value, settings.method, now.value));

// Después de medianoche y antes de jatzot halaila seguimos en la noche de ayer (Arvit en curso):
// "Hoy" muestra esa noche, y pasa al día nuevo recién después de jatzot.
const nightShift = computed(() =>
  next.value && next.value.status === 'current' && next.value.dayOffset === -1 ? -1 : 0
);

// Día mostrado: "hoy" (o la noche en curso) más los días que se avanzó con las flechas.
const civil = computed(() => addDays(realToday.value, nightShift.value + ui.dayOffset));
const isToday = computed(() => ui.dayOffset === 0);

const day = computed(() => computeZmanim(civil.value, loc.value, settings.method));

const isNextCard = (p) =>
  isToday.value && next.value && next.value.key === p.key && next.value.dayOffset === nightShift.value;

// La fecha hebrea cambia al anochecer (tzet) según el método configurado.
const afterNightfall = computed(() => isToday.value && day.value.byKey.tzeit && now.value >= day.value.byKey.tzeit);
const hd = computed(() => {
  const h = hdateOf(civil.value);
  return afterNightfall.value ? h.next() : h;
});
const hebHe = computed(() => hebDateHe(hd.value));
const hebLocal = computed(() => hebDateLocal(hd.value));
const gregLong = computed(() => fmtGregLong(civil.value));

const relativeDay = computed(() => {
  const n = ui.dayOffset;
  if (n === 1) return t('today.tomorrow');
  if (n === -1) return t('today.yesterday');
  return n > 0 ? t('today.inDays', { n }) : t('today.daysAgo', { n: -n });
});

const dayEvents = computed(() => {
  const byDay = eventsBetween(civil.value, civil.value, loc.value, settings);
  return eventsOn(byDay, civil.value).filter((e) => e.category !== 'time' && e.category !== 'parsha');
});

const shabbat = computed(() => upcomingShabbat(civil.value, loc.value, settings));
</script>

<style scoped>
.z-hero {
  background: radial-gradient(circle at 86% 12%, rgba(255, 255, 255, 0.11), transparent 25%), var(--z-hero);
  border-radius: 20px;
  color: var(--z-on-navy);
  display: grid;
  gap: 18px;
  grid-template-columns: 1fr;
  overflow: hidden;
  padding: 20px;
  position: relative;
}

.z-hero::after {
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 50%;
  content: '';
  height: 210px;
  position: absolute;
  inset-inline-end: -70px;
  top: -90px;
  width: 210px;
  pointer-events: none;
}

.z-hero-eyebrow {
  color: rgba(255, 250, 240, 0.7);
}

.z-next-row {
  align-items: baseline;
  display: flex;
  flex-wrap: wrap;
  gap: 6px 14px;
  margin-top: 10px;
}

.z-next-name {
  font-family: var(--font-serif);
  font-size: clamp(2rem, 9vw, 3rem);
  letter-spacing: -0.04em;
  line-height: 1;
}

.z-next-time {
  color: #e7c880;
  font-size: 1.25rem;
}

.z-countdown {
  color: rgba(255, 250, 240, 0.78);
  font-size: 0.85rem;
  margin-top: 10px;
}

.z-date-block {
  display: flex;
  flex-direction: column;
  gap: 3px;
  position: relative;
  z-index: 1;
}

.z-hebrew-date {
  font-size: 1.3rem;
  text-align: start;
}

.z-hebrew-local {
  color: #e7c880;
  font-size: 0.85rem;
}

.z-greg-date {
  color: rgba(255, 250, 240, 0.72);
  font-size: 0.8rem;
}

.z-night-note {
  align-items: center;
  color: rgba(255, 250, 240, 0.72);
  display: inline-flex;
  font-size: 0.72rem;
  gap: 5px;
  margin-top: 2px;
}

.z-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  list-style: none;
  margin: 0;
  padding: 0;
  grid-column: 1 / -1;
}

.z-chip {
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 999px;
  font-size: 0.75rem;
  padding: 4px 10px;
}

.z-chip.cat-chag,
.z-chip.cat-holiday {
  background: rgba(231, 200, 128, 0.22);
  border-color: rgba(231, 200, 128, 0.4);
}

.z-chip.cat-fast {
  background: rgba(240, 138, 115, 0.2);
  border-color: rgba(240, 138, 115, 0.4);
}

.z-date-nav {
  align-items: center;
  display: flex;
  gap: 8px;
  justify-content: center;
  margin: 16px 0 14px;
}

.z-warning {
  align-items: flex-start;
  background: var(--z-gold-soft);
  border: 1px solid var(--z-gold-line);
  border-radius: 14px;
  display: flex;
  gap: 10px;
  font-size: 0.85rem;
  margin-bottom: 12px;
  padding: 12px 14px;
}

.z-warning svg {
  color: var(--z-gold-text);
  flex: none;
  margin-top: 2px;
}

.z-times {
  display: grid;
  gap: 10px;
  grid-template-columns: 1fr;
}

.z-time-card {
  background: var(--z-surface);
  border: 1px solid var(--z-line);
  border-radius: 16px;
  min-width: 0;
  padding: 13px 15px;
}

.z-time-card.is-next {
  background: var(--z-gold-soft);
  border-color: var(--z-gold-line);
}

.z-time-card.is-past {
  opacity: 0.6;
}

.z-time-meta {
  align-items: center;
  color: var(--z-muted);
  display: flex;
  font-size: 0.7rem;
  letter-spacing: 0.04em;
  gap: 6px;
}

.z-time-card.is-next .z-time-meta {
  color: var(--z-gold-text);
  font-weight: 600;
}

.z-time-main {
  align-items: baseline;
  display: flex;
  justify-content: space-between;
  margin-top: 8px;
}

.z-time-name {
  font-size: 0.95rem;
  font-weight: 500;
}

.z-time-value {
  font-size: 1.35rem;
}

.z-time-until {
  color: var(--z-muted);
  font-size: 0.75rem;
  text-align: end;
}

.z-shabbat {
  align-items: center;
  background: var(--z-surface);
  border: 1px solid var(--z-line);
  border-radius: 16px;
  display: flex;
  gap: 12px;
  margin-top: 12px;
  padding: 12px 14px;
  text-align: start;
  width: 100%;
}

.z-shabbat-icon {
  align-items: center;
  background: var(--z-gold-soft);
  border-radius: 12px;
  color: var(--z-gold-text);
  display: flex;
  flex: 0 0 42px;
  height: 42px;
  justify-content: center;
}

.z-shabbat-copy {
  flex: 1;
  min-width: 0;
}

.z-shabbat-copy strong {
  display: block;
  font-size: 0.92rem;
  font-weight: 600;
}

.z-shabbat-copy span {
  color: var(--z-muted);
  display: block;
  font-size: 0.8rem;
  margin-top: 2px;
}

.z-shabbat-chev {
  color: var(--z-muted);
  flex: none;
}

.z-zmanim {
  display: grid;
  gap: 0 22px;
  grid-template-columns: 1fr;
}

.z-zman-row {
  align-items: center;
  border-bottom: 1px solid var(--z-line);
  display: flex;
  justify-content: space-between;
  gap: 12px;
  min-height: 50px;
  padding: 6px 0;
}

.z-zman-row.is-past {
  opacity: 0.55;
}

.z-zman-label {
  font-size: 0.9rem;
}

.z-zman-label small {
  color: var(--z-muted);
  display: block;
  font-size: 0.72rem;
}

.z-zman-value {
  font-size: 1rem;
}

.z-footnote {
  color: var(--z-muted);
  font-size: 0.72rem;
  margin-top: 16px;
}

@media (min-width: 760px) {
  .z-hero {
    gap: 26px;
    grid-template-columns: minmax(0, 1fr) auto;
    padding: 24px;
  }
  .z-date-block {
    align-items: flex-end;
    justify-content: center;
    text-align: end;
  }
  .z-hebrew-date {
    text-align: end;
  }
  .z-times {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .z-zmanim {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
