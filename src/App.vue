<template>
  <div class="z-stage">
    <div class="z-app">
      <TopBar />

      <nav class="z-tabs" role="tablist" :aria-label="t('tabs.aria')">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          class="z-tab"
          role="tab"
          type="button"
          :aria-selected="ui.tab === tab.id"
          @click="ui.tab = tab.id"
        >
          {{ t(tab.key) }}
        </button>
      </nav>

      <main class="z-main">
        <TodayView v-show="ui.tab === 'today'" />
        <CalendarView v-if="visited.calendar" v-show="ui.tab === 'calendar'" />
        <MizrajView v-if="visited.mizraj" v-show="ui.tab === 'mizraj'" :active="ui.tab === 'mizraj'" />
        <SettingsView v-if="visited.settings" v-show="ui.tab === 'settings'" />
      </main>

      <nav class="z-tabbar" role="tablist" :aria-label="t('tabs.aria')">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          class="z-tabbar-item"
          role="tab"
          type="button"
          :aria-selected="ui.tab === tab.id"
          @click="ui.tab = tab.id"
        >
          <component :is="tab.icon" :size="22" :stroke-width="ui.tab === tab.id ? 2.2 : 1.7" aria-hidden="true" />
          <span>{{ t(tab.key) }}</span>
        </button>
      </nav>
    </div>

    <LocationSheet v-if="ui.locationSheet || !settings.onboarded" :onboarding="!settings.onboarded" />

    <transition name="toast">
      <div v-if="ui.toast" class="z-toast" role="status">{{ ui.toast }}</div>
    </transition>
  </div>
</template>

<script setup>
import { onMounted, reactive, watch } from 'vue';
import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { StatusBar } from '@capacitor/status-bar';
import { CalendarDays, Compass, Settings as SettingsIcon, Sun } from 'lucide-vue-next';

import TopBar from './components/TopBar.vue';
import TodayView from './components/TodayView.vue';
import CalendarView from './components/CalendarView.vue';
import MizrajView from './components/MizrajView.vue';
import SettingsView from './components/SettingsView.vue';
import LocationSheet from './components/LocationSheet.vue';

import { settings } from './lib/settings.js';
import { ui, startClock, now } from './lib/state.js';
import { rescheduleNotifications } from './lib/notifications.js';
import { t, lang, isRTL } from './i18n/index.js';
import { getGpsLocation, sameLocation } from './lib/location.js';

const tabs = [
  { id: 'today', key: 'tabs.today', icon: Sun },
  { id: 'calendar', key: 'tabs.calendar', icon: CalendarDays },
  { id: 'mizraj', key: 'tabs.mizraj', icon: Compass },
  { id: 'settings', key: 'tabs.settings', icon: SettingsIcon },
];

// Las pantallas secundarias se montan la primera vez que se visitan.
const visited = reactive({ calendar: false, mizraj: false, settings: false });
watch(
  () => ui.tab,
  (t) => {
    if (t in visited) visited[t] = true;
    window.scrollTo({ top: 0 });
  },
  { immediate: true }
);

