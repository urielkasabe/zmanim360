import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { VitePWA } from 'vite-plugin-pwa';
import basicSsl from '@vitejs/plugin-basic-ssl';
import { readFileSync } from 'node:fs';

// `npm run dev:phone` → HTTPS con certificado autofirmado, para probar en un teléfono
// por Wi-Fi (GPS y brújula sólo funcionan en una conexión segura).
const phoneMode = process.env.PHONE === '1';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  build: {
    target: ['es2020', 'safari14', 'chrome87'],
  },
  server: phoneMode ? { host: true, port: 5174 } : undefined,
  plugins: [
    ...(phoneMode ? [basicSsl()] : []),
    vue(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: null, // se registra manualmente sólo en la web (ver src/main.js)
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webmanifest,txt}'],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
      },
      manifest: {
        name: 'Zmanim 360',
        short_name: 'Zmanim 360',
        description: 'Horarios de tefilá, calendario hebreo y dirección hacia Ierushalaim.',
        lang: 'es',
        theme_color: '#123a50',
        background_color: '#fbfaf6',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
});
