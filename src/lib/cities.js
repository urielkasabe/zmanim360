// Ciudades disponibles para selección manual.
// il = true → se usa el calendario de Israel (un solo día de Iom Tov).
export const CITIES = [
  { id: 'jerusalem', name: 'Ierushalaim', country: 'Israel', lat: 31.7683, lng: 35.2137, tz: 'Asia/Jerusalem', il: true },
  { id: 'tel-aviv', name: 'Tel Aviv', country: 'Israel', lat: 32.0853, lng: 34.7818, tz: 'Asia/Jerusalem', il: true },
  { id: 'haifa', name: 'Haifa', country: 'Israel', lat: 32.794, lng: 34.9896, tz: 'Asia/Jerusalem', il: true },
  { id: 'beer-sheva', name: 'Beer Sheva', country: 'Israel', lat: 31.252, lng: 34.7915, tz: 'Asia/Jerusalem', il: true },
  { id: 'bnei-brak', name: 'Bnei Brak', country: 'Israel', lat: 32.0807, lng: 34.8338, tz: 'Asia/Jerusalem', il: true },

  { id: 'buenos-aires', name: 'Buenos Aires', country: 'Argentina', lat: -34.6037, lng: -58.3816, tz: 'America/Argentina/Buenos_Aires' },
  { id: 'cordoba-ar', name: 'Córdoba', country: 'Argentina', lat: -31.4201, lng: -64.1888, tz: 'America/Argentina/Cordoba' },
  { id: 'rosario', name: 'Rosario', country: 'Argentina', lat: -32.9442, lng: -60.6505, tz: 'America/Argentina/Buenos_Aires' },
  { id: 'santa-fe', name: 'Santa Fe', country: 'Argentina', lat: -31.6258, lng: -60.6985, tz: 'America/Argentina/Buenos_Aires' },
  { id: 'mar-del-plata', name: 'Mar del Plata', country: 'Argentina', lat: -38.0055, lng: -57.5426, tz: 'America/Argentina/Buenos_Aires' },
  { id: 'mendoza', name: 'Mendoza', country: 'Argentina', lat: -32.8895, lng: -68.8458, tz: 'America/Argentina/Mendoza' },
  { id: 'tucuman', name: 'Tucumán', country: 'Argentina', lat: -26.8083, lng: -65.2176, tz: 'America/Argentina/Tucuman' },
  { id: 'bariloche', name: 'Bariloche', country: 'Argentina', lat: -41.1335, lng: -71.3103, tz: 'America/Argentina/Salta' },
  { id: 'montevideo', name: 'Montevideo', country: 'Uruguay', lat: -34.9011, lng: -56.1645, tz: 'America/Montevideo' },
  { id: 'punta-del-este', name: 'Punta del Este', country: 'Uruguay', lat: -34.9625, lng: -54.9467, tz: 'America/Montevideo' },
  { id: 'santiago', name: 'Santiago', country: 'Chile', lat: -33.4489, lng: -70.6693, tz: 'America/Santiago' },
  { id: 'sao-paulo', name: 'São Paulo', country: 'Brasil', lat: -23.5505, lng: -46.6333, tz: 'America/Sao_Paulo' },
  { id: 'rio', name: 'Río de Janeiro', country: 'Brasil', lat: -22.9068, lng: -43.1729, tz: 'America/Sao_Paulo' },
  { id: 'lima', name: 'Lima', country: 'Perú', lat: -12.0464, lng: -77.0428, tz: 'America/Lima' },
  { id: 'bogota', name: 'Bogotá', country: 'Colombia', lat: 4.711, lng: -74.0721, tz: 'America/Bogota' },
  { id: 'caracas', name: 'Caracas', country: 'Venezuela', lat: 10.4806, lng: -66.9036, tz: 'America/Caracas' },
  { id: 'panama', name: 'Ciudad de Panamá', country: 'Panamá', lat: 8.9824, lng: -79.5199, tz: 'America/Panama' },
  { id: 'mexico', name: 'Ciudad de México', country: 'México', lat: 19.4326, lng: -99.1332, tz: 'America/Mexico_City' },

  { id: 'miami', name: 'Miami', country: 'Estados Unidos', lat: 25.7617, lng: -80.1918, tz: 'America/New_York' },
  { id: 'new-york', name: 'Nueva York', country: 'Estados Unidos', lat: 40.7128, lng: -74.006, tz: 'America/New_York' },
  { id: 'los-angeles', name: 'Los Ángeles', country: 'Estados Unidos', lat: 34.0522, lng: -118.2437, tz: 'America/Los_Angeles' },
  { id: 'chicago', name: 'Chicago', country: 'Estados Unidos', lat: 41.8781, lng: -87.6298, tz: 'America/Chicago' },
  { id: 'toronto', name: 'Toronto', country: 'Canadá', lat: 43.6532, lng: -79.3832, tz: 'America/Toronto' },
  { id: 'montreal', name: 'Montreal', country: 'Canadá', lat: 45.5017, lng: -73.5673, tz: 'America/Toronto' },

  { id: 'madrid', name: 'Madrid', country: 'España', lat: 40.4168, lng: -3.7038, tz: 'Europe/Madrid' },
  { id: 'barcelona', name: 'Barcelona', country: 'España', lat: 41.3874, lng: 2.1686, tz: 'Europe/Madrid' },
  { id: 'paris', name: 'París', country: 'Francia', lat: 48.8566, lng: 2.3522, tz: 'Europe/Paris' },
  { id: 'london', name: 'Londres', country: 'Reino Unido', lat: 51.5074, lng: -0.1278, tz: 'Europe/London' },
  { id: 'roma', name: 'Roma', country: 'Italia', lat: 41.9028, lng: 12.4964, tz: 'Europe/Rome' },
  { id: 'milano', name: 'Milán', country: 'Italia', lat: 45.4642, lng: 9.19, tz: 'Europe/Rome' },
  { id: 'napoles', name: 'Nápoles', country: 'Italia', lat: 40.8518, lng: 14.2681, tz: 'Europe/Rome' },
  { id: 'amsterdam', name: 'Ámsterdam', country: 'Países Bajos', lat: 52.3676, lng: 4.9041, tz: 'Europe/Amsterdam' },
  { id: 'berlin', name: 'Berlín', country: 'Alemania', lat: 52.52, lng: 13.405, tz: 'Europe/Berlin' },
  { id: 'moscu', name: 'Moscú', country: 'Rusia', lat: 55.7558, lng: 37.6173, tz: 'Europe/Moscow' },
  { id: 'johannesburg', name: 'Johannesburgo', country: 'Sudáfrica', lat: -26.2041, lng: 28.0473, tz: 'Africa/Johannesburg' },
  { id: 'sydney', name: 'Sídney', country: 'Australia', lat: -33.8688, lng: 151.2093, tz: 'Australia/Sydney' },
  { id: 'melbourne', name: 'Melbourne', country: 'Australia', lat: -37.8136, lng: 144.9631, tz: 'Australia/Melbourne' },
];

