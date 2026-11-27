import { useEffect, useRef, useState } from 'react'
import Eggon from '../components/Eggon.jsx'
import { eggwoerter, sprueche } from '../data.js'
import { lies, schreib } from './speicher.js'
import { klang } from './klang.js'
import { TagRahmen, StatistikBox, TeilenKnopf } from './Tagwerk.jsx'
import { wienDatum, datumAnzeige, aktuelleSerie, spracheImBrowser, liesSicher, schreibSicher } from './tagwerk.js'
import { TAG_KEY, T, tagesWunsch, aufHeute, zaehle, fortschritt, teilText } from './eggonTag.js'

const KEY = 'eggstra-mein-eggon-v1'
const STUNDE = 3600 * 1000
// Veränderung pro Stunde
const RATE = { satt: -4, laune: -3, sauber: -2, energie: -4 }
const SCHLAF_ENERGIE = 18
const MAX_PAUSE = 48 * STUNDE

const ESSEN = [
  { id: 'toast', ic: '🍞', name: 'Toast', satt: 20, laune: 2, sauber: -2 },
  { id: 'speck', ic: '🥓', name: 'Speck', satt: 30, laune: 6, sauber: -8 },
  { id: 'kakao', ic: '🥛', name: 'Kakao', satt: 10, laune: 10, sauber: -4 },
  { id: 'obst', ic: '🍓', name: 'Erdbeere', satt: 12, laune: 4, sauber: 0 },
]

const clamp = (v) => Math.max(0, Math.min(100, v))

function neu(name = 'Eggon') {
  const jetzt = Date.now()
  return { name, geboren: jetzt, zuletzt: jetzt, satt: 80, laune: 80, sauber: 90, energie: 90, schlaeft: false, futter: 0 }
}

// Zeit nachholen, die seit dem letzten Besuch vergangen ist
export function altern(e, jetzt = Date.now()) {
  const dt = Math.min(MAX_PAUSE, Math.max(0, jetzt - e.zuletzt)) / STUNDE
  if (dt <= 0) return { ...e, zuletzt: jetzt }
  const n = { ...e, zuletzt: jetzt }
  n.satt = clamp(e.satt + RATE.satt * dt * (e.schlaeft ? 0.5 : 1))
  n.laune = clamp(e.laune + RATE.laune * dt * (e.schlaeft ? 0.3 : 1))
  n.sauber = clamp(e.sauber + RATE.sauber * dt)
  n.energie = clamp(e.energie + (e.schlaeft ? SCHLAF_ENERGIE : RATE.energie) * dt)
  if (n.schlaeft && n.energie >= 100) n.schlaeft = false // ausgeschlafen
  return n
}

function stimmung(e) {
  if (e.schlaeft) return 'schlaeft'
  if (e.satt < 25) return 'hungrig'
  if (e.energie < 20) return 'muede'
  if (Math.min(e.laune, e.sauber) < 25) return 'traurig'
  return 'froh'
}

function wunsch(e, t = T.de) {
  if (e.schlaeft) return t.traeumt(e.name)
  if (e.satt < 25) return t.hunger
  if (e.energie < 20) return t.muede
  if (e.sauber < 25) return t.dreckig
  if (e.laune < 25) return t.langweilig
  return null
}

const SPRUECHE = [...sprueche.map((s) => s.t), ...eggwoerter.map((w) => `${w.ei}! (${w.wort})`)]

function Balken({ label, wert, ic }) {
  const farbe = wert < 25 ? '#D9534F' : wert < 50 ? '#F2A30E' : '#7BB661'
  return (
    <div className="tama-balken">
      <span className="tb-label">{ic} {label}</span>
      <span className="tb-spur" role="meter" aria-label={label} aria-valuenow={Math.round(wert)} aria-valuemin={0} aria-valuemax={100}>
        <span className="tb-fuell" style={{ width: wert + '%', background: farbe }} />
      </span>
    </div>
  )
}

