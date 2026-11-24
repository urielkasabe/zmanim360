import { createApp } from 'vue';
import { Capacitor } from '@capacitor/core';
import App from './App.vue';
import { loadSettings } from './lib/settings.js';
import './styles.css';

async function boot() {
  await loadSettings();
  createApp(App).mount('#app');

  // En la web se usa el service worker para funcionar sin conexión.
  // En la app nativa los archivos ya están empaquetados, no hace falta.
  if (!Capacitor.isNativePlatform()) {
    import('virtual:pwa-register')
      .then(({ registerSW }) => registerSW({ immediate: true }))
      .catch(() => {});
  }
}

boot();
