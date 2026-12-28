<template>
  <section class="z-settings" aria-labelledby="settings-title">
    <h1 id="settings-title" class="z-settings-title">{{ t('settings.title') }}</h1>

    <!-- Ubicación -->
    <h2 class="z-group-title">{{ t('settings.location') }}</h2>
    <div class="z-group">
      <button class="z-row z-row-button" type="button" @click="ui.locationSheet = true">
        <component :is="settings.location.source === 'gps' ? LocateFixed : MapPin" :size="18" class="z-row-icon" aria-hidden="true" />
        <span class="z-row-text">
          <strong>{{ t('settings.current') }}</strong>
          <small>{{ locationLabel(settings.location) }} · {{ settings.location.source === 'gps' ? t('settings.gps') : t('settings.manual') }}</small>
        </span>
        <ChevronRight :size="18" class="z-row-chev flip-rtl" aria-hidden="true" />
      </button>

      <div class="z-row">
        <Home :size="18" class="z-row-icon" aria-hidden="true" />
        <span class="z-row-text">
          <strong>{{ t('settings.home') }}</strong>
          <small>{{ settings.homeLocation ? locationLabel(settings.homeLocation) : t('settings.notSet') }}</small>
        </span>
        <button v-if="!isHome" class="z-small-btn" type="button" @click="saveHome">
          {{ t('settings.useCurrent') }}
        </button>
        <span v-else class="z-badge">{{ t('settings.active') }}</span>
      </div>
      <button v-if="settings.homeLocation && !isHome" class="z-row z-row-button" type="button" @click="goHome">
        <Undo2 :size="18" class="z-row-icon" aria-hidden="true" />
        <span class="z-row-text">
          <strong>{{ t('settings.backTo', { name: placeName(settings.homeLocation) }) }}</strong>
          <small>{{ t('settings.backToSub') }}</small>
        </span>
      </button>
    </div>
    <p class="z-group-note">{{ t('settings.locationNote') }}</p>

    <!-- Cálculo -->
    <h2 class="z-group-title">{{ t('settings.calc') }}</h2>
    <div class="z-group">
      <label class="z-row z-row-select">
        <BookOpen :size="18" class="z-row-icon" aria-hidden="true" />
        <span class="z-row-text">
          <strong>{{ t('settings.method') }}</strong>
        </span>
        <select v-model="settings.method" :aria-label="t('settings.method')">
          <option v-for="id in METHOD_IDS" :key="id" :value="id">{{ methodInfo(id).label }}</option>
        </select>
        <small class="z-row-desc">{{ methodInfo(settings.method).description }}</small>
      </label>

      <label class="z-row z-row-select">
        <Flame :size="18" class="z-row-icon" aria-hidden="true" />
        <span class="z-row-text">
          <strong>{{ t('settings.candles') }}</strong>
          <small>
            {{ t('settings.candlesSub') }}<template v-if="effectiveCandles !== settings.candleMins">{{ t('settings.candlesOverride', { name: placeName(settings.location), n: effectiveCandles }) }}</template>
          </small>
        </span>
        <select v-model.number="settings.candleMins" :aria-label="t('settings.candlesSub')">
          <option v-for="m in [18, 20, 22, 24, 30, 40]" :key="m" :value="m">{{ t('settings.minutes', { n: m }) }}</option>
        </select>
      </label>

      <label class="z-row z-row-select">
        <Sparkles :size="18" class="z-row-icon" aria-hidden="true" />
        <span class="z-row-text">
          <strong>{{ t('settings.havdalah') }}</strong>
          <small>{{ t('settings.havdalahSub') }}</small>
        </span>
        <select v-model="settings.havdalah" :aria-label="t('settings.havdalah')">
          <option value="deg">{{ t('settings.havdalahDeg') }}</option>
          <option :value="42">{{ t('settings.minutes', { n: 42 }) }}</option>
          <option :value="50">{{ t('settings.minutes', { n: 50 }) }}</option>
          <option :value="72">{{ t('settings.havdalahRT') }}</option>
        </select>
      </label>

      <label class="z-row z-row-select">
        <Compass :size="18" class="z-row-icon" aria-hidden="true" />
        <span class="z-row-text">
          <strong>{{ t('settings.direction') }}</strong>
          <small>{{ t('settings.directionSub') }}</small>
        </span>
        <select v-model="settings.direction" :aria-label="t('settings.direction')">
          <option v-for="id in DIRECTION_IDS" :key="id" :value="id">{{ directionInfo(id).label }}</option>
        </select>
        <small class="z-row-desc">
          {{ directionInfo(settings.direction).description }} {{ t('settings.directionNote') }}
        </small>
      </label>
    </div>
    <p class="z-group-note">{{ t('settings.calcNote') }}</p>

    <!-- Notificaciones -->
    <h2 class="z-group-title">{{ t('settings.notifications') }}</h2>
    <div class="z-group">
      <div class="z-row">
        <Bell :size="18" class="z-row-icon" aria-hidden="true" />
        <span class="z-row-text">
          <strong>{{ t('settings.notifyMain') }}</strong>
          <small>{{ notifyStatus }}</small>
        </span>
        <Switch :model-value="settings.notify.enabled" :label="t('settings.notifyMain')" @update:model-value="toggleNotify" />
      </div>

      <template v-if="settings.notify.enabled">
        <div v-for="item in notifyItems" :key="item.key" class="z-row z-row-sub">
          <span class="z-row-text"><strong>{{ t(item.label) }}</strong></span>
          <Switch v-model="settings.notify[item.key]" :label="t(item.label)" />
        </div>
        <label class="z-row z-row-select z-row-sub">
          <span class="z-row-text"><strong>{{ t('settings.lead') }}</strong></span>
          <select v-model.number="settings.notify.leadMins" :aria-label="t('settings.lead')">
            <option v-for="m in [5, 10, 15, 20, 30, 45, 60]" :key="m" :value="m">{{ t('settings.leadOption', { n: m }) }}</option>
          </select>
        </label>

        <!-- Sonido de la alarma: en Android se elige cualquier tono del teléfono -->
        <button v-if="android" class="z-row z-row-button z-row-sub" type="button" @click="changeSound">
          <span class="z-row-text">
            <strong>{{ t('settings.alarmSound') }}</strong>
            <small>{{ soundLabel }}</small>
          </span>
          <span class="z-small-btn">{{ t('settings.alarmChange') }}</span>
        </button>
        <div v-else class="z-row z-row-sub">
          <span class="z-row-text">
            <strong>{{ t('settings.alarmSound') }}</strong>
            <small>{{ t('settings.alarmIos') }}</small>
          </span>
        </div>
        <button class="z-row z-row-button z-row-sub" type="button" @click="runTest">
          <span class="z-row-text">
            <strong>{{ t('settings.alarmTest') }}</strong>
            <small>{{ t('settings.alarmTestSub') }}</small>
          </span>
          <BellRing :size="18" class="z-row-icon" aria-hidden="true" />
        </button>
      </template>
    </div>
    <p class="z-group-note">{{ t('settings.notifyRestNote') }}</p>

    <!-- Interfaz -->
    <h2 class="z-group-title">{{ t('settings.display') }}</h2>
    <div class="z-group">
      <label class="z-row z-row-select">
        <Languages :size="18" class="z-row-icon" aria-hidden="true" />
        <span class="z-row-text">
          <strong>{{ t('settings.language') }}</strong>
          <small>{{ t('settings.languageSub') }}</small>
        </span>
        <select v-model="settings.language" :aria-label="t('settings.language')">
          <option v-for="l in LANGUAGES" :key="l.id" :value="l.id" :lang="l.id">{{ l.label }}</option>
        </select>
      </label>
      <div class="z-row">
        <Clock :size="18" class="z-row-icon" aria-hidden="true" />
        <span class="z-row-text"><strong>{{ t('settings.hourFormat') }}</strong></span>
        <div class="z-seg" role="radiogroup" :aria-label="t('settings.hourFormat')">
          <button type="button" role="radio" :aria-checked="!settings.hour12" @click="settings.hour12 = false">24 h</button>
          <button type="button" role="radio" :aria-checked="settings.hour12" @click="settings.hour12 = true">12 h</button>
        </div>
      </div>
      <div class="z-row">
        <Palette :size="18" class="z-row-icon" aria-hidden="true" />
        <span class="z-row-text"><strong>{{ t('settings.theme') }}</strong></span>
        <div class="z-seg" role="radiogroup" :aria-label="t('settings.theme')">
          <button
            v-for="o in ['auto', 'light', 'dark']"
            :key="o"
            type="button"
            role="radio"
            :aria-checked="settings.theme === o"
            @click="settings.theme = o"
          >
            {{ t(`settings.themes.${o}`) }}
          </button>
        </div>
      </div>
    </div>

    <div class="z-about">
      <BrandMark />
      <div>
        <strong>Zmanim 360</strong>
        <small>{{ t('settings.version', { v: version }) }} · {{ t('brand.tagline') }}</small>
        <small class="z-credits">{{ t('settings.credits') }}</small>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import {
  Bell,
  BellRing,
  BookOpen,
  ChevronRight,
  Clock,
  Compass,
  Flame,
  Home,
  Languages,
  LocateFixed,
  MapPin,
  Palette,
  Sparkles,
  Undo2,
} from 'lucide-vue-next';
import Switch from './Switch.vue';
import BrandMark from './BrandMark.vue';
import { settings } from '../lib/settings.js';
import { ui, showToast } from '../lib/state.js';
import { METHOD_IDS, methodInfo } from '../lib/zmanim.js';
import { DIRECTION_IDS, directionInfo } from '../lib/mizraj.js';
import { candleMinsFor } from '../lib/calendar.js';
import { locationLabel, placeName, sameLocation } from '../lib/location.js';
import { ensurePermission, rescheduleNotifications } from '../lib/notifications.js';
import { getAlarmSound, isAndroid, openAlarmSoundSettings, testAlarm } from '../lib/alarm.js';
import { LANGUAGES, t } from '../i18n/index.js';

