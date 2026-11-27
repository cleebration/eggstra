// Faules Ei – Spiellogik ohne React, Tagesrunde und Texte (DE/EN). Auftrag 446.
import { eggwoerter } from '../data.js'
import { samen, zufallMitSamen, mischenMit, datumAnzeige } from './tagwerk.js'

export const PAARE = 8
export const STAT_KEY = 'eggstra-faulesei-tag-v1'

export function kartenSatz(anzahl = PAARE, sprache = 'de') {
  const karten = []
  eggwoerter.slice(0, anzahl).forEach((w, i) => {
    karten.push({ id: i * 2, paar: i, ...w })
    karten.push({ id: i * 2 + 1, paar: i, ...w })
  })
  karten.push(
    sprache === 'en'
      ? { id: 999, paar: -1, faul: true, ei: 'Rotten Egg', wort: 'get rid of it!', ic: '🤢' }
      : { id: 999, paar: -1, faul: true, ei: 'Faules Ei', wort: 'bloß weg damit!', ic: '🤢' }
  )
  return karten
}

// Entfernt alle Paare aus einer Hand, gibt [rest, anzahlPaare] zurück
export function paareAblegen(hand) {
  const nachPaar = {}
  hand.forEach((k) => {
    if (k.faul) return
    nachPaar[k.paar] = (nachPaar[k.paar] || 0) + 1
  })
  const weg = new Set(Object.keys(nachPaar).filter((p) => nachPaar[p] >= 2).map(Number))
  return [hand.filter((k) => k.faul || !weg.has(k.paar)), weg.size]
}

// Teilt aus. `mischen` ist austauschbar: normal Math.random, in der Tagesrunde mit Samen.
export function austeilen(mischen, sprache = 'de') {
  const m = mischen(kartenSatz(PAARE, sprache))
  const du = []
  const sp = []
  m.forEach((k, i) => (i % 2 === 0 ? du : sp).push(k))
  const [du2, a] = paareAblegen(du)
  const [sp2, b] = paareAblegen(sp)
  return { du: du2, sp: mischen(sp2), a, b }
}

// Zufall der Tagesrunde: für alle gleich am selben Wiener Datum
export function tagesZufall(datum) {
  return zufallMitSamen(samen('eggstra-faules-ei|' + datum))
}

export function tagesAusteilung(datum, sprache = 'de') {
  const z = tagesZufall(datum)
  return { ...austeilen((arr) => mischenMit(arr, z), sprache), zufall: z }
}

export function leereFeStat() {
  return { tage: 0, erfolge: 0, serie: 0, besteSerie: 0, letzterTag: null, letzterErfolgTag: null, gewonnen: 0, ergebnis: null }
}

export function teilText({ datum, gewonnen, zuege, serie, sprache = 'de' }) {
  const t = T[sprache] || T.de
  return [
    `eggstra · ${t.titel} · ${t.tagesrunde} ${datumAnzeige(datum, sprache)}`,
    gewonnen ? `🥚✅ ${t.teilGewonnen(zuege)}` : `🤢 ${t.teilVerloren(zuege)}`,
    serie > 0 ? `🔥 ${t.serieText(serie)}` : null,
    'eggstra.at/spiele/faules-ei',
  ]
    .filter(Boolean)
    .join('\n')
}

