// Tagwerk – kleine Helfer für „Faules Ei“ und „Mein Eggon“ (Auftrag 446):
// Wiener Datum, Zufall mit Samen (für alle gleich), Serien/Statistik, Sprache, Teilen.
// Bewusst ohne DOM-Abhängigkeit beim Import, damit `node --test` das Modul laden kann.
// Keine Analyse, keine Anfragen nach außen.

const ZONE = 'Europe/Vienna'
const TAG_MS = 24 * 3600 * 1000

// Datum in Wien als 'YYYY-MM-DD' – für alle Spielenden derselbe Tag.
export function wienDatum(jetzt = new Date()) {
  const teile = new Intl.DateTimeFormat('en-CA', { timeZone: ZONE, year: 'numeric', month: '2-digit', day: '2-digit' })
    .formatToParts(jetzt)
    .reduce((o, p) => ((o[p.type] = p.value), o), {})
  return `${teile.year}-${teile.month}-${teile.day}`
}

// Tage zwischen zwei 'YYYY-MM-DD' (b - a)
export function tageZwischen(a, b) {
  return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / TAG_MS)
}

export function datumPlus(datum, tage) {
  return new Date(Date.parse(datum + 'T00:00:00Z') + tage * TAG_MS).toISOString().slice(0, 10)
}

// Anzeige: 27.11.2026 (de) bzw. 2026-11-27 (en)
export function datumAnzeige(datum, sprache = 'de') {
  if (sprache === 'en') return datum
  const [j, m, t] = datum.split('-')
  return `${t}.${m}.${j}`
}

// FNV-1a – aus Text einen 32-bit-Samen
export function samen(text) {
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

// mulberry32 – kleiner, reproduzierbarer Zufall (liefert 0 ≤ x < 1)
export function zufallMitSamen(s) {
  let a = s >>> 0
  return function () {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function mischenMit(arr, zufall) {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(zufall() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// ---------- Serie & Statistik ----------
export function leereStatistik() {
  return { tage: 0, erfolge: 0, serie: 0, besteSerie: 0, letzterTag: null, letzterErfolgTag: null }
}

// Trägt das Ergebnis eines Tages ein. Pro Tag zählt nur der erste Eintrag.
// Serie = aufeinanderfolgende Tage mit `erfolg`. Ein Tag ohne Erfolg beendet die Serie.
export function tagEintragen(stat, datum, erfolg = true) {
  const s = { ...leereStatistik(), ...(stat || {}) }
  if (s.letzterTag === datum || s.letzterErfolgTag === datum) return s
  if (s.letzterTag && tageZwischen(s.letzterTag, datum) < 0) return s // Uhr zurückgedreht
  const n = { ...s, tage: s.tage + 1, letzterTag: datum }
  if (erfolg) {
    const gestern = s.letzterErfolgTag && tageZwischen(s.letzterErfolgTag, datum) === 1
    n.serie = gestern ? s.serie + 1 : 1
    n.erfolge = s.erfolge + 1
    n.letzterErfolgTag = datum
    n.besteSerie = Math.max(s.besteSerie, n.serie)
  } else {
    n.serie = 0
  }
  return n
}

// Serie, wie sie heute angezeigt wird (0, wenn gestern ausgelassen wurde)
export function aktuelleSerie(stat, heute) {
  if (!stat || !stat.letzterErfolgTag || !stat.serie) return 0
  const d = tageZwischen(stat.letzterErfolgTag, heute)
  return d === 0 || d === 1 ? stat.serie : 0
}

export function heuteErledigt(stat, heute) {
  return !!stat && stat.letzterTag === heute
}

// ---------- Sprache ----------
// ?lang=en|de hat Vorrang, dann Cookie cleeb_lang, sonst Deutsch.
export function spracheErmitteln(suche = '', cookie = '') {
  const p = new URLSearchParams(suche || '').get('lang')
  if (p) return p.toLowerCase().startsWith('en') ? 'en' : 'de'
  const m = /(?:^|;\s*)cleeb_lang=([^;]*)/.exec(cookie || '')
  if (m && decodeURIComponent(m[1]).toLowerCase().startsWith('en')) return 'en'
  return 'de'
}

export function spracheImBrowser() {
  try {
    return spracheErmitteln(window.location.search, document.cookie)
  } catch {
    return 'de'
  }
}

// Sprache umschalten: nur die Adresse (?lang=) ändern, kein Cookie setzen.
export function spracheSetzen(sprache) {
  try {
    const u = new URL(window.location.href)
    u.searchParams.set('lang', sprache)
    window.history.replaceState(null, '', u.pathname + u.search + u.hash)
    document.documentElement.lang = sprache
  } catch {
    /* egal */
  }
}

// ---------- Speichern (ausfallsicher) ----------
export function liesSicher(key, fallback, speicher) {
  try {
    const st = speicher || window.localStorage
    const v = st.getItem(key)
    return v == null ? fallback : JSON.parse(v)
  } catch {
    return fallback
  }
}

export function schreibSicher(key, wert, speicher) {
  try {
    const st = speicher || window.localStorage
    st.setItem(key, JSON.stringify(wert))
    return true
  } catch {
    return false
  }
}

// ---------- Teilen ----------
// Gibt 'geteilt' | 'kopiert' | 'abgebrochen' | 'fehler' zurück.
export async function teilen(text, nav = typeof navigator !== 'undefined' ? navigator : null) {
  if (nav && typeof nav.share === 'function') {
    try {
      await nav.share({ text })
      return 'geteilt'
    } catch (e) {
      if (e && e.name === 'AbortError') return 'abgebrochen'
      // sonst: weiter mit Zwischenablage
    }
  }
  if (nav && nav.clipboard && typeof nav.clipboard.writeText === 'function') {
    try {
      await nav.clipboard.writeText(text)
      return 'kopiert'
    } catch {
      /* weiter */
    }
  }
  return 'fehler'
}
