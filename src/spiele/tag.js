// Ausbaustufe (Auftrag 446): Tagesaufgabe für alle gleich, Serie/Statistik, Teilen, DE/EN.
// Reine Funktionen ohne DOM und ohne React, damit sie mit `node --test` prüfbar sind.
// Spielmechanik bleibt in den Spiel-Dateien unverändert – hier kommt nur der Zufall (Seed) her.

export const LINK = 'https://eggstra.at/spiele'

// ---------- Datum (Wiener Zeit) ----------
// Tageswechsel um Mitternacht in Wien – für alle gleich, egal wo das Gerät steht.
export function heuteWien(d = new Date()) {
  try {
    const t = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Vienna', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d)
    if (/^\d{4}-\d{2}-\d{2}$/.test(t)) return t
  } catch {
    /* sehr alte Browser: Gerätezeit */
  }
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
}

export function prevDay(key) {
  const [y, m, d] = key.split('-').map(Number)
  const t = new Date(Date.UTC(y, m - 1, d - 1))
  return t.getUTCFullYear() + '-' + String(t.getUTCMonth() + 1).padStart(2, '0') + '-' + String(t.getUTCDate()).padStart(2, '0')
}

export function kurzDatum(day, L) {
  const [, m, d] = day.split('-').map(Number)
  if (L === 'en') return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1] + ' ' + d
  return d + '.' + m + '.'
}

