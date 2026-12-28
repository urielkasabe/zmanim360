# Zmanim 360

**Tus rezos, tus fechas, tu dirección.**
A Jewish daily-life app for Android and iPhone: halachic prayer times (zmanim), the Hebrew calendar, Shabbat and holidays, and the direction of prayer toward Jerusalem — in Spanish, English and Hebrew.

Everything is calculated **on the phone**: the app works offline, needs no server, and the user's location never leaves the device.

![Today, Calendar and Mizrach screens, and the Today screen in Hebrew with the dark theme](docs/screenshots.png)

> ⚠️ The halachic calculation profiles and the direction-of-prayer rules must be reviewed by a rabbinic advisor before public release.

---

## Features

| Screen | What it does |
|---|---|
| **Hoy / Today** | Next prayer with countdown, Hebrew and Gregorian date (the Hebrew date changes at nightfall), the day's holidays, Shajrit / Minjá / Arvit windows, the coming Shabbat (parashá, candle lighting, havdalá) and the full list of zmanim. Browse previous/next days. |
| **Calendario / Calendar** | Month grid with Hebrew day numbers, holidays, fasts, Rosh Jodesh, parashá, Omer; day details; upcoming dates. Israel and diaspora calendars. |
| **Mizraj / Mizrach** | Compass to Jerusalem using the phone's magnetometer, corrected to true north (World Magnetic Model 2025). Bearing in degrees, distance and turn guidance. |
| **Ajustes / Settings** | Current and home location, calculation method, candle-lighting minutes, end-of-Shabbat criterion, prayer-direction criterion, reminders (alarm-style, any phone ringtone on Android), 12/24 h, theme, language. |

**Calculation methods:** GRA, Magen Avraham, Rabenu Tam (tzet 72 min), Rav Ovadia Yosef (preliminary, proportional minutes). All at sea level.

**Direction of prayer:**
- Outside Israel: toward Eretz Israel by the map (constant-bearing / rhumb line) direction; optional shortest route (great circle).
- In Israel: directly toward Jerusalem.
- In Jerusalem: toward Har HaBayit / the Kodesh HaKodashim.

**Locations:** GPS, or search among **36,347 places** worldwide (offline), including all Israeli localities and communities in Judea and Samaria.

**Languages:** Spanish, English, Hebrew (full right-to-left layout). Chosen automatically from the phone's language on first launch.

---

## Tech stack

