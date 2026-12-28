<template>
  <div class="z-sheet-backdrop" @click.self="close">
    <div class="z-sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
      <div class="z-sheet-grip" aria-hidden="true"></div>

      <header class="z-sheet-head">
        <div v-if="onboarding" class="z-welcome">
          <div class="z-lang" role="radiogroup" :aria-label="t('settings.language')">
            <button
              v-for="l in LANGUAGES"
              :key="l.id"
              type="button"
              role="radio"
              :lang="l.id"
              :aria-checked="settings.language === l.id"
              @click="settings.language = l.id"
            >
              {{ l.label }}
            </button>
          </div>
          <BrandMark />
          <h2 id="sheet-title">{{ t('sheet.welcome') }}</h2>
          <p>{{ t('sheet.welcomeText') }}</p>
        </div>
        <template v-else>
          <h2 id="sheet-title">{{ t('sheet.change') }}</h2>
          <button class="z-close" type="button" :aria-label="t('sheet.close')" @click="close">
            <X :size="20" aria-hidden="true" />
          </button>
        </template>
      </header>

      <button class="z-gps" type="button" :disabled="loading" @click="useGps">
        <span class="z-gps-icon">
          <Loader2 v-if="loading" :size="20" class="spin" aria-hidden="true" />
          <LocateFixed v-else :size="20" aria-hidden="true" />
        </span>
        <span class="z-gps-copy">
          <strong>{{ loading ? t('sheet.gpsLoading') : t('sheet.gps') }}</strong>
          <small>{{ t('sheet.gpsSub') }}</small>
        </span>
      </button>
      <p v-if="error" class="z-error" role="alert">{{ error }}</p>

      <button
        v-if="settings.homeLocation && !onboarding"
        class="z-city z-home"
        type="button"
        @click="pickLocation({ ...settings.homeLocation, source: 'manual' })"
      >
        <Home :size="17" aria-hidden="true" />
        <span>
          <strong>{{ t('sheet.home') }}</strong>
          <small>{{ locationLabel(settings.homeLocation) }}</small>
        </span>
      </button>

      <div class="z-search">
        <Search :size="17" aria-hidden="true" />
        <input
          v-model="query"
          type="search"
          :placeholder="t('sheet.search')"
          :aria-label="t('sheet.search')"
          autocomplete="off"
          enterkeyhint="search"
        />
      </div>

      <ul class="z-city-list">
        <li v-for="c in filtered" :key="c.id">
          <button class="z-city" type="button" @click="pickCity(c)">
            <MapPin :size="17" aria-hidden="true" />
            <span>
              <strong>{{ cityName(c, lang()) }}</strong>
              <small>{{ countryName(c.country, lang()) }}</small>
            </span>
            <Check v-if="settings.location.cityId === c.id" :size="18" class="z-check" :aria-label="t('sheet.selected')" />
          </button>
        </li>
        <li v-for="c in worldResults" :key="c.id">
          <button class="z-city" type="button" @click="pickWorld(c)">
            <MapPin :size="17" aria-hidden="true" />
            <span>
              <strong>{{ worldCityName(c) }}</strong>
              <small>{{ regionLabel(c) }}</small>
            </span>
            <Check v-if="settings.location.cityId === c.id" :size="18" class="z-check" :aria-label="t('sheet.selected')" />
          </button>
        </li>
        <li v-if="worldLoading && query.trim().length >= 2" class="z-none">{{ t('sheet.loading') }}</li>
        <li v-else-if="!filtered.length && !worldResults.length" class="z-none">{{ t('sheet.none') }}</li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { Check, Home, Loader2, LocateFixed, MapPin, Search, X } from 'lucide-vue-next';