const mz = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`

export const T = {
  de: {
    titel: 'Faules Ei',
    unter: 'Zieh Karten von Speggi, leg Paare ab. Wer am Ende das faule Ei hat, verliert.',
    frei: 'Freies Spiel',
    tagesrunde: 'Tagesrunde',
    tagesHinweis: (d) => `Tagesrunde vom ${d}: Heute bekommen alle dieselben Karten. Nur die erste Runde zählt für die Serie.`,
    tagesSchonGespielt: 'Die heutige Tagesrunde ist schon gewertet – du kannst sie zum Üben nochmal spielen.',
    start: (a, b) => `Du legst ${mz(a, 'Paar', 'Paare')} ab, Speggi ${b}. Zieh eine Karte von Speggi!`,
    drucken: 'Zum Ausdrucken',
    bilanz: (du, sp) => `Du ${du} : ${sp} Speggi`,
    karten: (n) => mz(n, 'Karte', 'Karten'),
    du: 'Du',
    zieheKarte: (i) => `Karte ${i} von Speggi ziehen`,
    spZiehtFaul: 'Speggi hat dein faules Ei gezogen! Jetzt du.',
    spZiehtPaar: (ei) => `Speggi zieht „${ei}“ und legt ein Paar ab. Du bist dran.`,
    spZieht: (ei) => `Speggi zieht „${ei}“ – kein Paar. Du bist dran.`,
    duFaul: 'Iiih, das faule Ei! Hoffentlich zieht Speggi es zurück …',
    duPaar: (ei) => `„${ei}“ – Paar! Abgelegt.`,
    duZieht: (ei) => `Du ziehst „${ei}“. Kein Paar.`,
    verloren: 'Oje – du hast das faule Ei! Speggi gewinnt.',
    gewonnenMsg: 'Eggszellent! Speggi bleibt auf dem faulen Ei sitzen.',
    erwischt: 'Faules Ei erwischt!',
    gewonnen: 'Gewonnen!',
    neueRunde: 'Neue Runde',
    nochmalUeben: 'Nochmal üben',
    teilen: 'Ergebnis teilen',
    geteilt: 'Geteilt!',
    kopiert: 'In die Zwischenablage kopiert.',
    teilFehler: 'Teilen geht hier leider nicht.',
    teilGewonnen: (z) => `gewonnen in ${mz(z, 'Zug', 'Zügen')}`,
    teilVerloren: (z) => `das faule Ei behalten (${mz(z, 'Zug', 'Züge')})`,
    serieText: (n) => `${mz(n, 'Tag', 'Tage')} in Folge`,
    statistik: 'Deine Tagesrunden',
    statTage: 'gespielt',
    statGewonnen: 'gewonnen',
    statSerie: 'Serie',
    statBeste: 'beste Serie',
    heute: (g) => (g ? 'Heute: gewonnen ✅' : 'Heute: faules Ei 🤢'),
  },
  en: {
    titel: 'Rotten Egg',
    unter: 'Draw cards from Speggi and lay down pairs. Whoever holds the rotten egg at the end loses.',
    frei: 'Free play',
    tagesrunde: 'Daily round',
    tagesHinweis: (d) => `Daily round of ${d}: everyone gets the same cards today. Only your first round counts for the streak.`,
    tagesSchonGespielt: 'Today’s daily round is already scored – you can replay it for practice.',
    start: (a, b) => `You lay down ${mz(a, 'pair', 'pairs')}, Speggi ${b}. Draw a card from Speggi!`,
    drucken: 'Printable version',
    bilanz: (du, sp) => `You ${du} : ${sp} Speggi`,
    karten: (n) => mz(n, 'card', 'cards'),
    du: 'You',
    zieheKarte: (i) => `Draw card ${i} from Speggi`,
    spZiehtFaul: 'Speggi drew your rotten egg! Your turn.',
    spZiehtPaar: (ei) => `Speggi draws “${ei}” and lays down a pair. Your turn.`,
    spZieht: (ei) => `Speggi draws “${ei}” – no pair. Your turn.`,
    duFaul: 'Yuck, the rotten egg! Hopefully Speggi draws it back …',
    duPaar: (ei) => `“${ei}” – a pair! Laid down.`,
    duZieht: (ei) => `You draw “${ei}”. No pair.`,
    verloren: 'Oh no – you’re stuck with the rotten egg! Speggi wins.',
    gewonnenMsg: 'Eggcellent! Speggi is left holding the rotten egg.',
    erwischt: 'Rotten egg!',
    gewonnen: 'You win!',
    neueRunde: 'New round',
    nochmalUeben: 'Practise again',
    teilen: 'Share result',
    geteilt: 'Shared!',
    kopiert: 'Copied to clipboard.',
    teilFehler: 'Sharing isn’t available here.',
    teilGewonnen: (z) => `won in ${mz(z, 'move', 'moves')}`,
    teilVerloren: (z) => `kept the rotten egg (${mz(z, 'move', 'moves')})`,
    serieText: (n) => `${mz(n, 'day', 'days')} in a row`,
    statistik: 'Your daily rounds',
    statTage: 'played',
    statGewonnen: 'won',
    statSerie: 'streak',
    statBeste: 'best streak',
    heute: (g) => (g ? 'Today: won ✅' : 'Today: rotten egg 🤢'),
  },
}
