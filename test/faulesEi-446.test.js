import test from 'node:test'
import assert from 'node:assert/strict'
import { kartenSatz, paareAblegen, austeilen, tagesAusteilung, teilText, T, PAARE } from '../src/spiele/faulesEiTag.js'

test('Kartensatz: 8 Paare + 1 faules Ei, auch auf Englisch', () => {
  const de = kartenSatz()
  assert.equal(de.length, PAARE * 2 + 1)
  assert.equal(de.filter((k) => k.faul).length, 1)
  assert.equal(kartenSatz(PAARE, 'en').find((k) => k.faul).ei, 'Rotten Egg')
})

test('Paare ablegen lässt das faule Ei liegen', () => {
  const k = kartenSatz()
  const [rest, n] = paareAblegen([k[0], k[1], k[2], k[16]])
  assert.equal(n, 1)
  assert.deepEqual(rest.map((x) => x.id), [2, 999])
})

test('Austeilen verteilt alle Karten ohne Paare in einer Hand', () => {
  const s = austeilen((a) => a.slice())
  for (const hand of [s.du, s.sp]) {
    const paare = hand.filter((k) => !k.faul).map((k) => k.paar)
    assert.equal(new Set(paare).size, paare.length)
  }
  assert.equal(s.du.length + s.sp.length + 2 * (s.a + s.b), PAARE * 2 + 1)
})

test('Tagesrunde: gleicher Tag = gleiche Karten für alle, anderer Tag = andere', () => {
  const a = tagesAusteilung('2026-11-27')
  const b = tagesAusteilung('2026-11-27')
  assert.deepEqual(a.du.map((k) => k.id), b.du.map((k) => k.id))
  assert.deepEqual(a.sp.map((k) => k.id), b.sp.map((k) => k.id))
  assert.equal(a.zufall(), b.zufall()) // auch Speggis Züge folgen demselben Zufall
  const tage = ['2026-11-28', '2026-11-29', '2026-11-30'].map((d) => tagesAusteilung(d).du.map((k) => k.id).join())
  assert.ok(tage.some((x) => x !== a.du.map((k) => k.id).join()))
})

test('Teiltext enthält Datum, Ergebnis, Serie – DE und EN', () => {
  const de = teilText({ datum: '2026-11-27', gewonnen: true, zuege: 7, serie: 3 })
  assert.match(de, /27\.11\.2026/)
  assert.match(de, /gewonnen in 7 Zügen/)
  assert.match(de, /3 Tage in Folge/)
  const en = teilText({ datum: '2026-11-27', gewonnen: false, zuege: 1, serie: 0, sprache: 'en' })
  assert.match(en, /Rotten Egg · Daily round 2026-11-27/)
  assert.doesNotMatch(en, /in a row/)
})

test('Texte: Englisch hat dieselben Schlüssel wie Deutsch', () => {
  assert.deepEqual(Object.keys(T.en).sort(), Object.keys(T.de).sort())
})