import { settings } from '../lib/settings.js';
import { ui, showToast } from '../lib/state.js';
import { CITIES, cityName, cityToLocation, countryName, searchText } from '../lib/cities.js';
import { getGpsLocation, locationLabel, placeName } from '../lib/location.js';
import { loadWorldCities, normalize, regionLabel, searchWorldCities, worldCityName, worldCityToLocation } from '../lib/worldCities.js';
import { LANGUAGES, lang, t } from '../i18n/index.js';
import BrandMark from './BrandMark.vue';

const props = defineProps({ onboarding: Boolean });

const query = ref('');
const loading = ref(false);
const error = ref('');

const filtered = computed(() => {
  const q = normalize(query.value.trim());
  if (!q) return CITIES;
  return CITIES.filter((c) => normalize(searchText(c)).includes(q));
});

// Lista mundial (GeoNames): se carga al abrir este panel y se busca al escribir.
const worldReady = ref(false);
const worldLoading = ref(true);
const worldResults = ref([]);
let searchTimer = null;
watch(query, () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(runWorldSearch, 120);
});
function runWorldSearch() {
  worldResults.value = worldReady.value ? searchWorldCities(query.value, 40) : [];
}

function close() {
  if (props.onboarding) return; // hay que elegir una ubicación la primera vez
  ui.locationSheet = false;
}

function finish(loc, gps) {
  settings.location = loc;
  settings.useGps = gps;
  if (!settings.homeLocation) settings.homeLocation = { ...loc };
  settings.onboarded = true;
  ui.locationSheet = false;
  ui.dayOffset = 0;
  showToast(t('settings.zmanimFor', { name: placeName(loc) }));
}

function pickCity(c) {
  finish(cityToLocation(c), false);
}

function pickLocation(loc) {
  finish(loc, false);
}

function pickWorld(c) {
  finish(worldCityToLocation(c), false);
}

async function useGps() {
  error.value = '';
  loading.value = true;
  try {
    const loc = await getGpsLocation({ ask: true });
    finish(loc, true);
  } catch (e) {
    error.value = e.message || t('location.failed');
  } finally {
    loading.value = false;
  }
}

function onKey(e) {
  if (e.key === 'Escape') close();
}
onMounted(() => {
  loadWorldCities()
    .then(() => {
      worldReady.value = true;
      runWorldSearch();
    })
    .catch(() => {})
    .finally(() => (worldLoading.value = false));
  document.addEventListener('keydown', onKey);
  document.body.style.overflow = 'hidden';
});
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKey);
  document.body.style.overflow = '';
});
</script>

<style scoped>
.z-sheet-backdrop {
  align-items: flex-end;
  background: rgba(4, 14, 22, 0.55);
  display: flex;
  inset: 0;
  justify-content: center;
  position: fixed;
  z-index: 50;
  animation: fade 0.2s ease;
}

.z-sheet {
  background: var(--z-shell);
  border-radius: 22px 22px 0 0;
  display: flex;
  flex-direction: column;
  max-height: calc(100dvh - var(--safe-top) - 24px);
  max-height: calc(100vh - var(--safe-top) - 24px);
  padding: 8px calc(16px + var(--safe-right)) calc(12px + var(--safe-bottom)) calc(16px + var(--safe-left));
  width: 100%;
  max-width: 560px;
  animation: up 0.25s cubic-bezier(0.2, 0.8, 0.2, 1);
}

@supports (height: 100dvh) {
  .z-sheet {
    max-height: calc(100dvh - var(--safe-top) - 24px);
  }
}

.z-sheet-grip {
  background: var(--z-line);
  border-radius: 999px;
  height: 5px;
  margin: 0 auto 10px;
  width: 40px;
}

.z-sheet-head {
  align-items: center;
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
}

.z-sheet-head h2 {
  font-family: var(--font-serif);
  font-size: 1.35rem;
  font-weight: 400;
}

.z-close {
  background: var(--z-surface-soft);
  border: 0;
  border-radius: 50%;
  display: inline-flex;
  height: 40px;
  align-items: center;
  justify-content: center;
  width: 40px;
}

