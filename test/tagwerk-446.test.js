import test from 'node:test'
import assert from 'node:assert/strict'
import { wienDatum, tageZwischen, datumPlus, samen, zufallMitSamen, mischenMit, tagEintragen, aktuelleSerie, heuteErledigt, leereStatistik, spracheErmitteln, liesSicher, schreibSicher, teilen } from '../src/spiele/tagwerk.js'

test('wienDatum nutzt Europe/Vienna (Tageswechsel um Mitternacht Wiener Zeit)', () => {
  // 22:30 UTC im Winter = 23:30 in Wien -> noch derselbe Tag
  assert.equal(wienDatum(new Date('2026-11-27T22:30:00Z')), '2026-11-27')
  // 23:30 UTC = 00:30 in Wien -> nächster Tag
  assert.equal(wienDatum(new Date('2026-11-27T23:30:00Z')), '2026-11-28')
  // Sommerzeit: 22:30 UTC = 00:30 MESZ
  assert.equal(wienDatum(new Date('2026-07-01T22:30:00Z')), '2026-07-02')
})

test('Datumsrechnung über Monats- und Jahresgrenzen', () => {
  assert.equal(tageZwischen('2026-12-31', '2027-01-01'), 1)
  assert.equal(datumPlus('2026-02-28', 1), '2026-03-01')
  assert.equal(tageZwischen('2026-03-28', '2026-03-30'), 2) // über Zeitumstellung
})

test('Zufall mit Samen ist reproduzierbar und mischt vollständig', () => {
  const a = mischenMit([1, 2, 3, 4, 5, 6, 7, 8], zufallMitSamen(samen('x')))
  const b = mischenMit([1, 2, 3, 4, 5, 6, 7, 8], zufallMitSamen(samen('x')))
  assert.deepEqual(a, b)
  assert.deepEqual([...a].sort(), [1, 2, 3, 4, 5, 6, 7, 8])
  assert.notEqual(samen('2026-11-27'), samen('2026-11-28'))
})

test('Serie: Folgetage zählen hoch, Lücke setzt zurück, doppelter Tag zählt nicht', () => {
  let s = leereStatistik()
  s = tagEintragen(s, '2026-11-25')
  s = tagEintragen(s, '2026-11-26')
  s = tagEintragen(s, '2026-11-26')
  assert.equal(s.serie, 2)
  assert.equal(s.tage, 2)
  s = tagEintragen(s, '2026-11-28')
  assert.equal(s.serie, 1)
  assert.equal(s.besteSerie, 2)
  assert.equal(aktuelleSerie(s, '2026-11-29'), 1)
  assert.equal(aktuelleSerie(s, '2026-11-30'), 0)
  assert.ok(heuteErledigt(s, '2026-11-28'))
})

test('Sprache: ?lang vor Cookie cleeb_lang, sonst Deutsch', () => {
  assert.equal(spracheErmitteln('', ''), 'de')
  assert.equal(spracheErmitteln('?lang=en', 'cleeb_lang=de'), 'en')
  assert.equal(spracheErmitteln('?lang=de', 'cleeb_lang=en'), 'de')
  assert.equal(spracheErmitteln('', 'a=1; cleeb_lang=en'), 'en')
  assert.equal(spracheErmitteln('?lang=fr', ''), 'de')
})

test('Speicher ist ausfallsicher', () => {
  const kaputt = { getItem() { throw new Error('x') }, setItem() { throw new Error('x') } }
  assert.equal(liesSicher('k', 42, kaputt), 42)
  assert.equal(schreibSicher('k', 1, kaputt), false)
  const m = new Map()
  const ok = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v) }
  assert.equal(schreibSicher('k', { a: 1 }, ok), true)
  assert.deepEqual(liesSicher('k', null, ok), { a: 1 })
})

test('Teilen: navigator.share, sonst Zwischenablage', async () => {
  let geteilt = null
  assert.equal(await teilen('hi', { share: async (d) => { geteilt = d.text } }), 'geteilt')
  assert.equal(geteilt, 'hi')
  let kopiert = null
  assert.equal(await teilen('hu', { clipboard: { writeText: async (t) => { kopiert = t } } }), 'kopiert')
  assert.equal(kopiert, 'hu')
  const abbruch = Object.assign(new Error('a'), { name: 'AbortError' })
  assert.equal(await teilen('x', { share: async () => { throw abbruch } }), 'abgebrochen')
  assert.equal(await teilen('x', {}), 'fehler')
})