// ---- Tema claro / oscuro / automático ----
const media = window.matchMedia('(prefers-color-scheme: dark)');
function applyTheme() {
  const dark = settings.theme === 'dark' || (settings.theme === 'auto' && media.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0b2131' : '#fbfaf6');
  if (Capacitor.isNativePlatform()) {
    SystemBars.setStyle({ style: dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light }).catch(() => {});
    if (Capacitor.getPlatform() === 'android') {
      StatusBar.setBackgroundColor({ color: dark ? '#0b2131' : '#fbfaf6' }).catch(() => {});
    }
  }
}
watch(() => settings.theme, applyTheme, { immediate: true });
media.addEventListener?.('change', applyTheme);

// ---- Idioma y dirección de escritura (hebreo = derecha a izquierda) ----
watch(
  lang,
  (l) => {
    document.documentElement.lang = l;
    document.documentElement.dir = isRTL() ? 'rtl' : 'ltr';
  },
  { immediate: true }
);

// ---- Notificaciones: reprogramar cuando cambia algo relevante ----
let schedTimer = null;
function scheduleSoon() {
  clearTimeout(schedTimer);
  schedTimer = setTimeout(() => rescheduleNotifications(settings), 800);
}
watch(
  () => [
    settings.location.lat,
    settings.location.lng,
    settings.method,
    settings.candleMins,
    settings.havdalah,
    settings.hour12,
    settings.language, // también renombra el canal de alarmas al idioma nuevo
    JSON.stringify(settings.notify),
  ],
  scheduleSoon
);

// ---- GPS: si el usuario eligió GPS, actualizar al abrir/volver a la app ----
async function refreshGps() {
  if (!settings.useGps || !settings.onboarded) return;
  try {
    const loc = await getGpsLocation();
    if (!sameLocation(loc, settings.location)) settings.location = loc;
    else settings.location.updatedAt = loc.updatedAt;
  } catch {
    /* se mantiene la última ubicación conocida */
  }
}

onMounted(() => {
  startClock();
  refreshGps();
  scheduleSoon();
  if (Capacitor.isNativePlatform()) {
    CapApp.addListener('resume', () => {
      now.value = new Date();
      refreshGps();
      scheduleSoon();
    });
    CapApp.addListener('backButton', () => {
      if (ui.locationSheet) ui.locationSheet = false;
      else if (ui.tab !== 'today') ui.tab = 'today';
      else CapApp.minimizeApp();
    });
  }
});
</script>

<style>
.z-stage {
  min-height: 100vh;
  min-height: 100dvh;
}

.z-app {
  background: var(--z-shell);
  min-height: 100vh;
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
}

.z-tabs {
  display: none;
}

.z-main {
  flex: 1;
  padding: 14px calc(14px + var(--safe-right)) calc(var(--tabbar-h) + var(--safe-bottom) + 24px)
    calc(14px + var(--safe-left));
}

/* Barra inferior (teléfonos) */
.z-tabbar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 20;
  display: flex;
  background: color-mix(in srgb, var(--z-shell) 92%, transparent);
  background: var(--z-shell);
  border-top: 1px solid var(--z-line);
  padding: 4px calc(6px + var(--safe-right)) calc(4px + var(--safe-bottom)) calc(6px + var(--safe-left));
}

@supports (backdrop-filter: blur(10px)) or (-webkit-backdrop-filter: blur(10px)) {
  .z-tabbar {
    background: color-mix(in srgb, var(--z-shell) 86%, transparent);
    -webkit-backdrop-filter: saturate(1.6) blur(14px);
    backdrop-filter: saturate(1.6) blur(14px);
  }
}

.z-tabbar-item {
  flex: 1;
  min-height: 56px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  background: transparent;
  border: 0;
  border-radius: 12px;
  color: var(--z-muted);
  font-size: 0.7rem;
}

.z-tabbar-item[aria-selected='true'] {
  color: var(--z-ink);
  font-weight: 600;
}

.z-tabbar-item[aria-selected='true'] svg {
  color: var(--z-gold);
}

/* Toast */
.z-toast {
  position: fixed;
  left: 50%;
  bottom: calc(var(--tabbar-h) + var(--safe-bottom) + 18px);
  transform: translateX(-50%);
  z-index: 60;
  background: var(--z-navy-solid);
  color: var(--z-on-navy);
  border-radius: 12px;
  padding: 11px 16px;
  font-size: 0.85rem;
  max-width: min(92vw, 420px);
  box-shadow: var(--z-shadow);
}

.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translate(-50%, 10px);
}

/* Tablet / escritorio: tarjeta centrada con pestañas superiores (como el prototipo) */
@media (min-width: 760px) {
  .z-stage {
    background: radial-gradient(circle at 85% 0%, rgba(199, 154, 70, 0.18), transparent 30%), var(--z-bg);
    padding: calc(24px + var(--safe-top)) 24px 24px;
  }

  .z-app {
    max-width: 980px;
    margin: 0 auto;
    min-height: calc(100vh - 48px);
    border: 1px solid var(--z-line);
    border-radius: 24px;
    box-shadow: var(--z-shadow);
    overflow: hidden;
  }

  .z-tabs {
    display: flex;
    gap: 4px;
    padding: 12px 22px 0;
  }

  .z-tab {
    background: transparent;
    border: 0;
    border-radius: 10px;
    color: var(--z-muted);
    min-height: 40px;
    padding: 9px 16px;
  }

  .z-tab[aria-selected='true'] {
    background: var(--z-surface-soft);
    color: var(--z-ink);
    font-weight: 500;
  }

  .z-tabbar {
    display: none;
  }

  .z-main {
    padding: 18px 22px 28px;
  }

  .z-toast {
    bottom: 28px;
  }
}
</style>
