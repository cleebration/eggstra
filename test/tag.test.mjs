// Tests ohne Abhängigkeiten: npm test (node --test test/)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  heuteWien, prevDay, kurzDatum, hash, zufall, tagesZufall, runnerZiel, rhythmusZiel, MEMORY_PAARE,
  leer, normal, addDailyWin, currentStreak, recordDaily, heute, shareText, sprache, TXT, LINK,
} from '../src/spiele/tag.js'
import { neuesSpiel, BILDER } from '../src/spiele/memory-karten.js'

const quelle = (f) => readFileSync(new URL('../src/spiele/' + f, import.meta.url), 'utf8')

test('Wiener Datum: Tageswechsel um Mitternacht in Wien, nicht UTC', () => {
  assert.equal(heuteWien(new Date('2026-11-27T22:59:00Z')), '2026-11-27') // 23:59 Wien (Winterzeit)
  assert.equal(heuteWien(new Date('2026-11-27T23:01:00Z')), '2026-11-28') // 00:01 Wien
  assert.equal(heuteWien(new Date('2026-07-01T21:59:00Z')), '2026-07-01') // 23:59 Sommerzeit
  assert.equal(heuteWien(new Date('2026-07-01T22:01:00Z')), '2026-07-02')
  assert.equal(prevDay('2026-03-01'), '2026-02-28')
  assert.equal(prevDay('2027-01-01'), '2026-12-31')
  assert.equal(prevDay('2026-03-30'), '2026-03-29') // Zeitumstellung
  assert.equal(kurzDatum('2026-11-27', 'de'), '27.11.')
  assert.equal(kurzDatum('2026-11-27', 'en'), 'Nov 27')
})

test('Seed: gleicher Tag = gleiche Folge, anderer Tag/anderes Spiel = andere Folge', () => {
  const folge = (r) => Array.from({ length: 20 }, () => r())
  assert.deepEqual(folge(tagesZufall('runner', '2026-11-27')), folge(tagesZufall('runner', '2026-11-27')))
  assert.notDeepEqual(folge(tagesZufall('runner', '2026-11-27')), folge(tagesZufall('runner', '2026-11-28')))
  assert.notDeepEqual(folge(tagesZufall('runner', '2026-11-27')), folge(tagesZufall('rhythmus', '2026-11-27')))
  const r = zufall(hash('x'))
  for (let i = 0; i < 1000; i++) { const v = r(); assert.ok(v >= 0 && v < 1) }
})

test('Memory: Tagesaufgabe ist für alle gleich und jeden Tag anders', () => {
  const a = neuesSpiel('bilder', MEMORY_PAARE, tagesZufall('memory', '2026-11-27'))
  const b = neuesSpiel('bilder', MEMORY_PAARE, tagesZufall('memory', '2026-11-27'))
  const c = neuesSpiel('bilder', MEMORY_PAARE, tagesZufall('memory', '2026-11-28'))
  assert.deepEqual(a, b)
  assert.notDeepEqual(a.map((k) => k.text), c.map((k) => k.text))
  assert.equal(a.length, MEMORY_PAARE * 2)
  for (let p = 0; p < MEMORY_PAARE; p++) assert.equal(a.filter((k) => k.paar === p).length, 2, 'jedes Paar genau zweimal')
  assert.ok(MEMORY_PAARE <= BILDER.length)
  // freies Spiel bleibt zufällig
  const f = Array.from({ length: 5 }, () => neuesSpiel('bilder', 8).map((k) => k.text).join())
  assert.ok(new Set(f).size > 1)
  // Egg-Wörter-Modus unverändert: Wort + Auflösung
  const w = neuesSpiel('woerter', 4)
  assert.equal(w.filter((k) => k.egg).length, 4)
})

test('Tagesziele liegen im vorgesehenen Bereich und wechseln', () => {
  const tage = Array.from({ length: 60 }, (_, i) => new Date(Date.UTC(2026, 10, 1 + i)).toISOString().slice(0, 10))
  for (const d of tage) {
    const r = runnerZiel(d), q = rhythmusZiel(d)
    assert.ok(r >= 80 && r <= 200 && r % 10 === 0, 'Runner-Ziel ' + r)
    assert.ok(q >= 60 && q <= 85 && q % 5 === 0, 'Rhythmus-Ziel ' + q)
  }
  assert.ok(new Set(tage.map(runnerZiel)).size > 3)
  assert.ok(new Set(tage.map(rhythmusZiel)).size > 2)
})

test('Serie: zählt Tage in Folge, reißt bei Lücke', () => {
  const st = leer()
  addDailyWin(st, '2026-11-27'); assert.equal(st.daily.streak, 1)
  addDailyWin(st, '2026-11-27'); assert.equal(st.daily.streak, 1, 'zweimal am selben Tag zählt nicht doppelt')
  addDailyWin(st, '2026-11-28'); assert.equal(st.daily.streak, 2)
  addDailyWin(st, '2026-12-01'); assert.equal(st.daily.streak, 1); assert.equal(st.daily.best, 2)
  assert.equal(st.ziele, 3)
  assert.equal(currentStreak(st, '2026-12-01'), 1)
  assert.equal(currentStreak(st, '2026-12-02'), 1, 'gestern geschafft: Serie lebt noch')
  assert.equal(currentStreak(st, '2026-12-03'), 0)
  assert.equal(currentStreak(null, '2026-12-03'), 0)
  assert.deepEqual(normal('kaputt'), leer(), 'kaputter Speicher wird zu leerem Stand')
})

