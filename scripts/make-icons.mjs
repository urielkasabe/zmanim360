// Logo de Zmanim 360: letra ז dorada (fuente David Libre Medium, licencia SIL OFL)
// sobre el azul de la app. Genera:
//   - src/components/brandGlyph.js  → trazo vectorial de la ז para el logo dentro de la app
//   - assets/*.png                  → fuentes para `npx capacitor-assets generate` (Android/iOS)
//   - public/icons/*.png            → íconos web (PWA, iPhone en Safari, pestaña)
//
//   node scripts/make-icons.mjs
//   npx capacitor-assets generate --android --ios
import opentype from 'opentype.js';
import sharp from 'sharp';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const NAVY = '#123a50';
const GOLD = '#e7c880';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const font = opentype.loadSync(here('../assets/brand/DavidLibre-Medium.ttf'));

/** Trazo de la ז escalado para que mida `height` y quede centrado en un cuadrado de lado `box`. */
function glyphPath(box, height) {
  const p = font.getPath('ז', 0, 0, 1000);
  const bb = p.getBoundingBox();
  const s = height / (bb.y2 - bb.y1);
  const tx = box / 2 - ((bb.x1 + bb.x2) / 2) * s;
  const ty = box / 2 - ((bb.y1 + bb.y2) / 2) * s;
  const scaled = font.getPath('ז', tx / s, 0, 1000); // desplazamiento horizontal en unidades de la fuente
  // Aplicar escala y desplazamiento vertical a mano para obtener coordenadas finales.
  const cmds = scaled.commands.map((c) => {
    const m = { ...c };
    for (const k of ['x', 'y', 'x1', 'y1', 'x2', 'y2']) {
      if (m[k] === undefined) continue;
      m[k] = k.startsWith('x') ? m[k] * s : m[k] * s + ty;
    }
    return m;
  });
  const out = new opentype.Path();
  out.commands = cmds;
  return out.toPathData(2);
}

const svg = ({ size, letter, background = true }) => `
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  ${background ? `<rect width="${size}" height="${size}" fill="${NAVY}"/>` : ''}
  <path d="${glyphPath(size, size * letter)}" fill="${GOLD}"/>
</svg>`;

// 1) Logo dentro de la app (viewBox 0 0 100 100).
writeFileSync(
  here('../src/components/brandGlyph.js'),
  `// Generado por scripts/make-icons.mjs — letra ז de David Libre Medium (SIL OFL).\n` +
    `export const BRAND_GLYPH = ${JSON.stringify(glyphPath(100, 56))};\n`
);

// 2) Fuentes para Android/iOS.
mkdirSync(here('../assets'), { recursive: true });
const png = (s, file, size) => sharp(Buffer.from(s)).resize(size, size).png().toFile(here(`../assets/${file}`));
await png(svg({ size: 1024, letter: 0.5 }), 'icon-only.png', 1024);
// Ícono adaptativo de Android: sólo el 66 % central es siempre visible.
await png(svg({ size: 1024, letter: 0.34, background: false }), 'icon-foreground.png', 1024);
await png(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"><rect width="1024" height="1024" fill="${NAVY}"/></svg>`, 'icon-background.png', 1024);
await png(svg({ size: 2732, letter: 0.14 }), 'splash.png', 2732);
await png(svg({ size: 2732, letter: 0.14 }), 'splash-dark.png', 2732);
await png(svg({ size: 1024, letter: 0.5 }), 'play-store-icon-512.png', 512);

// 3) Íconos web.
const full = Buffer.from(svg({ size: 1024, letter: 0.5 }));
const pub = (f) => here(`../public/icons/${f}`);
await sharp(full).resize(192, 192).png().toFile(pub('icon-192.png'));
await sharp(full).resize(512, 512).png().toFile(pub('icon-512.png'));
await sharp(full).resize(180, 180).png().toFile(pub('apple-touch-icon.png'));
await sharp(full).resize(48, 48).png().toFile(pub('favicon-48.png'));

// 4) Ícono de notificaciones de Android: la misma ז como silueta blanca (Android la tiñe).
writeFileSync(
  here('../android/app/src/main/res/drawable/ic_stat_zmanim.xml'),
  `<?xml version="1.0" encoding="utf-8"?>
<!-- Generado por scripts/make-icons.mjs: letra ז de David Libre Medium (SIL OFL), igual que el logo. -->
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#FFFFFFFF"
        android:pathData="${glyphPath(24, 19)}" />
</vector>
`
);

// 5) Imagen grande a color dentro de la notificación (ז dorada sobre azul).
mkdirSync(here('../android/app/src/main/res/drawable-nodpi'), { recursive: true });
await sharp(full).resize(256, 256).png().toFile(here('../android/app/src/main/res/drawable-nodpi/ic_notification_large.png'));

console.log('Logo e íconos generados.');
