<template>
  <section class="z-mizraj-layout" aria-labelledby="mizraj-title">
    <!-- La brújula es física: siempre de izquierda a derecha (el este a la derecha). -->
    <div class="z-compass-wrap" dir="ltr">
      <div
        class="z-compass"
        :class="{ aligned: isAligned }"
        role="img"
        :aria-label="t('mizraj.compassAria', { n: Math.round(bearing) })"
      >
        <div class="z-dial" :style="{ transform: `rotate(${-dialHeading}deg)` }">
          <span class="z-cardinal z-north">{{ cardinals.N }}</span>
          <span class="z-cardinal z-east">{{ cardinals.E }}</span>
          <span class="z-cardinal z-south">{{ cardinals.S }}</span>
          <span class="z-cardinal z-west">{{ cardinals.W }}</span>
          <div class="z-needle" :style="{ transform: `translateX(-50%) rotate(${bearing}deg)` }">
            <span class="z-needle-arrow"></span>
            <span class="z-needle-tail"></span>
          </div>
        </div>
        <span class="z-needle-dot"></span>
        <span v-if="heading !== null" class="z-forward" aria-hidden="true"></span>
      </div>
    </div>

    <div class="z-direction-copy">
      <div class="z-eyebrow">{{ t('mizraj.eyebrow') }}</div>
      <h1 id="mizraj-title">{{ t('mizraj.title') }}</h1>

      <p v-html="tHtml(`mizraj.${dir.zone}`, { place: placeName(loc), dir: cardinalName(bearing) })"></p>
      <p v-if="heading !== null" class="z-hold">{{ t('mizraj.hold') }}</p>

      <div class="z-bearing">
        <strong class="num" dir="ltr">{{ Math.round(bearing) }}°</strong>
        <span>
          {{ t('mizraj.fromNorth') }} · {{ distanceLabel }}<template v-if="dir.zone === 'abroad'"> · {{ directionInfo(dir.method).short }}</template>
        </span>
      </div>

      <div v-if="heading !== null" class="z-guide" :class="{ ok: isAligned }" aria-live="polite">
        <template v-if="isAligned"><Check :size="18" aria-hidden="true" /> {{ t('mizraj.aligned') }}</template>
        <template v-else>
          <component :is="delta > 0 ? RotateCw : RotateCcw" :size="18" aria-hidden="true" />
          {{ t(delta > 0 ? 'mizraj.turnRight' : 'mizraj.turnLeft', { n: Math.abs(Math.round(delta)) }) }}
        </template>
      </div>

      <div class="z-actions">
        <button v-if="state !== 'active'" class="z-primary" type="button" @click="startSensor(true)">
          <Navigation :size="16" aria-hidden="true" /> {{ t('mizraj.activate') }}
        </button>
        <button v-else class="z-primary" type="button" @click="calibrate">
          <Navigation :size="16" aria-hidden="true" /> {{ t('mizraj.calibrate') }}
        </button>
      </div>

      <div class="z-status" :class="{ warn: warn }">
        <AlertTriangle v-if="warn" :size="14" aria-hidden="true" />
        {{ statusText }}
      </div>
      <div class="z-truenorth">{{ declLabel }}</div>

      <p class="z-disclaimer">
        <template v-if="dir.zone === 'abroad'">
          {{ directionInfo(dir.method).description }} {{ t('mizraj.changeInSettings') }}
        </template>
        <template v-else>{{ t('mizraj.direct') }}</template>
        {{ t('mizraj.magnetic') }}
      </p>
    </div>
  </section>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { Capacitor } from '@capacitor/core';
import { AlertTriangle, Check, Navigation, RotateCcw, RotateCw } from 'lucide-vue-next';
import { settings } from '../lib/settings.js';
import { angleDelta, cardinalName, continuousAngle, declination, directionInfo, prayerDirection } from '../lib/mizraj.js';
import { placeName } from '../lib/location.js';
import { intlLocale, t, tHtml, tv } from '../i18n/index.js';

const props = defineProps({ active: Boolean });

const isIOS =
  Capacitor.getPlatform() === 'ios' ||
  /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

const loc = computed(() => settings.location);
const dir = computed(() => prayerDirection(loc.value, settings.direction));
const bearing = computed(() => dir.value.bearing);
const distance = computed(() => dir.value.distance);
const cardinals = computed(() => tv('mizraj.cardinals'));

// Declinación magnética del lugar (WMM 2025): + este, − oeste.
const decl = computed(() => declination(loc.value.lat, loc.value.lng));
const declLabel = computed(() => {
  const d = decl.value;
  const n = Math.abs(d).toLocaleString(intlLocale(), { maximumFractionDigits: 1, minimumFractionDigits: 1 });
  return t('mizraj.trueNorth', { d: `⁦${n}°⁩`, side: t(d < 0 ? 'mizraj.west' : 'mizraj.east') });
});
// ⁦…⁩ aísla el número de izquierda a derecha dentro de texto hebreo.
const distanceLabel = computed(
  () =>
    `⁦${(distance.value < 10
      ? distance.value.toLocaleString(intlLocale(), { maximumFractionDigits: 1 })
      : Math.round(distance.value).toLocaleString(intlLocale()))} km⁩`
);