test('Statistik: Versuche, Tagesbestes, Rekord (hoch und tief besser)', () => {
  let { st, zielNeu } = recordDaily(null, '2026-11-27', 120, false)
  assert.equal(zielNeu, false)
  ;({ st, zielNeu } = recordDaily(st, '2026-11-27', 150, true))
  assert.equal(zielNeu, true)
  ;({ st, zielNeu } = recordDaily(st, '2026-11-27', 90, true))
  assert.equal(zielNeu, false, 'Ziel nur einmal pro Tag')
  assert.equal(st.spiele, 3); assert.equal(st.ziele, 1)
  assert.deepEqual(heute(st, '2026-11-27'), { day: '2026-11-27', best: 150, versuche: 3, geschafft: true })
  assert.equal(heute(st, '2026-11-28').versuche, 0)
  ;({ st } = recordDaily(st, '2026-11-28', 100, false))
  assert.equal(st.tag.best, 100); assert.equal(st.rekord, 150)

  let m = recordDaily(null, '2026-11-27', 14, true, true).st
  m = recordDaily(m, '2026-11-27', 11, true, true).st
  m = recordDaily(m, '2026-11-27', 18, true, true).st
  assert.equal(m.tag.best, 11, 'Memory: weniger Züge sind besser'); assert.equal(m.rekord, 11)
})

test('Teilen: Text mit Datum, Ergebnis, Serie und Link – DE und EN', () => {
  const day = '2026-11-27'
  let st = recordDaily(null, prevDay(day), 3, true, true).st
  st = recordDaily(st, day, 12, true, true).st
  assert.equal(shareText('memory', st, day, 'de'), 'Eggon-Memory · 27.11. · 12 Züge ✓ · 🔥2\n' + LINK + '/memory')
  assert.equal(shareText('memory', st, day, 'en'), 'Eggon Memory · Nov 27 · 12 moves ✓ · 🔥2\n' + LINK + '/memory')
  const z = runnerZiel(day)
  const r = recordDaily(null, day, z - 10, false).st
  assert.equal(shareText('runner', r, day, 'de'), `Rette Eggon! · 27.11. · ${z - 10} von ${z} Punkten ✗\n${LINK}/rette-eggon`)
  const q = rhythmusZiel(day)
  const h = recordDaily(null, day, q, true).st
  assert.equal(shareText('rhythmus', h, day, 'en'), `Egg Rhythm · Nov 27 · ${q} % of ${q} % ✓ · 🔥1\n${LINK}/rhythmus`)
  for (const s of ['memory', 'runner', 'rhythmus']) for (const L of ['de', 'en'])
    assert.doesNotMatch(shareText(s, leer(), day, L), /undefined|NaN|null/)
})

test('Sprache: Cookie cleeb_lang vor Browsersprache', () => {
  assert.equal(sprache('a=1; cleeb_lang=en', 'de-AT'), 'en')
  assert.equal(sprache('cleeb_lang=de', 'en-US'), 'de')
  assert.equal(sprache('', 'en-GB'), 'en')
  assert.equal(sprache('', 'de-AT'), 'de')
  assert.equal(sprache('xcleeb_lang=en', 'de'), 'de', 'nur exakter Cookie-Name')
  assert.equal(sprache(undefined, undefined), 'de')
})

test('Texte: DE und EN haben dieselben Schlüssel (auch verschachtelt)', () => {
  const vergleiche = (a, b, pfad) => {
    assert.deepEqual(Object.keys(a).sort(), Object.keys(b).sort(), 'Schlüssel ' + pfad)
    for (const k of Object.keys(a)) {
      assert.equal(typeof a[k], typeof b[k], pfad + k)
      if (typeof a[k] === 'object') vergleiche(a[k], b[k], pfad + k + '.')
      if (typeof a[k] === 'function') assert.equal(a[k].length, b[k].length, 'Parameter ' + pfad + k)
      if (typeof a[k] === 'string') assert.ok(a[k].length && b[k].length, 'leer: ' + pfad + k)
    }
  }
  vergleiche(TXT.de, TXT.en, '')
  for (const [, name] of BILDER) assert.ok(TXT.en.memory.namen[name], 'EN-Name fehlt: ' + name)
})

test('Bausteine: Fußzeile, Sprache, Tagesaufgabe in allen drei Spielen; Zufall nur über den Seed', () => {
  const t = quelle('Tagesaufgabe.jsx')
  assert.match(t, /store\.cleebration\.com\/\?k=spiele/, 'Mehr Spiele')
  assert.match(t, /\/impressum\.html/); assert.match(t, /\/datenschutz\.html/)
  assert.match(t, /cleeb_lang=/)
  assert.ok(!/fonts\.googleapis/.test(t))
  for (const f of ['Memory.jsx', 'Runner.jsx', 'Rhythmus.jsx']) {
    const s = quelle(f)
    for (const b of ['useSprache', 'ModusWahl', 'TagesZeile', 'SpielFuss', 'recordDaily', 'onSprache={umschalten}'])
      assert.ok(s.includes(b), f + ': ' + b)
  }
  for (const f of ['Runner.jsx', 'Rhythmus.jsx']) assert.ok(!/Math\.random\(\)/.test(quelle(f)), f + ': nur über rnd()')
  assert.match(quelle('Runner.jsx'), /tagesZufall\('runner'/)
  assert.match(quelle('Rhythmus.jsx'), /tagesZufall\('rhythmus'/)
})