- [Vue 3](https://vuejs.org) + [Vite](https://vitejs.dev) — the app's interface
- [Capacitor 8](https://capacitorjs.com) — packages the web app as native Android and iOS apps
- [@hebcal/core](https://github.com/hebcal/hebcal-es6) — zmanim, Hebrew calendar, holidays, parashá
- [magvar](https://github.com/dpyeates/magvar) — magnetic declination (WMM 2025)
- Capacitor plugins: geolocation, local notifications, preferences, status bar, app
- A small custom Android plugin (`ZmanimAlarmPlugin`) for alarm-style reminders

---

## Project structure

```
src/
├── main.js                 App entry point
├── App.vue                 Frame: top bar, tabs, theme, language, notifications scheduling
├── styles.css              Colors (light/dark), shared styles
├── lib/                    Logic (no UI)
│   ├── zmanim.js           Zmanim engine and calculation methods
│   ├── calendar.js         Hebrew dates, holidays, Shabbat, Spanish holiday names
│   ├── mizraj.js           Direction to Jerusalem + magnetic declination
│   ├── time.js             Time zones and date/time formatting
│   ├── location.js         GPS and place names
│   ├── cities.js           41 featured cities (with es/en/he names)
│   ├── worldCities.js      Worldwide city list (loaded on demand)
│   ├── reminders.js        Decides which reminders apply (quiet on Shabbat/Yom Tov)
│   ├── notifications.js    Schedules them on the phone (prayers 7 days, candles 14)
│   ├── alarm.js            Alarm-style reminder channel (Android)
│   ├── settings.js         Saved preferences + first-launch language detection
│   └── state.js            Shared UI state (tab, clock, toast)
├── i18n/                   Translations: es.js, en.js, he.js, index.js (t() function)
└── components/             Screens and UI pieces (Today, Calendar, Mizraj, Settings, …)

public/
├── data/cities.txt         Offline city list (generated, see below)
└── icons/                  Web icons

android/                    Native Android project (Capacitor)
└── app/src/main/java/com/zmanim/app/ZmanimAlarmPlugin.java   Custom alarm plugin

ios/                        Native iOS project (Capacitor; build on a Mac)

scripts/
├── make-icons.mjs          Generates every icon/splash from the logo
├── build-cities.mjs        Builds public/data/cities.txt from GeoNames
└── dev-phone.mjs           HTTPS dev server for testing on a phone over Wi-Fi

assets/                     Icon sources + logo font (David Libre, SIL OFL)
```

Rule of thumb: **`src/lib/` calculates, `src/components/` displays.** A wrong time → look in `lib/`. Something looks wrong → look in `components/`. A wrong word → `src/i18n/`.

---

## Getting started

Requirements: [Node.js](https://nodejs.org) 20+ (developed with 22).

```bash
npm install
npm run dev          # http://localhost:5173
```

### Automatic tests

```bash
npm test             # zmanim, reminders, direction of prayer, languages
```

### Test on a phone over Wi-Fi (HTTPS, needed for GPS and compass)

```bash
npm run dev:phone    # prints https://<your-pc-ip>:5174
```

Open the printed address on the phone (same Wi-Fi) and accept the self-signed certificate warning.

### Android

Requirements: Android Studio 2025.2.1 or newer (includes the JDK and Android SDK) and Node 22+. The app targets Android 16 (API 36) and runs on Android 7 or newer.

```bash
npm run build
npx cap sync android
npx cap open android        # then Run ▶ in Android Studio
```

Or from the command line (debug APK in `android/app/build/outputs/apk/debug/`):

```bash
cd android && ./gradlew assembleDebug
```

### iOS (requires a Mac)

Requirements: Xcode and CocoaPods.

```bash
npm run build
npx cap sync ios
npx cap open ios            # choose a signing team, then Run ▶
```

---

## Common changes

| I want to… | Where |
|---|---|
| Change a zman (degrees, minutes) | `src/lib/zmanim.js` — the row in the method's `rows` |
| Add a calculation method | `METHOD_IDS` + a new block in `computeZmanim` (`zmanim.js`) + `methods.*` texts in `src/i18n/*.js` |
| Change when a prayer card starts/ends | `prayers` in `computeZmanim` |
| Change or add a text | `src/i18n/es.js`, `en.js`, `he.js` (same key in all three) |
| Add a language | New `src/i18n/xx.js` + add it to `LANGUAGES` in `src/i18n/index.js` |
| Add a featured city | `CITIES` (+ names in `CITY_NAMES`) in `src/lib/cities.js` |
| Change the logo/icons | `scripts/make-icons.mjs`, then `npx capacitor-assets generate --android --ios` |
| Refresh the city list | `scripts/build-cities.mjs` (instructions inside) |
| Change the reminder sound/vibration defaults | `ZmanimAlarmPlugin.java` — **use a new channel ID**, Android doesn't update existing channels |

After changing anything, run `npm run build && npx cap sync` before building the native apps.

---

## Related repository

- Backend (Express, earlier version of the zmanim API): [urielkasabe/zmanim-backend](https://github.com/urielkasabe/zmanim-backend).
  The current app does **not** call it — all calculations run on the device. It is kept for future community features (synagogues, minyan times, events).

---

## Data sources and licenses

| Component | License | Notes |
|---|---|---|
| [@hebcal/core](https://github.com/hebcal/hebcal-es6) | GPL-2.0-or-later | **If the app is distributed, its source must be made available under a GPL-compatible license.** |
| City data from [GeoNames](https://www.geonames.org) | CC BY 4.0 | Attribution shown in Settings. |
| World Magnetic Model 2025 (NOAA/BGS) via [magvar](https://github.com/dpyeates/magvar) | Public domain / MIT | Valid 2025–2030; update the library before 2030. |
| Logo font [David Libre](https://fonts.google.com/specimen/David+Libre) | SIL Open Font License 1.1 | License in `assets/brand/OFL-DavidLibre.txt`. |
| [Lucide](https://lucide.dev) icons | ISC | |

The app's own code: all rights reserved by the author (no open-source license chosen yet).

---

## Status and roadmap

**Done:** the app described above, tested on Android (POCO X3 Pro) and on iPhone through Safari.

**Before publishing on Google Play:**
- Change the app ID from `com.zmanim.app` to `com.zmanim360.app` (permanent after the first upload)
- Release signing key + signed App Bundle
- Public privacy-policy page, store listing and screenshots
- Rabbinic review of the methods and direction rules; native-speaker review of English and Hebrew

**Later:** fast-day reminders, Daf Yomi, iOS native build, community features (backend), more languages.