const version = __APP_VERSION__;

const notifyItems = [
  { key: 'shajrit', label: 'prayers.shajrit' },
  { key: 'minja', label: 'prayers.minja' },
  { key: 'arvit', label: 'prayers.arvit' },
  { key: 'candles', label: 'settings.candleLighting' },
];

const isHome = computed(() => sameLocation(settings.homeLocation, settings.location));
const effectiveCandles = computed(() => candleMinsFor(settings.location, settings.candleMins));

function saveHome() {
  settings.homeLocation = { ...settings.location };
  showToast(t('settings.homeSaved', { name: placeName(settings.location) }));
}

function goHome() {
  settings.location = { ...settings.homeLocation, source: 'manual' };
  settings.useGps = false;
  showToast(t('settings.zmanimFor', { name: placeName(settings.homeLocation) }));
}

const denied = ref(false);
const notifyStatus = computed(() => {
  if (denied.value) return t('settings.notifyDenied');
  if (!settings.notify.enabled) return t('settings.notifyOff');
  return t('settings.notifyOn', { n: settings.notify.leadMins });
});

async function toggleNotify(on) {
  if (on) {
    const ok = await ensurePermission();
    denied.value = !ok;
    if (!ok) return;
  }
  settings.notify.enabled = on;
  if (on) {
    const r = await rescheduleNotifications(settings);
    if (r.scheduled) showToast(t('settings.scheduled', { n: r.scheduled }));
  }
}