// ---------- Seed ----------
export function hash(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

// Kleiner, schneller Zufallsgenerator (mulberry32) – gleiche Zahl, gleiche Folge.
export function zufall(seed) {
  let a = seed >>> 0
  return function () {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const tagesZufall = (spiel, day) => zufall(hash('eggstra|' + spiel + '|' + day))

// ---------- Tagesaufgaben ----------
export const MEMORY_PAARE = 8
// Rette Eggon: Punkteziel 80–200 (in Zehnern), Strecke aus dem Seed.
export const runnerZiel = (day) => 80 + (hash('eggstra-runner-ziel|' + day) % 13) * 10
// Eier-Rhythmus: Trefferquote 60–85 % (in Fünfern), Notenfolge aus dem Seed.
export const rhythmusZiel = (day) => 60 + (hash('eggstra-rhythmus-ziel|' + day) % 6) * 5

// ---------- Serie & Statistik ----------
// tief = true: kleiner ist besser (Memory-Züge).
export function leer() {
  return { spiele: 0, ziele: 0, daily: { last: null, streak: 0, best: 0 }, tag: null, rekord: null }
}
export function normal(st) {
  const s = Object.assign(leer(), st && typeof st === 'object' ? st : {})
  s.daily = Object.assign({ last: null, streak: 0, best: 0 }, s.daily || {})
  return s
}

export function addDailyWin(st, day) {
  st.daily = st.daily || { last: null, streak: 0, best: 0 }
  const d = st.daily
  if (d.last === day) return st
  d.streak = d.last === prevDay(day) ? d.streak + 1 : 1
  d.last = day
  if (d.streak > (d.best || 0)) d.best = d.streak
  st.ziele = (st.ziele || 0) + 1
  return st
}

export function currentStreak(st, today) {
  const d = st && st.daily
  if (!d || !d.last) return 0
  return d.last === today || d.last === prevDay(today) ? d.streak : 0
}

const besser = (neu, alt, tief) => alt == null || (tief ? neu < alt : neu > alt)

// Eine Tagesaufgabe wurde gespielt: wert = Ergebnis (Punkte, %, Züge), geschafft = Ziel erreicht.
// Liefert { st, zielNeu } – zielNeu nur beim ersten Erreichen am Tag.
export function recordDaily(st, day, wert, geschafft, tief = false) {
  st = normal(st)
  if (!st.tag || st.tag.day !== day) st.tag = { day, best: null, versuche: 0, geschafft: false }
  st.spiele++
  st.tag.versuche++
  if (besser(wert, st.tag.best, tief)) st.tag.best = wert
  if (besser(wert, st.rekord, tief)) st.rekord = wert
  let zielNeu = false
  if (geschafft) {
    st.tag.geschafft = true
    if (st.daily.last !== day) {
      addDailyWin(st, day)
      zielNeu = true
    }
  }
  return { st, zielNeu }
}

export const heute = (st, day) => (st && st.tag && st.tag.day === day ? st.tag : { day, best: null, versuche: 0, geschafft: false })

// ---------- Teilen ----------
// spiel: 'memory' | 'runner' | 'rhythmus'
export function shareText(spiel, st, day, L) {
  const T = TXT[L] || TXT.de
  const G = T[spiel]
  const t = heute(st, day)
  const serie = currentStreak(st, day)
  let teil
  if (spiel === 'memory') teil = t.geschafft ? G.teilWert(t.best) + ' ✓' : G.teilOffen
  else if (spiel === 'runner') teil = G.teilWert(t.best || 0, runnerZiel(day)) + (t.geschafft ? ' ✓' : ' ✗')
  else teil = G.teilWert(t.best || 0, rhythmusZiel(day)) + (t.geschafft ? ' ✓' : ' ✗')
  return G.titel + ' · ' + kurzDatum(day, L) + ' · ' + teil + (serie ? ' · 🔥' + serie : '') + '\n' + LINK + G.pfad
}

// ---------- Sprache ----------
export function sprache(cookie, nav) {
  const m = String(cookie || '').match(/(?:^|; )cleeb_lang=(de|en)/)
  return m ? m[1] : String(nav || 'de').toLowerCase().startsWith('de') ? 'de' : 'en'
}

// Texte: DE und EN haben dieselben Schlüssel (wird getestet).
export const TXT = {
  de: {
    alle: '← Alle Spiele', tonAn: 'Ton einschalten', tonAus: 'Ton ausschalten',
    sprachKnopf: 'EN', sprachTitel: 'Switch to English',
    tagesaufgabe: 'Tagesaufgabe', frei: 'Frei spielen', modus: 'Spielart',
    fuerAlle: (d) => `Tagesaufgabe ${d} – für alle gleich, um Mitternacht (Wiener Zeit) neu.`,
    geschafft: 'Tagesaufgabe geschafft! 🎉', schonGeschafft: 'Heute schon geschafft ✓ – morgen gibt es eine neue.',
    serie: (n) => (n > 1 ? `${n} Tage in Folge 🔥` : 'Serie gestartet – morgen weiter!'),
    statistik: 'Statistik', teilen: 'Teilen', schliessen: 'Schließen', kopiert: 'Ergebnis kopiert',
    inFolge: 'Tage in Folge', laengste: 'längste Serie', ziele: 'Tagesaufgaben', spiele: 'Spiele',
    heuteBest: 'heute bestes', rekord: 'Rekord',
    fuss: 'mit cleebration erstellt', mehr: 'Mehr Spiele', imp: 'Impressum', ds: 'Datenschutz',
    memory: {
      titel: 'Eggon-Memory', pfad: '/memory',
      unterBilder: 'Finde die gleichen Frühstücksbilder.',
      unterWoerter: 'Finde das Egg-Wort und seine Auflösung, z. B. „Eggsakt“ und „exakt“.',
      art: 'Kartenart', bilder: 'Bilder', woerter: 'Egg-Wörter', anzahl: 'Anzahl Paare', paare: (p) => `${p} Paare`,
      zuege: 'Züge', verdeckt: 'verdeckte Karte',
      aufgabe: (p) => `Heute: dieselben ${p} Bilderpaare für alle. Wie wenige Züge brauchst du?`,
      jubel: 'Eggszellent!', alle: (z) => `Alle Paare in ${z} Zügen gefunden.`, nochmal: 'Nochmal spielen',
      teilWert: (z) => `${z} Züge`, teilOffen: 'noch offen',
      namen: { Ei: 'Ei', Speck: 'Speck', Toast: 'Toast', Kaffee: 'Kaffee', Salz: 'Salz', Kipferl: 'Kipferl', Butter: 'Butter', Spiegelei: 'Spiegelei', Erdbeere: 'Erdbeere', Milch: 'Milch' },
    },
    runner: {
      titel: 'Rette Eggon!', pfad: '/rette-eggon',
      unter: 'Tippen, Klicken oder Leertaste = springen. Speggi gibt dir einen Schutzschild.',
      punkte: 'Punkte', feld: 'Spielfeld – tippen zum Springen',
      aufgabe: (z) => `Heute: dieselbe Strecke für alle. Ziel: ${z} Punkte.`,
      aus: 'Eggon ist gekullert!', ergebnis: (p, neu) => `${p} Punkte${neu ? ' – neuer Rekord!' : ''}`,
      bereit: 'Bereit zum Kullern?', nochmal: 'Nochmal', los: 'Los geht’s',
      knapp: (n) => `Noch ${n} Punkte bis zum Tagesziel – gleich nochmal!`,
      teilWert: (p, z) => `${p} von ${z} Punkten`,
    },
    rhythmus: {
      titel: 'Eier-Rhythmus', pfad: '/rhythmus',
      unter: (s) => `Tippe genau dann, wenn das Ei im Eierbecher landet. Musik: ${s}.`,
      punkte: 'Punkte', serieL: 'Serie', geknackt: 'Geknackt', feld: 'Taktfläche – im Takt tippen',
      aufgabe: (z) => `Heute: derselbe Takt für alle. Ziel: ${z} % getroffen.`,
      ergebnis: (p, q) => `${p} Punkte · ${q} % getroffen`,
      bereit: 'Bereit für den Takt?', tonHinweis: 'Ton an! Tippen oder Leertaste.', nochmal: 'Nochmal', start: 'Start',
      perfekt: 'Perfeggt!', gut: 'Gut!',
      b90: 'Eggszellent!', b70: 'Perfeggt im Takt!', b40: 'Leggere Leistung!', b0: 'Nochmal üben – Eggon glaubt an dich!',
      knapp: (n) => `Noch ${n} % bis zum Tagesziel – gleich nochmal!`,
      teilWert: (q, z) => `${q} % von ${z} %`,
    },
  },
  en: {
    alle: '← All games', tonAn: 'Turn sound on', tonAus: 'Turn sound off',
    sprachKnopf: 'DE', sprachTitel: 'Auf Deutsch umschalten',
    tagesaufgabe: 'Daily challenge', frei: 'Free play', modus: 'Game mode',
    fuerAlle: (d) => `Daily challenge ${d} – the same for everyone, new at midnight (Vienna time).`,
    geschafft: 'Daily challenge done! 🎉', schonGeschafft: 'Already done today ✓ – a new one comes tomorrow.',
    serie: (n) => (n > 1 ? `${n} days in a row 🔥` : 'Streak started – come back tomorrow!'),
    statistik: 'Statistics', teilen: 'Share', schliessen: 'Close', kopiert: 'Result copied',
    inFolge: 'days in a row', laengste: 'longest streak', ziele: 'daily challenges', spiele: 'games',
    heuteBest: 'best today', rekord: 'record',
    fuss: 'made with cleebration', mehr: 'More games', imp: 'Legal notice', ds: 'Privacy',
    memory: {
      titel: 'Eggon Memory', pfad: '/memory',
      unterBilder: 'Find the matching breakfast pictures.',
      unterWoerter: 'Match each German egg pun with the word it plays on, e.g. “Eggsakt” and “exakt”.',
      art: 'Card type', bilder: 'Pictures', woerter: 'Egg puns (German)', anzahl: 'Number of pairs', paare: (p) => `${p} pairs`,
      zuege: 'Moves', verdeckt: 'face-down card',
      aufgabe: (p) => `Today: the same ${p} picture pairs for everyone. How few moves do you need?`,
      jubel: 'Eggcellent!', alle: (z) => `All pairs found in ${z} moves.`, nochmal: 'Play again',
      teilWert: (z) => `${z} moves`, teilOffen: 'not solved yet',
      namen: { Ei: 'Egg', Speck: 'Bacon', Toast: 'Toast', Kaffee: 'Coffee', Salz: 'Salt', Kipferl: 'Croissant', Butter: 'Butter', Spiegelei: 'Fried egg', Erdbeere: 'Strawberry', Milch: 'Milk' },
    },
    runner: {
      titel: 'Save Eggon!', pfad: '/rette-eggon',
      unter: 'Tap, click or press space to jump. Speggi gives you a shield.',
      punkte: 'Points', feld: 'Game area – tap to jump',
      aufgabe: (z) => `Today: the same track for everyone. Goal: ${z} points.`,
      aus: 'Eggon took a tumble!', ergebnis: (p, neu) => `${p} points${neu ? ' – new record!' : ''}`,
      bereit: 'Ready to roll?', nochmal: 'Again', los: 'Let’s go',
      knapp: (n) => `${n} more points to reach the daily goal – try again!`,
      teilWert: (p, z) => `${p} of ${z} points`,
    },
    rhythmus: {
      titel: 'Egg Rhythm', pfad: '/rhythmus',
      unter: (s) => `Tap exactly when the egg lands in the egg cup. Music: ${s}.`,
      punkte: 'Points', serieL: 'Streak', geknackt: 'Cracked', feld: 'Beat area – tap in time',
      aufgabe: (z) => `Today: the same beat for everyone. Goal: hit ${z} %.`,
      ergebnis: (p, q) => `${p} points · ${q} % hit`,
      bereit: 'Ready for the beat?', tonHinweis: 'Sound on! Tap or press space.', nochmal: 'Again', start: 'Start',
      perfekt: 'Perfeggt!', gut: 'Good!',
      b90: 'Eggcellent!', b70: 'Perfeggt timing!', b40: 'Not bad at all!', b0: 'Keep practising – Eggon believes in you!',
      knapp: (n) => `${n} % more to reach the daily goal – try again!`,
      teilWert: (q, z) => `${q} % of ${z} %`,
    },
  },
}
