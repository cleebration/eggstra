// Mein Eggon – Tageswunsch (für alle gleich am selben Wiener Datum), Fortschritt, Texte DE/EN. Auftrag 446.
import { samen, datumAnzeige, tagEintragen, leereStatistik } from './tagwerk.js'

export const TAG_KEY = 'eggstra-mein-eggon-tag-v1'

// ziel: { aktion: anzahl }. Aktionen: essen:<id>, essen, spielen, baden, schlafen, streicheln
export const WUENSCHE = [
  { id: 'erdbeeren', ziel: { 'essen:obst': 3 }, de: 'Füttere mir heute 3 Erdbeeren!', en: 'Feed me 3 strawberries today!' },
  { id: 'spielen', ziel: { spielen: 3 }, de: 'Spiel heute 3-mal mit mir!', en: 'Play with me 3 times today!' },
  { id: 'baden', ziel: { baden: 1, streicheln: 3 }, de: 'Einmal baden und 3-mal streicheln, bitte!', en: 'One bath and 3 cuddles, please!' },
  { id: 'kakao', ziel: { 'essen:kakao': 2 }, de: 'Ich hätte gern 2 Kakao!', en: 'I’d love 2 cocoas!' },
  { id: 'spegg', ziel: { 'essen:speck': 1, 'essen:toast': 1 }, de: 'Heute ein Frühstück mit Spegg und Toast!', en: 'Breakfast with bacon and toast today!' },
  { id: 'kuscheln', ziel: { streicheln: 10 }, de: 'Heute ist Kuscheltag: 10-mal streicheln!', en: 'It’s cuddle day: pat me 10 times!' },
  { id: 'nickerchen', ziel: { schlafen: 1, 'essen:toast': 1 }, de: 'Ein Toast und danach ein Nickerchen!', en: 'A toast and then a nap!' },
  { id: 'bunt', ziel: { 'essen:toast': 1, 'essen:kakao': 1, 'essen:obst': 1 }, de: 'Ein buntes Frühstück: Toast, Kakao und Erdbeere!', en: 'A colourful breakfast: toast, cocoa and a strawberry!' },
  { id: 'sport', ziel: { spielen: 2, baden: 1 }, de: 'Zweimal toben, dann ab in die Badewanne!', en: 'Play twice, then into the bath!' },
  { id: 'satt', ziel: { essen: 4 }, de: 'Ich hab Riesenhunger: 4 Mahlzeiten heute!', en: 'I’m starving: 4 meals today!' },
]

export function tagesWunsch(datum) {
  return WUENSCHE[samen('eggstra-eggon|' + datum) % WUENSCHE.length]
}

export function leererTag(datum) {
  return { datum, zaehler: {}, erfuellt: false, stat: leereStatistik() }
}

// Fortschritt aufs heutige Datum bringen (neuer Tag = Zähler zurück, Statistik bleibt)
export function aufHeute(z, datum) {
  const alt = z || leererTag(datum)
  if (alt.datum === datum) return { ...leererTag(datum), ...alt }
  return { ...leererTag(datum), stat: { ...leereStatistik(), ...(alt.stat || {}) } }
}

export function istErfuellt(wunsch, zaehler) {
  return Object.entries(wunsch.ziel).every(([a, n]) => (zaehler[a] || 0) >= n)
}

// Zählt eine Aktion. Gibt { zustand, neuErfuellt } zurück.
// 'essen:<id>' zählt zusätzlich als 'essen'.
export function zaehle(z, aktion, datum) {
  const h = aufHeute(z, datum)
  const zaehler = { ...h.zaehler, [aktion]: (h.zaehler[aktion] || 0) + 1 }
  if (aktion.startsWith('essen:')) zaehler.essen = (zaehler.essen || 0) + 1
  const n = { ...h, zaehler }
  if (h.erfuellt) return { zustand: n, neuErfuellt: false }
  if (istErfuellt(tagesWunsch(datum), zaehler)) {
    n.erfuellt = true
    n.stat = tagEintragen(h.stat, datum, true)
    return { zustand: n, neuErfuellt: true }
  }
  return { zustand: n, neuErfuellt: false }
}