export default function Tamagotchi() {
  const [sprache, setSprache] = useState(spracheImBrowser)
  const t = T[sprache] || T.de
  const [tag, setTag] = useState(() => aufHeute(liesSicher(TAG_KEY, null), wienDatum()))
  const [e, setE] = useState(() => {
    const alt = lies(KEY, null)
    return alt ? altern(alt) : null
  })
  const [nameEingabe, setNameEingabe] = useState('Eggon')
  const [blase, setBlase] = useState(null)
  const [aktion, setAktion] = useState(null) // Animation
  const [essenOffen, setEssenOffen] = useState(false)
  const blaseTimer = useRef(null)

  // speichern
  useEffect(() => {
    if (e) schreib(KEY, e)
  }, [e])

  useEffect(() => {
    schreibSicher(TAG_KEY, tag)
  }, [tag])

  // Tageswunsch: Aktion zählen (Datum jedes Mal neu, falls über Mitternacht gespielt wird)
  const tagRef = useRef(tag)
  function zaehl(aktion) {
    const r = zaehle(tagRef.current, aktion, wienDatum())
    tagRef.current = r.zustand
    setTag(r.zustand)
    if (r.neuErfuellt) {
      setTimeout(() => {
        klang.tada()
        sag(t.wunschJubel, 3200)
      }, 900)
    }
  }

  // Zeit läuft auch während des Spielens
  useEffect(() => {
    const t = setInterval(() => setE((x) => (x ? altern(x) : x)), 15000)
    const sichtbar = () => {
      if (document.visibilityState === 'visible') setE((x) => (x ? altern(x) : x))
    }
    document.addEventListener('visibilitychange', sichtbar)
    return () => {
      clearInterval(t)
      document.removeEventListener('visibilitychange', sichtbar)
    }
  }, [])

  useEffect(() => () => clearTimeout(blaseTimer.current), [])

  function sag(text, ms = 2600) {
    setBlase(text)
    clearTimeout(blaseTimer.current)
    blaseTimer.current = setTimeout(() => setBlase(null), ms)
  }

  function animiere(a) {
    setAktion(a)
    setTimeout(() => setAktion(null), 700)
  }

  function aendern(f) {
    setE((x) => {
      const n = altern(x)
      return { ...n, ...f(n) }
    })
  }

  if (!e) {
    return (
      <TagRahmen titel={t.titelStart} untertitel={t.unterStart} sprache={sprache} setSprache={setSprache}>
        <form
          className="tama-start"
          onSubmit={(ev) => {
            ev.preventDefault()
            const name = nameEingabe.trim().slice(0, 16) || 'Eggon'
            setE(neu(name))
            klang.tada()
          }}
        >
          <Eggon size={130} mood="staunt" />
          <label htmlFor="tama-name">{t.nameFrage}</label>
          <input id="tama-name" value={nameEingabe} maxLength={16} onChange={(ev) => setNameEingabe(ev.target.value)} />
          <button type="submit" className="btn btn-primary">{t.ausbrueten}</button>
        </form>
      </TagRahmen>
    )
  }

  const tage = Math.floor((Date.now() - e.geboren) / (24 * STUNDE))
  const w = wunsch(e, t)
  const text = blase || w
  const heute = wienDatum()
  const tagJetzt = aufHeute(tag, heute)
  const tw = tagesWunsch(heute)
  const serie = aktuelleSerie(tagJetzt.stat, heute)
  const sprueche = t.sprueche || SPRUECHE

  return (
    <TagRahmen titel={t.titel(e.name)} untertitel={t.alter(tage, e.futter)} sprache={sprache} setSprache={setSprache}>
      <section className={'tw-wunsch' + (tagJetzt.erfuellt ? ' erfuellt' : '')} data-testid="tageswunsch">
        <h2>📅 {t.wunschTitel(datumAnzeige(heute, sprache))}</h2>
        <p>{sprache === 'en' ? `“${tw.en}”` : `„${tw.de}“`}</p>
        <p className="tw-fortschritt">
          {tagJetzt.erfuellt
            ? t.wunschErfuellt
            : fortschritt(tw, tagJetzt.zaehler).map((f) => `${t.aktion[f.aktion] || ''} ${f.ist}/${f.ziel}`).join(' · ')}
        </p>
        {tagJetzt.erfuellt && <TeilenKnopf texte={t} text={teilText({ datum: heute, wunsch: tw, serie, sprache })} />}
      </section>

      <div className={'tama-buehne' + (e.schlaeft ? ' nacht' : '')}>
        {text && <div className="tama-blase" role="status" data-testid="tama-blase">{text}</div>}
        <button
          type="button"
          className={'tama-figur' + (aktion ? ' ' + aktion : '')}
          aria-label={t.streicheln(e.name)}
          onClick={() => {
            if (e.schlaeft) {
              sag(t.nichtWecken)
              return
            }
            klang.plopp()
            animiere('huepf')
            aendern((n) => ({ laune: clamp(n.laune + 3) }))
            sag(sprueche[Math.floor(Math.random() * sprueche.length)])
            zaehl('streicheln')
          }}
        >
          <Eggon size={150} mood={aktion === 'mampf' ? 'hungrig' : stimmung(e)} />
        </button>
        {e.sauber < 40 && !e.schlaeft && <span className="tama-kruemel" aria-hidden="true">· ∙ ·</span>}
      </div>

      <div className="tama-werte">
        <Balken label={t.satt} ic="🍞" wert={e.satt} />
        <Balken label={t.laune} ic="😊" wert={e.laune} />
        <Balken label={t.sauber} ic="🛁" wert={e.sauber} />
        <Balken label={t.energie} ic="⚡" wert={e.energie} />
      </div>

      {essenOffen && !e.schlaeft && (
        <div className="tama-essen" role="group" aria-label={t.essenWahl}>
          {ESSEN.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                if (e.satt >= 98) {
                  sag(t.pappsatt)
                  setEssenOffen(false)
                  return
                }
                klang.mampf()
                animiere('mampf')
                aendern((n) => ({
                  satt: clamp(n.satt + f.satt),
                  laune: clamp(n.laune + f.laune),
                  sauber: clamp(n.sauber + f.sauber),
                  futter: n.futter + 1,
                }))
                sag(f.id === 'speck' ? t.spegg : t.mmh(t.essen[f.id] || f.name))
                setEssenOffen(false)
                zaehl('essen:' + f.id)
              }}
            >
              <span>{f.ic}</span>
              {t.essen[f.id] || f.name}
            </button>
          ))}
        </div>
      )}

      <div className="tama-aktionen">
        <button type="button" disabled={e.schlaeft} onClick={() => setEssenOffen(!essenOffen)}>{t.fuettern}</button>
        <button
          type="button"
          disabled={e.schlaeft}
          onClick={() => {
            if (e.energie < 10) {
              sag(t.zuMuede)
              return
            }
            klang.sprung()
            animiere('huepf')
            aendern((n) => ({ laune: clamp(n.laune + 20), energie: clamp(n.energie - 12), satt: clamp(n.satt - 5) }))
            sag(t.hui)
            zaehl('spielen')
          }}
        >
          {t.spielen}
        </button>
        <button
          type="button"
          disabled={e.schlaeft}
          onClick={() => {
            klang.ding()
            animiere('wackel')
            aendern((n) => ({ sauber: 100, laune: clamp(n.laune - 3) }))
            sag(t.brrr)
            zaehl('baden')
          }}
        >
          {t.baden}
        </button>
        <button
          type="button"
          onClick={() => {
            klang.plopp()
            aendern((n) => ({ schlaeft: !n.schlaeft }))
            setEssenOffen(false)
            sag(e.schlaeft ? t.morgen : t.nacht)
            if (!e.schlaeft) zaehl('schlafen')
          }}
        >
          {e.schlaeft ? t.aufwecken : t.schlafen}
        </button>
      </div>

      <p className="tama-fuss">
        {t.fuss(e.name)}{' '}
        <button
          type="button"
          className="textknopf"
          onClick={() => {
            if (window.confirm(t.neuFrage(e.name))) {
              setE(null)
              try { window.localStorage.removeItem(KEY) } catch { /* egal */ }
            }
          }}
        >
          {t.neuesEi}
        </button>
      </p>

      <StatistikBox
        titel={t.statistik}
        werte={[
          { label: t.statTage, wert: tagJetzt.stat.erfolge },
          { label: t.statSerie, wert: `${serie} 🔥` },
          { label: t.statBeste, wert: tagJetzt.stat.besteSerie },
          { label: t.statHeute, wert: tagJetzt.erfuellt ? t.ja : t.nein },
        ]}
      />
    </TagRahmen>
  )
}