// ---- Sensor de orientación ----
const heading = ref(null); // grados desde el norte hacia donde apunta el teléfono
const accuracy = ref(null);
const state = ref('idle'); // idle | active | unavailable | denied
const calibrating = ref(false);
let listening = null;
let noDataTimer = null;
let lastUpdate = 0;

const dialHeading = ref(0); // ángulo dibujado, continuo al cruzar el norte
watch(heading, (h) => (dialHeading.value = continuousAngle(dialHeading.value, h ?? 0)));
const delta = computed(() => (heading.value === null ? 0 : angleDelta(bearing.value, heading.value)));
const isAligned = computed(() => heading.value !== null && Math.abs(delta.value) <= 5);

const warn = computed(
  () => state.value === 'denied' || (accuracy.value !== null && (accuracy.value < 0 || accuracy.value > 25))
);

const statusText = computed(() => {
  if (calibrating.value) return t('mizraj.calibrating');
  if (state.value === 'denied') return t('mizraj.denied');
  if (state.value === 'unavailable') return t('mizraj.unavailable');
  if (state.value === 'idle') return t('mizraj.idle');
  if (warn.value) return t('mizraj.interference');
  if (accuracy.value !== null) return t('mizraj.activeAccuracy', { n: Math.round(accuracy.value) });
  return t('mizraj.active');
});

function screenAngle() {
  const a = window.screen?.orientation?.angle ?? window.orientation ?? 0;
  return Number(a) || 0;
}

function smooth(prev, next) {
  if (prev === null) return next;
  const d = angleDelta(next, prev);
  return (prev + d * 0.25 + 360) % 360;
}

function onOrientation(e) {
  let h = null;
  if (typeof e.webkitCompassHeading === 'number' && !isNaN(e.webkitCompassHeading)) {
    h = e.webkitCompassHeading; // iOS (norte magnético)
    if (typeof e.webkitCompassAccuracy === 'number') accuracy.value = e.webkitCompassAccuracy;
  } else if (e.alpha !== null && (e.absolute || e.type === 'deviceorientationabsolute')) {
    h = (360 - e.alpha) % 360; // Android
  }
  if (h === null) return;
  // Del norte magnético (sensor) al norte verdadero (en el que está calculado el rumbo a Ierushalaim).
  h = (((h + screenAngle() + decl.value) % 360) + 360) % 360;
  const t = performance.now();
  if (t - lastUpdate < 40) return;
  lastUpdate = t;
  heading.value = smooth(heading.value, h);
  if (state.value !== 'active') state.value = 'active';
  clearTimeout(noDataTimer);
}

function stopSensor() {
  if (listening) window.removeEventListener(listening, onOrientation);
  listening = null;
  clearTimeout(noDataTimer);
}

async function startSensor(fromUser = false) {
  if (listening) return;
  if (typeof window.DeviceOrientationEvent === 'undefined') {
    state.value = 'unavailable';
    return;
  }
  if (typeof DeviceOrientationEvent.requestPermission === 'function') {
    if (isIOS) {
      // iOS 13+: el permiso sólo puede pedirse desde un toque del usuario.
      if (!fromUser) return;
      try {
        if ((await DeviceOrientationEvent.requestPermission()) !== 'granted') {
          state.value = 'denied';
          return;
        }
      } catch {
        state.value = 'denied';
        return;
      }
    } else {
      // Otros navegadores pueden exponer la función; se intenta y luego se escucha igual.
      // Si no llegan datos en 3 s, se informa que no hay brújula.
      await DeviceOrientationEvent.requestPermission().catch(() => {});
    }
  }
  listening = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation';
  window.addEventListener(listening, onOrientation);
  noDataTimer = setTimeout(() => {
    if (heading.value === null) {
      stopSensor();
      state.value = 'unavailable';
    }
  }, 3000);
}

function calibrate() {
  calibrating.value = true;
  accuracy.value = null;
  setTimeout(() => (calibrating.value = false), 5000);
}

// Escuchar el sensor sólo mientras la pantalla está visible.
watch(
  () => props.active,
  (on) => {
    if (on) {
      if (state.value !== 'unavailable' && state.value !== 'denied') startSensor(false);
    } else {
      stopSensor();
      heading.value = null;
      if (state.value === 'active') state.value = 'idle';
    }
  },
  { immediate: true }
);

onBeforeUnmount(stopSensor);
</script>

<style scoped>
.z-mizraj-layout {
  align-items: center;
  display: grid;
  gap: 18px;
  grid-template-columns: 1fr;
  padding: 4px 0 8px;
}

.z-compass-wrap {
  align-items: center;
  display: flex;
  justify-content: center;
  min-height: 290px;
  /* el dial girado ocupa más que el círculo: sin esto la página se desplaza de costado */
  overflow: hidden;
  padding-top: 12px;
}

.z-compass {
  border-radius: 50%;
  height: min(310px, 78vw);
  position: relative;
  width: min(310px, 78vw);
  background: var(--z-surface-soft);
  border: 1px solid var(--z-line);
  transition: box-shadow 0.3s ease;
}

