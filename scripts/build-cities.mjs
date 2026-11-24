// Construye public/data/cities.txt a partir de GeoNames (https://www.geonames.org, CC BY 4.0).
//
//   1. Descargar y descomprimir:
//        https://download.geonames.org/export/dump/cities15000.zip  (ciudades > 15.000 hab.)
//        https://download.geonames.org/export/dump/IL.zip           (todas las localidades de Israel)
//        https://download.geonames.org/export/dump/PS.zip           (Judea y Samaria: Efrat, Kiryat Arba…)
//   2. node scripts/build-cities.mjs <ruta/cities15000.txt> <ruta/IL.txt> <ruta/PS.txt>
//
// Formato de salida (texto, una ciudad por línea, separado por "|"):
//   primera línea: lista de zonas horarias separadas por "|"
//   luego:         id|nombre|nombreHebreo|país|lat|lng|índiceZonaHoraria|población|estado (sólo EE. UU.)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const [citiesFile, ...localFiles] = process.argv.slice(2);
if (!citiesFile || !localFiles.length) {
  console.error('Uso: node scripts/build-cities.mjs <cities15000.txt> <IL.txt> [PS.txt]');
  process.exit(1);
}

const HEBREW = /^[א-תװ-״"'׳״\s\-–]+$/;
const hebrewName = (alts) => (alts || '').split(',').find((a) => /[א-ת]/.test(a) && HEBREW.test(a)) || '';

// Localidades habitadas (sin barrios, ruinas ni lugares abandonados).
// STLMT = comunidades israelíes en Judea y Samaria.
const OK_CODES = new Set(['PPL', 'PPLA', 'PPLA2', 'PPLA3', 'PPLA4', 'PPLC', 'PPLG', 'PPLS', 'PPLF', 'PPLL', 'PPLR', 'STLMT']);

const rows = new Map();
function add(line, requireCode) {
  const c = line.split('\t');
  if (c.length < 18) return;
  const [id, name, , alts, lat, lng, fclass, fcode, cc] = c;
  const pop = Number(c[14]) || 0;
  const tz = c[17];
  if (fclass !== 'P' || !tz) return;
  if (requireCode && !OK_CODES.has(fcode)) return;
  if (rows.has(id)) return;
  rows.set(id, {
    id,
    name: name.replace(/\|/g, ' '),
    // Nombres hebreos sólo en Israel: fuera de Israel GeoNames mezcla grafías en ídish sin indicarlo.
    he: cc === 'IL' || cc === 'PS' ? hebrewName(alts).replace(/\|/g, ' ') : '',
    cc,
    lat: Number(lat).toFixed(4),
    lng: Number(lng).toFixed(4),
    tz,
    pop,
    // Estado para distinguir ciudades homónimas en EE. UU. (Lakewood, NJ / Lakewood, CO…)
    st: cc === 'US' ? c[10] : '',
  });
}

for (const line of readFileSync(citiesFile, 'utf8').split('\n')) add(line, false);
for (const f of localFiles) for (const line of readFileSync(f, 'utf8').split('\n')) add(line, true);

// Más pobladas primero: la búsqueda muestra primero las ciudades grandes.
const list = [...rows.values()].sort((a, b) => b.pop - a.pop);
const tzs = [...new Set(list.map((r) => r.tz))];
const tzIndex = new Map(tzs.map((t, i) => [t, i]));

const out =
  tzs.join('|') +
  '\n' +
  list.map((r) => [r.id, r.name, r.he, r.cc, r.lat, r.lng, tzIndex.get(r.tz), r.pop, r.st].join('|')).join('\n') +
  '\n';

const dir = fileURLToPath(new URL('../public/data/', import.meta.url));
mkdirSync(dir, { recursive: true });
writeFileSync(dir + 'cities.txt', out);
console.log(`${list.length} ciudades, ${tzs.length} zonas horarias, ${(out.length / 1024).toFixed(0)} KB`);
