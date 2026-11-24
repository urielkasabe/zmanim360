<template>
  <header class="z-topbar">
    <div class="z-brand">
      <BrandMark />
      <div class="z-brand-copy">
        <div class="z-brand-name">Zmanim 360</div>
        <div class="z-brand-tag">{{ t('brand.tagline') }}</div>
      </div>
    </div>

    <button class="z-location" type="button" @click="ui.locationSheet = true" :aria-label="t('top.changeAria', { name: label })">
      <component :is="settings.location.source === 'gps' ? LocateFixed : MapPin" :size="17" aria-hidden="true" />
      <span class="z-location-name">
        {{ placeName(settings.location) }}<span v-if="settings.location.cityId" class="z-location-country">, {{ placeCountry(settings.location) }}</span>
      </span>
      <ChevronDown :size="15" aria-hidden="true" class="z-location-chev" />
    </button>

    <div class="z-live">
      <span class="z-live-dot" :class="{ manual: settings.location.source !== 'gps' }"></span>
      {{ settings.location.source === 'gps' ? t('top.gps') : t('top.manual') }}
    </div>
  </header>
</template>

<script setup>
import { computed } from 'vue';
import { ChevronDown, LocateFixed, MapPin } from 'lucide-vue-next';
import { settings } from '../lib/settings.js';
import { ui } from '../lib/state.js';
import { locationLabel, placeCountry, placeName } from '../lib/location.js';
import { t } from '../i18n/index.js';
import BrandMark from './BrandMark.vue';

const label = computed(() => locationLabel(settings.location));
</script>

<style scoped>
.z-topbar {
  position: sticky;
  top: 0;
  z-index: 15;
  align-items: center;
  background: var(--z-shell);
  border-bottom: 1px solid var(--z-line);
  display: grid;
  gap: 10px;
  grid-template-columns: auto minmax(0, 1fr);
  padding: calc(10px + var(--safe-top)) calc(14px + var(--safe-right)) 10px calc(14px + var(--safe-left));
}

.z-brand {
  align-items: center;
  display: flex;
  gap: 10px;
}

.z-brand-mark {
  align-items: center;
  background: var(--z-navy-solid);
  border-radius: 11px;
  color: var(--z-on-navy);
  display: inline-flex;
  font-size: 21px;
  height: 38px;
  justify-content: center;
  width: 38px;
  direction: ltr;
}

.z-brand-copy {
  line-height: 1.1;
}

.z-brand-name {
  font-size: 1rem;
  font-weight: 600;
  letter-spacing: -0.02em;
}

.z-brand-tag {
  color: var(--z-muted);
  font-size: 0.7rem;
  margin-top: 3px;
  display: none;
}

.z-location {
  justify-self: end;
  align-items: center;
  background: var(--z-surface-soft);
  border: 1px solid var(--z-line);
  border-radius: 999px;
  display: inline-flex;
  gap: 6px;
  max-width: 100%;
  min-height: 40px;
  padding: 6px 12px;
  font-size: 0.85rem;
}

.z-location svg:first-child {
  color: var(--z-gold);
  flex: none;
}

.z-location-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.z-location-country {
  display: none;
}

.z-location-chev {
  color: var(--z-muted);
  flex: none;
}

.z-live {
  display: none;
  align-items: center;
  color: var(--z-muted);
  font-size: 0.75rem;
  gap: 7px;
  justify-self: end;
}

.z-live-dot {
  background: var(--z-success);
  border-radius: 50%;
  height: 7px;
  width: 7px;
}

.z-live-dot.manual {
  background: var(--z-gold);
}

@media (min-width: 760px) {
  .z-topbar {
    position: static;
    grid-template-columns: auto minmax(180px, 1fr) auto;
    gap: 18px;
    padding: 15px 22px;
  }
  .z-brand-tag {
    display: block;
  }
  .z-location {
    justify-self: center;
  }
  .z-location-country {
    display: inline;
  }
  .z-live {
    display: flex;
  }
}
</style>
