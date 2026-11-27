import test from 'node:test'
import assert from 'node:assert/strict'
import { WUENSCHE, tagesWunsch, zaehle, aufHeute, leererTag, istErfuellt, fortschritt, teilText, T } from '../src/spiele/eggonTag.js'
import { aktuelleSerie } from '../src/spiele/tagwerk.js'

function erfuelle(z, datum) {
  const w = tagesWunsch(datum)
  let r = { zustand: z, neuErfuellt: false }
  const erfuellt = []
  for (const [aktion, n] of Object.entries(w.ziel)) {
    for (let i = 0; i < n; i++) {
      r = zaehle(r.zustand, aktion, datum)
      erfuellt.push(r.neuErfuellt)
    }
  }
  return { ...r, erfuellt }
}

test('Tageswunsch ist für alle am selben Tag gleich und wechselt über die Tage', () => {
  assert.equal(tagesWunsch('2026-11-27').id, tagesWunsch('2026-11-27').id)
  const ids = new Set()
  for (let d = 1; d <= 30; d++) ids.add(tagesWunsch(`2026-11-${String(d).padStart(2, '0')}`).id)
  assert.ok(ids.size >= 4)
  for (const w of WUENSCHE) assert.ok(w.de && w.en && Object.keys(w.ziel).length)
})

test('Wunsch wird genau einmal erfüllt, Fortschritt zählt mit', () => {
  const d = '2026-11-27'
  const r = erfuelle(leererTag(d), d)
  assert.equal(r.zustand.erfuellt, true)
  assert.equal(r.erfuellt.filter(Boolean).length, 1)
  assert.equal(r.erfuellt.at(-1), true)
  assert.ok(fortschritt(tagesWunsch(d), r.zustand.zaehler).every((f) => f.ist === f.ziel))
  const nochmal = zaehle(r.zustand, Object.keys(tagesWunsch(d).ziel)[0], d)
  assert.equal(nochmal.neuErfuellt, false)
  assert.equal(nochmal.zustand.stat.erfolge, 1)
})

test('Essen zählt auch als allgemeine Mahlzeit', () => {
  const r = zaehle(null, 'essen:obst', '2026-11-27')
  assert.equal(r.zustand.zaehler['essen:obst'], 1)
  assert.equal(r.zustand.zaehler.essen, 1)
  assert.equal(istErfuellt({ ziel: { essen: 1 } }, r.zustand.zaehler), true)
})

test('Neuer Tag: Zähler zurück, Statistik und Serie bleiben', () => {
  let z = erfuelle(leererTag('2026-11-26'), '2026-11-26').zustand
  z = aufHeute(z, '2026-11-27')
  assert.deepEqual(z.zaehler, {})
  assert.equal(z.erfuellt, false)
  z = erfuelle(z, '2026-11-27').zustand
  assert.equal(z.stat.serie, 2)
  assert.equal(aktuelleSerie(z.stat, '2026-11-28'), 2)
  assert.equal(aktuelleSerie(z.stat, '2026-11-29'), 0)
})

test('Teiltext und Übersetzungen', () => {
  const w = tagesWunsch('2026-11-27')
  assert.match(teilText({ datum: '2026-11-27', wunsch: w, serie: 2 }), /Tageswunsch erfüllt: .*\n🔥 2 Tage in Folge/)
  assert.match(teilText({ datum: '2026-11-27', wunsch: w, serie: 1, sprache: 'en' }), new RegExp(w.en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))
  assert.deepEqual(Object.keys(T.en).sort(), Object.keys(T.de).sort())
})