.z-compass.aligned {
  box-shadow: 0 0 0 4px var(--z-gold-soft), 0 0 40px rgba(199, 154, 70, 0.45);
}

.z-dial {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: repeating-conic-gradient(from -1deg, var(--z-line) 0deg 1deg, transparent 1deg 15deg);
  transition: transform 0.12s linear;
}

.z-dial::before {
  content: '';
  position: absolute;
  inset: 22px;
  border-radius: 50%;
  background: var(--z-surface);
  border: 1px solid var(--z-line);
}

.z-cardinal {
  color: var(--z-muted);
  font-size: 0.75rem;
  font-weight: 600;
  position: absolute;
  z-index: 2;
}

.z-north {
  color: var(--z-danger);
  left: 50%;
  top: 30px;
  transform: translateX(-50%);
}
.z-east {
  right: 32px;
  top: 50%;
  transform: translateY(-50%);
}
.z-south {
  bottom: 30px;
  left: 50%;
  transform: translateX(-50%);
}
.z-west {
  left: 32px;
  top: 50%;
  transform: translateY(-50%);
}

.z-needle {
  height: 72%;
  left: 50%;
  position: absolute;
  top: 14%;
  transform-origin: 50% 50%;
  transition: transform 0.65s cubic-bezier(0.2, 0.8, 0.2, 1);
  width: 34px;
  z-index: 3;
}

.z-needle-arrow {
  border-bottom: 82px solid var(--z-gold);
  border-left: 12px solid transparent;
  border-right: 12px solid transparent;
  height: 0;
  left: 5px;
  position: absolute;
  top: 0;
  width: 0;
}

.z-needle-tail {
  background: var(--z-navy);
  opacity: 0.5;
  bottom: 15px;
  left: 15px;
  position: absolute;
  top: 50%;
  width: 4px;
}

.z-needle-dot {
  background: var(--z-surface);
  border: 5px solid var(--z-gold);
  border-radius: 50%;
  height: 24px;
  left: calc(50% - 12px);
  position: absolute;
  top: calc(50% - 12px);
  width: 24px;
  z-index: 4;
}

/* Marca fija que indica hacia dónde apunta el teléfono */
.z-forward {
  position: absolute;
  top: -10px;
  left: calc(50% - 7px);
  border-left: 7px solid transparent;
  border-right: 7px solid transparent;
  border-top: 10px solid var(--z-ink);
  z-index: 5;
}

.z-direction-copy {
  text-align: center;
}

.z-direction-copy .z-eyebrow {
  color: var(--z-gold-text);
}

.z-direction-copy h1 {
  font-family: var(--font-serif);
  font-size: clamp(1.9rem, 8vw, 2.8rem);
  font-weight: 400;
  letter-spacing: -0.04em;
  margin: 8px 0 8px;
}

.z-direction-copy p {
  color: var(--z-muted);
  font-size: 0.9rem;
  line-height: 1.6;
  margin: 0 auto;
  max-width: 430px;
}

.z-direction-copy .z-hold {
  font-size: 0.8rem;
  margin-top: 6px;
}

.z-direction-copy p :deep(b) {
  color: var(--z-ink);
  font-weight: 600;
}

.z-bearing {
  align-items: baseline;
  display: flex;
  gap: 8px;
  justify-content: center;
  margin: 16px 0;
}

.z-bearing strong {
  font-size: 2.1rem;
  font-weight: 400;
}

.z-bearing span {
  color: var(--z-muted);
  font-size: 0.8rem;
}

.z-guide {
  align-items: center;
  background: var(--z-surface-soft);
  border-radius: 12px;
  display: inline-flex;
  gap: 8px;
  font-size: 0.9rem;
  margin-bottom: 14px;
  padding: 10px 14px;
}

.z-guide.ok {
  background: var(--z-gold-soft);
  color: var(--z-gold-text);
  font-weight: 600;
}

.z-actions {
  display: flex;
  justify-content: center;
}

.z-status {
  align-items: center;
  color: var(--z-muted);
  display: flex;
  font-size: 0.78rem;
  gap: 6px;
  justify-content: center;
  margin-top: 12px;
}

.z-truenorth {
  color: var(--z-muted);
  font-size: 0.72rem;
  margin-top: 4px;
  text-align: center;
}

@media (min-width: 760px) {
  .z-truenorth {
    text-align: start;
  }
}

.z-status.warn {
  color: var(--z-danger);
}

.z-disclaimer {
  font-size: 0.72rem !important;
  margin-top: 14px !important;
}

@media (min-width: 760px) {
  .z-mizraj-layout {
    gap: 28px;
    grid-template-columns: minmax(280px, 0.9fr) minmax(280px, 1.1fr);
    padding: 10px 0;
  }
  .z-compass-wrap {
    min-height: 390px;
  }
  .z-compass {
    height: 330px;
    width: 330px;
  }
  .z-direction-copy {
    text-align: start;
  }
  .z-direction-copy p {
    margin: 0;
  }
  .z-bearing,
  .z-actions,
  .z-status {
    justify-content: flex-start;
  }
}
</style>