// ---- Sonido de la alarma ----
const android = isAndroid();
const sound = ref({ title: '', silent: false });
const soundLabel = computed(() => {
  if (sound.value.silent) return t('settings.alarmSilent');
  return sound.value.title || t('settings.alarmDefault');
});

async function refreshSound() {
  sound.value = await getAlarmSound();
}

async function changeSound() {
  await openAlarmSoundSettings();
}

async function runTest() {
  const ok = await ensurePermission();
  denied.value = !ok;
  if (!ok) return;
  await testAlarm();
  showToast(t('settings.alarmTestToast'));
}

// Al volver de la pantalla de Android, mostrar el tono recién elegido.
const onVisible = () => {
  if (!document.hidden) refreshSound();
};
onMounted(() => {
  refreshSound();
  document.addEventListener('visibilitychange', onVisible);
});
onBeforeUnmount(() => document.removeEventListener('visibilitychange', onVisible));
</script>

<style scoped>
.z-settings {
  max-width: 640px;
  margin: 0 auto;
}

.z-settings-title {
  font-family: var(--font-serif);
  font-size: 1.65rem;
  font-weight: 400;
  margin-bottom: 6px;
}

.z-group-title {
  color: var(--z-muted);
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  margin: 22px 4px 8px;
  text-transform: uppercase;
}