export const DEFAULT_CITY_ID = 'buenos-aires';

// Nombres en inglés y hebreo (el nombre en español es `name`).
const CITY_NAMES = {
  jerusalem: ['Jerusalem', 'ירושלים'],
  'tel-aviv': ['Tel Aviv', 'תל אביב'],
  haifa: ['Haifa', 'חיפה'],
  'beer-sheva': ["Be'er Sheva", 'באר שבע'],
  'bnei-brak': ['Bnei Brak', 'בני ברק'],
  'buenos-aires': ['Buenos Aires', 'בואנוס איירס'],
  'cordoba-ar': ['Córdoba', 'קורדובה'],
  rosario: ['Rosario', 'רוסאריו'],
  'santa-fe': ['Santa Fe', 'סנטה פה'],
  'mar-del-plata': ['Mar del Plata', 'מאר דל פלטה'],
  mendoza: ['Mendoza', 'מנדוסה'],
  tucuman: ['Tucumán', 'טוקומאן'],
  bariloche: ['Bariloche', 'ברילוצ׳ה'],
  montevideo: ['Montevideo', 'מונטווידאו'],
  'punta-del-este': ['Punta del Este', 'פונטה דל אסטה'],
  santiago: ['Santiago', 'סנטיאגו'],
  'sao-paulo': ['São Paulo', 'סאו פאולו'],
  rio: ['Rio de Janeiro', 'ריו דה ז׳ניירו'],
  lima: ['Lima', 'לימה'],
  bogota: ['Bogotá', 'בוגוטה'],
  caracas: ['Caracas', 'קרקס'],
  panama: ['Panama City', 'פנמה סיטי'],
  mexico: ['Mexico City', 'מקסיקו סיטי'],
  miami: ['Miami', 'מיאמי'],
  'new-york': ['New York', 'ניו יורק'],
  'los-angeles': ['Los Angeles', 'לוס אנג׳לס'],
  chicago: ['Chicago', 'שיקגו'],
  toronto: ['Toronto', 'טורונטו'],
  montreal: ['Montreal', 'מונטריאול'],
  madrid: ['Madrid', 'מדריד'],
  barcelona: ['Barcelona', 'ברצלונה'],
  paris: ['Paris', 'פריז'],
  london: ['London', 'לונדון'],
  roma: ['Rome', 'רומא'],
  milano: ['Milan', 'מילאנו'],
  napoles: ['Naples', 'נאפולי'],
  amsterdam: ['Amsterdam', 'אמסטרדם'],
  berlin: ['Berlin', 'ברלין'],
  moscu: ['Moscow', 'מוסקבה'],
  johannesburg: ['Johannesburg', 'יוהנסבורג'],
  sydney: ['Sydney', 'סידני'],
  melbourne: ['Melbourne', 'מלבורן'],
};