.z-welcome {
  text-align: center;
  width: 100%;
  padding: 6px 0 4px;
}

.z-welcome h2 {
  margin: 12px 0 6px;
  font-size: 1.5rem;
}

.z-lang {
  background: var(--z-surface-soft);
  border: 1px solid var(--z-line);
  border-radius: 12px;
  display: flex;
  gap: 2px;
  margin: 0 auto 14px;
  padding: 3px;
  width: fit-content;
}

.z-lang button {
  background: transparent;
  border: 0;
  border-radius: 9px;
  color: var(--z-muted);
  font-size: 0.85rem;
  min-height: 38px;
  padding: 4px 14px;
}

.z-lang button[aria-checked='true'] {
  background: var(--z-surface);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
  color: var(--z-ink);
  font-weight: 600;
}

.z-welcome p {
  color: var(--z-muted);
  font-size: 0.88rem;
}

.z-brand-mark {
  align-items: center;
  background: var(--z-navy-solid);
  border-radius: 14px;
  color: var(--z-on-navy);
  display: inline-flex;
  direction: ltr;
  font-size: 26px;
  height: 52px;
  justify-content: center;
  width: 52px;
}

.z-gps {
  align-items: center;
  background: var(--z-navy-solid);
  border: 0;
  border-radius: 16px;
  color: var(--z-on-navy);
  display: flex;
  gap: 12px;
  padding: 14px;
  text-align: start;
  width: 100%;
}

.z-gps:disabled {
  opacity: 0.85;
}

.z-gps-icon {
  align-items: center;
  background: rgba(255, 255, 255, 0.12);
  border-radius: 12px;
  display: flex;
  flex: 0 0 42px;
  height: 42px;
  justify-content: center;
  color: #e7c880;
}

.z-gps-copy strong {
  display: block;
  font-weight: 600;
}

.z-gps-copy small {
  color: rgba(255, 250, 240, 0.75);
  display: block;
  font-size: 0.75rem;
  margin-top: 2px;
}

.z-error {
  color: var(--z-danger);
  font-size: 0.82rem;
  margin-top: 8px;
}

.z-search {
  align-items: center;
  background: var(--z-surface);
  border: 1px solid var(--z-line);
  border-radius: 12px;
  color: var(--z-muted);
  display: flex;
  gap: 8px;
  margin: 12px 0 6px;
  padding: 0 12px;
}

.z-search input {
  background: transparent;
  border: 0;
  color: var(--z-ink);
  flex: 1;
  font-size: 16px;
  min-height: 46px;
  outline: none;
}

.z-city-list {
  list-style: none;
  margin: 0;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
  padding: 0;
  flex: 1;
  min-height: 120px;
}

.z-city {
  align-items: center;
  background: transparent;
  border: 0;
  border-bottom: 1px solid var(--z-line);
  display: flex;
  gap: 12px;
  min-height: 54px;
  padding: 6px 4px;
  text-align: start;
  width: 100%;
}

.z-city > svg:first-child {
  color: var(--z-gold-text);
  flex: none;
}

.z-city span {
  flex: 1;
  min-width: 0;
}

.z-city strong {
  display: block;
  font-size: 0.92rem;
  font-weight: 500;
}

.z-city small {
  color: var(--z-muted);
  font-size: 0.75rem;
}

.z-home {
  margin-top: 8px;
}

.z-check {
  color: var(--z-success);
  flex: none;
}

.z-none {
  color: var(--z-muted);
  font-size: 0.85rem;
  padding: 16px 4px;
}

.spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes up {
  from {
    transform: translateY(40px);
    opacity: 0;
  }
}

@keyframes fade {
  from {
    opacity: 0;
  }
}

@media (min-width: 760px) {
  .z-sheet-backdrop {
    align-items: center;
  }
  .z-sheet {
    border-radius: 22px;
    max-height: min(720px, 90vh);
  }
  .z-sheet-grip {
    display: none;
  }
}
</style>