// Fortschritt als Liste für die Anzeige
export function fortschritt(wunsch, zaehler) {
  return Object.entries(wunsch.ziel).map(([aktion, ziel]) => ({ aktion, ziel, ist: Math.min(ziel, zaehler[aktion] || 0) }))
}

export function teilText({ datum, wunsch, serie, sprache = 'de' }) {
  const t = T[sprache] || T.de
  return [
    `eggstra · Mein Eggon · ${datumAnzeige(datum, sprache)}`,
    `🥚💛 ${t.teilErfuellt}: ${wunsch[sprache] || wunsch.de}`,
    serie > 0 ? `🔥 ${t.serieText(serie)}` : null,
    'eggstra.at/spiele/eggon',
  ]
    .filter(Boolean)
    .join('\n')
}

const mz = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`

export const T = {
  de: {
    titelStart: 'Mein Eggon',
    unterStart: 'Dein eigenes Frühstücksei zum Umsorgen. Es merkt sich alles – auch offline.',
    titel: (n) => `Mein ${n}`,
    alter: (tage, futter) => `${tage === 0 ? 'Heute geschlüpft' : `${mz(tage, 'Tag', 'Tage')} alt`} · ${mz(futter, 'Mahlzeit', 'Mahlzeiten')}`,
    nameFrage: 'Wie soll dein Ei heißen?',
    ausbrueten: 'Ei ausbrüten',
    streicheln: (n) => `${n} streicheln`,
    nichtWecken: 'Zzz … (nicht wecken!)',
    traeumt: (n) => `Pssst … ${n} träumt von Frühstück.`,
    hunger: 'Ich hab sooo Hunger! Gibt’s Spegg?',
    muede: 'Ich bin müde … Zeit fürs Eierbett.',
    dreckig: 'Ich bin ganz verkrümelt. Badezeit?',
    langweilig: 'Mir ist langweilig. Spielst du mit mir?',
    satt: 'Satt', laune: 'Laune', sauber: 'Sauber', energie: 'Energie',
    essenWahl: 'Essen auswählen',
    essen: { toast: 'Toast', speck: 'Speck', kakao: 'Kakao', obst: 'Erdbeere' },
    pappsatt: 'Ich bin pappsatt!',
    mmh: (f) => `Mmmh, ${f}!`,
    spegg: 'Spegg! Leggerschmegger!',
    fuettern: '🍽️ Füttern',
    spielen: '⚽ Spielen',
    zuMuede: 'Zu müde zum Spielen …',
    hui: 'Hui! Eggstrem lustig!',
    baden: '🛁 Baden',
    brrr: 'Brrr, kalt! Aber blitzeblank.',
    schlafen: '🌙 Schlafen',
    aufwecken: '☀️ Aufwecken',
    morgen: 'Guten Morgen! Zeit fürs Frühstück.',
    nacht: 'Gute Nacht …',
    fuss: (n) => `${n} lebt nur auf diesem Gerät. Auch wenn du weg bist, bekommt es Hunger – schau regelmäßig vorbei!`,
    neuesEi: 'Neues Ei',
    neuFrage: (n) => `Wirklich neu anfangen? ${n} wird dann gegen ein neues Ei getauscht.`,
    wunschTitel: (d) => `Tageswunsch vom ${d}`,
    wunschErfuellt: 'Wunsch erfüllt! Danke! 💛',
    wunschJubel: 'Juhu, mein Tageswunsch ist erfüllt!',
    aktion: { 'essen:obst': '🍓', 'essen:kakao': '🥛', 'essen:toast': '🍞', 'essen:speck': '🥓', essen: '🍽️', spielen: '⚽', baden: '🛁', schlafen: '🌙', streicheln: '🤚' },
    teilErfuellt: 'Tageswunsch erfüllt',
    serieText: (n) => `${mz(n, 'Tag', 'Tage')} in Folge`,
    statistik: 'Tageswünsche',
    statTage: 'erfüllt',
    statSerie: 'Serie',
    statBeste: 'beste Serie',
    statHeute: 'heute',
    teilen: 'Teilen', geteilt: 'Geteilt!', kopiert: 'In die Zwischenablage kopiert.', teilFehler: 'Teilen geht hier leider nicht.',
    ja: '✅', nein: '–',
    sprueche: null, // null = deutsche Wortspiele aus data.js
  },
  en: {
    titelStart: 'My Eggon',
    unterStart: 'Your very own breakfast egg to look after. It remembers everything – even offline.',
    titel: (n) => `My ${n}`,
    alter: (tage, futter) => `${tage === 0 ? 'Hatched today' : `${mz(tage, 'day', 'days')} old`} · ${mz(futter, 'meal', 'meals')}`,
    nameFrage: 'What should your egg be called?',
    ausbrueten: 'Hatch egg',
    streicheln: (n) => `Pat ${n}`,
    nichtWecken: 'Zzz … (don’t wake me!)',
    traeumt: (n) => `Shhh … ${n} is dreaming of breakfast.`,
    hunger: 'I’m sooo hungry! Any bacon?',
    muede: 'I’m sleepy … time for the egg bed.',
    dreckig: 'I’m all crumbs. Bath time?',
    langweilig: 'I’m bored. Will you play with me?',
    satt: 'Full', laune: 'Mood', sauber: 'Clean', energie: 'Energy',
    essenWahl: 'Choose food',
    essen: { toast: 'Toast', speck: 'Bacon', kakao: 'Cocoa', obst: 'Strawberry' },
    pappsatt: 'I’m stuffed!',
    mmh: (f) => `Mmmh, ${f}!`,
    spegg: 'Bacon! Eggcellent!',
    fuettern: '🍽️ Feed',
    spielen: '⚽ Play',
    zuMuede: 'Too tired to play …',
    hui: 'Wheee! Eggstremely fun!',
    baden: '🛁 Bath',
    brrr: 'Brrr, cold! But squeaky clean.',
    schlafen: '🌙 Sleep',
    aufwecken: '☀️ Wake up',
    morgen: 'Good morning! Breakfast time.',
    nacht: 'Good night …',
    fuss: (n) => `${n} only lives on this device. It gets hungry even while you’re away – check in regularly!`,
    neuesEi: 'New egg',
    neuFrage: (n) => `Really start over? ${n} will be swapped for a new egg.`,
    wunschTitel: (d) => `Daily wish for ${d}`,
    wunschErfuellt: 'Wish granted! Thank you! 💛',
    wunschJubel: 'Yay, my daily wish came true!',
    aktion: { 'essen:obst': '🍓', 'essen:kakao': '🥛', 'essen:toast': '🍞', 'essen:speck': '🥓', essen: '🍽️', spielen: '⚽', baden: '🛁', schlafen: '🌙', streicheln: '🤚' },
    teilErfuellt: 'Daily wish granted',
    serieText: (n) => `${mz(n, 'day', 'days')} in a row`,
    statistik: 'Daily wishes',
    statTage: 'granted',
    statSerie: 'streak',
    statBeste: 'best streak',
    statHeute: 'today',
    teilen: 'Share', geteilt: 'Shared!', kopiert: 'Copied to clipboard.', teilFehler: 'Sharing isn’t available here.',
    ja: '✅', nein: '–',
    sprueche: ['Eggcellent!', 'You crack me up!', 'Have an eggstra good day!', 'Egg-cited to see you!', 'No yolk!', 'Sunny side up!', 'Eggsactly!'],
  },
}