const COUNTRY_NAMES = {
  Israel: ['Israel', 'ישראל'],
  Argentina: ['Argentina', 'ארגנטינה'],
  Uruguay: ['Uruguay', 'אורוגוואי'],
  Chile: ['Chile', 'צ׳ילה'],
  Brasil: ['Brazil', 'ברזיל'],
  Perú: ['Peru', 'פרו'],
  Colombia: ['Colombia', 'קולומביה'],
  Venezuela: ['Venezuela', 'ונצואלה'],
  Panamá: ['Panama', 'פנמה'],
  México: ['Mexico', 'מקסיקו'],
  'Estados Unidos': ['United States', 'ארצות הברית'],
  Canadá: ['Canada', 'קנדה'],
  España: ['Spain', 'ספרד'],
  Francia: ['France', 'צרפת'],
  'Reino Unido': ['United Kingdom', 'בריטניה'],
  Italia: ['Italy', 'איטליה'],
  'Países Bajos': ['Netherlands', 'הולנד'],
  Alemania: ['Germany', 'גרמניה'],
  Rusia: ['Russia', 'רוסיה'],
  Sudáfrica: ['South Africa', 'דרום אפריקה'],
  Australia: ['Australia', 'אוסטרליה'],
};

const idx = { es: -1, en: 0, he: 1 };

/** Nombre de la ciudad en el idioma pedido. */
export function cityName(cityOrId, lang = 'es') {
  const c = typeof cityOrId === 'string' ? cityById(cityOrId) : cityOrId;
  if (!c) return '';
  const names = CITY_NAMES[c.id];
  return lang !== 'es' && names ? names[idx[lang]] : c.name;
}

/** Nombre del país (recibe el nombre en español) en el idioma pedido. */
export function countryName(esName, lang = 'es') {
  const names = COUNTRY_NAMES[esName];
  return lang !== 'es' && names ? names[idx[lang]] : esName;
}

/** Texto con todos los nombres, para buscar en cualquier idioma. */
export function searchText(c) {
  const n = CITY_NAMES[c.id] || [];
  const k = COUNTRY_NAMES[c.country] || [];
  return [c.name, c.country, ...n, ...k, c.id === 'jerusalem' ? 'Jerusalén Yerushalayim' : ''].join(' ');
}

export function cityById(id) {
  return CITIES.find((c) => c.id === id) || null;
}

export function cityToLocation(city) {
  return {
    source: 'manual',
    cityId: city.id,
    name: city.name,
    country: city.country,
    lat: city.lat,
    lng: city.lng,
    tz: city.tz,
    il: !!city.il,
  };
}

// Distancia aproximada en km (haversine).
export function distanceKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export function nearestCity(lat, lng) {
  let best = null;
  let bestD = Infinity;
  for (const c of CITIES) {
    const d = distanceKm(lat, lng, c.lat, c.lng);
    if (d < bestD) {
      bestD = d;
      best = c;
    }
  }
  return { city: best, km: bestD };
}

// Aproximación del territorio de Israel para decidir el calendario de Iom Tov.
export function isInIsrael(lat, lng) {
  return lat > 29.45 && lat < 33.35 && lng > 34.2 && lng < 35.9;
}
