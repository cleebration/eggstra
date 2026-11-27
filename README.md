# eggstra

Frühstücks-Wortspiele rund ums Ei. Vite + React, Deployment über Vercel.

## Entwicklung
```bash
npm install
npm run dev      # lokaler Dev-Server
npm run build    # Produktions-Build nach dist/
npm run preview  # Build lokal ansehen
```

## Struktur
- `src/data.js` – **zentrale Inhaltsquelle**: Marke, die 10 Sprüche, Shop-Konfiguration.
- `src/components/` – Bausteine (Nav, Hero, Sprüche, Shop, Newsletter, Footer, Logo).
- `public/impressum.html`, `public/datenschutz.html` – eigenständige Rechtsseiten (österr. Recht).
- `public/logo.svg`, `public/favicon.svg` – Marke.
- `index.html` – reiner Vite-Einstieg (kein Inhalt/CSS).
- `vercel.json` – SPA-Fallback; statische Dateien werden zuvor direkt ausgeliefert.

## Spiele (/spiele)
- `/spiele` Übersicht · `/spiele/eggon` Mein Eggon (Tamagotchi) · `/spiele/memory` · `/spiele/rette-eggon` ·
  `/spiele/rhythmus` · `/spiele/faules-ei` (+ `/druck` = Druckbogen 63 × 88 mm).
- Code in `src/spiele/`, Figuren in `src/components/Eggon.jsx` und `Speggi.jsx`.
- Egg-Wörter und Song-Einstellung in `src/data.js` (`eggwoerter`, `song`).
- Eigener Song: Datei als `public/song.mp3` hochladen, in `data.js` `song.src: '/song.mp3'` + `bpm` setzen.
- Offline: `vite.config.js` erzeugt beim Build `dist/sw.js` aus `sw-vorlage.js` (Service Worker);
  `public/manifest.webmanifest` macht die Seite installierbar („Zum Home-Bildschirm“).
- Spielstände liegen nur im Browser (localStorage), kein Server.
- Ausbaustufe (Auftrag 446) für Memory, Rette Eggon, Eier-Rhythmus: Tagesaufgabe für alle gleich
  (Seed aus dem Datum, Tageswechsel Mitternacht Wiener Zeit), Serie/Statistik (localStorage `eggstra-*-tag`),
  Teilen-Text, DE/EN (Cookie `cleeb_lang`, Knopf im Spielkopf), Fußzeile. Logik in `src/spiele/tag.js`,
  Bausteine in `src/spiele/Tagesaufgabe.jsx`. Tests: `npm test` (node --test, ohne Abhängigkeiten).

## Shop scharf schalten
In `src/data.js` unter `shop`:
- `live: false` → „kommt bald"-Vorschau ohne Verkauf (nicht-gewerblich).
- `live: true` + `url: '...'` → Button zum Spreadshop.
  **Achtung:** Erst aktivieren, wenn der Verkauf rechtlich geklärt ist – dann muss das
  Impressum auf gewerblich umgestellt werden (Gewerbe/GISA/ggf. UID, EU-OS-Plattform).

## Sprache
Seite auf Deutsch – der Wortwitz funktioniert nur hier. Die drei Spiele mit Tagesaufgabe lassen sich
zusätzlich auf Englisch bedienen (Egg-Wörter bleiben deutsch).