.z-group {
  background: var(--z-surface);
  border: 1px solid var(--z-line);
  border-radius: 16px;
  overflow: hidden;
}

.z-group-note {
  color: var(--z-muted);
  font-size: 0.75rem;
  margin: 8px 4px 0;
}

.z-row {
  align-items: center;
  border-top: 1px solid var(--z-line);
  display: flex;
  gap: 12px;
  min-height: 56px;
  padding: 10px 14px;
  width: 100%;
}

.z-row:first-child {
  border-top: 0;
}

.z-row-button {
  background: transparent;
  border-left: 0;
  border-right: 0;
  border-bottom: 0;
  text-align: start;
}

.z-row-sub {
  padding-inline-start: 44px;
  min-height: 50px;
}

.z-row-icon {
  color: var(--z-gold-text);
  flex: none;
}

.z-row-text {
  flex: 1;
  min-width: 0;
}

.z-row-text strong {
  display: block;
  font-size: 0.92rem;
  font-weight: 500;
}

.z-row-text small {
  color: var(--z-muted);
  display: block;
  font-size: 0.75rem;
  margin-top: 1px;
}

.z-row-select {
  flex-wrap: wrap;
}

.z-row-desc {
  color: var(--z-muted);
  flex-basis: 100%;
  font-size: 0.75rem;
  margin-top: -2px;
  padding-inline-start: 30px;
}

.z-row-chev {
  color: var(--z-muted);
  flex: none;
}

.z-row-select select {
  appearance: none;
  -webkit-appearance: none;
  background: var(--z-surface-soft)
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238a8f94' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")
    no-repeat right 10px center;
  border: 1px solid var(--z-line);
  border-radius: 10px;
  flex: none;
  font-size: 16px; /* evita zoom automático en iOS */
  max-width: 48%;
  min-height: 40px;
  padding-block: 6px;
  padding-inline: 10px 30px;
}

[dir='rtl'] .z-row-select select {
  background-position: left 10px center;
}

.z-small-btn {
  align-items: center;
  display: inline-flex;
  background: var(--z-surface-soft);
  border: 1px solid var(--z-line);
  border-radius: 10px;
  flex: none;
  font-size: 0.82rem;
  min-height: 38px;
  padding: 6px 12px;
}

.z-badge {
  background: var(--z-gold-soft);
  border-radius: 999px;
  color: var(--z-gold-text);
  flex: none;
  font-size: 0.75rem;
  font-weight: 600;
  padding: 4px 10px;
}

.z-seg {
  background: var(--z-surface-soft);
  border: 1px solid var(--z-line);
  border-radius: 10px;
  display: inline-flex;
  flex: none;
  padding: 2px;
}

.z-seg button {
  background: transparent;
  border: 0;
  border-radius: 8px;
  color: var(--z-muted);
  font-size: 0.82rem;
  min-height: 36px;
  min-width: 44px;
  padding: 4px 10px;
}

.z-seg button[aria-checked='true'] {
  background: var(--z-surface);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
  color: var(--z-ink);
  font-weight: 600;
}

.z-about {
  align-items: center;
  color: var(--z-muted);
  display: flex;
  gap: 12px;
  justify-content: center;
  margin: 28px 0 8px;
}

.z-about strong {
  color: var(--z-ink);
  display: block;
  font-size: 0.9rem;
}

.z-about small {
  display: block;
  font-size: 0.75rem;
}

.z-about .z-credits {
  font-size: 0.68rem;
  margin-top: 2px;
}

.z-brand-mark {
  align-items: center;
  background: var(--z-navy-solid);
  border-radius: 11px;
  color: var(--z-on-navy);
  display: inline-flex;
  direction: ltr;
  font-size: 20px;
  height: 38px;
  justify-content: center;
  width: 38px;
}
</style>
