// Zentrale Inhaltsquelle. Hier pflegst du Texte, Sprüche und den Shop.

export const brand = {
  name: 'eggstra',
  domain: 'eggstra.at',
  tagline: 'Dein Eggstra zum Frühstück.',
  lead: 'Zehn Frühstückssprüche, die jedes Ei zum Wortspiel machen – für Tasse, Karte und die Wand über deinem Kaffee.',
}

// Die Frühstücksserie. Reihenfolge = Anzeige- und Ausspielreihenfolge.
export const sprueche = [
  { t: 'Eggszellenter Start in den Tag.', w: 'exzellent' },
  { t: 'Leggeres Frühstück, perfeggter Tag.', w: 'lecker · perfekt' },
  { t: 'Eier mit Spegg – mehr Morgen geht nicht.', w: 'Speck' },
  { t: 'Erst der Eggspresso, dann die Welt.', w: 'Espresso' },
  { t: 'Ohne Ei läuft nichts. Eggsakt so.', w: 'exakt' },
  { t: 'Guten Morgen, du Eggsemplar!', w: 'Exemplar' },
  { t: 'Frühstück ist nicht eggstrem – nur eggstrem wichtig.', w: 'extrem' },
  { t: 'Heute keine Eggstrawurst – einfach noch ein Ei.', w: 'Extrawurst' },
  { t: 'Frühstücks-Eggsperte seit dem ersten Kaffee.', w: 'Experte' },
  { t: 'Respeggt fürs Frühstück.', w: 'Respekt' },
]

// Egg-Wörter für die Spiele (Memory „Wörter“, Faules Ei, Eggon-Sprechblasen).
// ei = Wortspiel, wort = Auflösung, ic = Bildchen für Karten.
export const eggwoerter = [
  { ei: 'Eggszellent', wort: 'exzellent', ic: '🌟' },
  { ei: 'Leggeres', wort: 'lecker', ic: '😋' },
  { ei: 'Perfeggt', wort: 'perfekt', ic: '👌' },
  { ei: 'Spegg', wort: 'Speck', ic: '🥓' },
  { ei: 'Eggspresso', wort: 'Espresso', ic: '☕' },
  { ei: 'Eggsakt', wort: 'exakt', ic: '🎯' },
  { ei: 'Eggsemplar', wort: 'Exemplar', ic: '🔍' },
  { ei: 'Eggstrem', wort: 'extrem', ic: '🚀' },
  { ei: 'Eggstrawurst', wort: 'Extrawurst', ic: '🌭' },
  { ei: 'Eggsperte', wort: 'Experte', ic: '🎓' },
  { ei: 'Respeggt', wort: 'Respekt', ic: '🙌' },
]

// Song für das Rhythmus-Spiel.
//  - src: null  -> eingebauter Frühstücks-Beat (funktioniert sofort, auch offline)
//  - src: '/song.mp3' -> deinen Song als public/song.mp3 hochladen und hier eintragen;
//    bpm = Tempo des Songs, offset = Sekunden bis zum ersten Schlag.
export const song = {
  src: null,
  title: 'Frühstücks-Beat',
  bpm: 96,
  offset: 0,
}

// Shop-Schalter:
//  - live: false  -> "kommt bald"-Vorschau ohne Verkauf (aktueller, nicht-gewerblicher Zustand)
//  - live: true   -> Button zum Spreadshop (NUR setzen, wenn Verkauf rechtlich geklärt ist;
//                    dann auch das Impressum auf gewerblich umstellen!)
// 02.11.2026 eingeschaltet (Chris): Spreadshop ist Verkäufer, eggstra bekommt nur
// Provision – Impressum bleibt wie es ist. Produkte = was im Shop wirklich liegt.
export const shop = {
  live: true,
  url: 'https://eggstra.myspreadshop.at',
  products: [
    { ic: '☕', name: 'Panorama-Tassen', desc: 'Eggon und die Frühstückssprüche – rundum bedruckt, direkt am Tisch.' },
    { ic: '👕', name: 'T-Shirts', desc: 'Das eggstra-Logo für alle Frühaufsteher.' },
  ],
}
