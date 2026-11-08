import { useEffect, useRef, useState } from 'react'
import SpielRahmen from './SpielRahmen.jsx'
import Eggon from '../components/Eggon.jsx'
import { eggwoerter, sprueche } from '../data.js'
import { lies, schreib } from './speicher.js'
import { klang } from './klang.js'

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

function wunsch(e) {
  if (e.schlaeft) return 'Pssst … ' + e.name + ' träumt von Frühstück.'
  if (e.satt < 25) return 'Ich hab sooo Hunger! Gibt’s Spegg?'
  if (e.energie < 20) return 'Ich bin müde … Zeit fürs Eierbett.'
  if (e.sauber < 25) return 'Ich bin ganz verkrümelt. Badezeit?'
  if (e.laune < 25) return 'Mir ist langweilig. Spielst du mit mir?'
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
      <SpielRahmen titel="Mein Eggon" untertitel="Dein eigenes Frühstücksei zum Umsorgen. Es merkt sich alles – auch offline.">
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
          <label htmlFor="tama-name">Wie soll dein Ei heißen?</label>
          <input id="tama-name" value={nameEingabe} maxLength={16} onChange={(ev) => setNameEingabe(ev.target.value)} />
          <button type="submit" className="btn btn-primary">Ei ausbrüten</button>
        </form>
      </SpielRahmen>
    )
  }

  const tage = Math.floor((Date.now() - e.geboren) / (24 * STUNDE))
  const w = wunsch(e)
  const text = blase || w

  return (
    <SpielRahmen titel={`Mein ${e.name}`} untertitel={`${tage === 0 ? 'Heute geschlüpft' : `${tage} ${tage === 1 ? 'Tag' : 'Tage'} alt`} · ${e.futter} ${e.futter === 1 ? 'Mahlzeit' : 'Mahlzeiten'}`}>
      <div className={'tama-buehne' + (e.schlaeft ? ' nacht' : '')}>
        {text && <div className="tama-blase" role="status" data-testid="tama-blase">{text}</div>}
        <button
          type="button"
          className={'tama-figur' + (aktion ? ' ' + aktion : '')}
          aria-label={`${e.name} streicheln`}
          onClick={() => {
            if (e.schlaeft) {
              sag('Zzz … (nicht wecken!)')
              return
            }
            klang.plopp()
            animiere('huepf')
            aendern((n) => ({ laune: clamp(n.laune + 3) }))
            sag(SPRUECHE[Math.floor(Math.random() * SPRUECHE.length)])
          }}
        >
          <Eggon size={150} mood={aktion === 'mampf' ? 'hungrig' : stimmung(e)} />
        </button>
        {e.sauber < 40 && !e.schlaeft && <span className="tama-kruemel" aria-hidden="true">· ∙ ·</span>}
      </div>

      <div className="tama-werte">
        <Balken label="Satt" ic="🍞" wert={e.satt} />
        <Balken label="Laune" ic="😊" wert={e.laune} />
        <Balken label="Sauber" ic="🛁" wert={e.sauber} />
        <Balken label="Energie" ic="⚡" wert={e.energie} />
      </div>

      {essenOffen && !e.schlaeft && (
        <div className="tama-essen" role="group" aria-label="Essen auswählen">
          {ESSEN.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                if (e.satt >= 98) {
                  sag('Ich bin pappsatt!')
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
                sag(f.id === 'speck' ? 'Spegg! Leggerschmegger!' : `Mmmh, ${f.name}!`)
                setEssenOffen(false)
              }}
            >
              <span>{f.ic}</span>
              {f.name}
            </button>
          ))}
        </div>
      )}

      <div className="tama-aktionen">
        <button type="button" disabled={e.schlaeft} onClick={() => setEssenOffen(!essenOffen)}>🍽️ Füttern</button>
        <button
          type="button"
          disabled={e.schlaeft}
          onClick={() => {
            if (e.energie < 10) {
              sag('Zu müde zum Spielen …')
              return
            }
            klang.sprung()
            animiere('huepf')
            aendern((n) => ({ laune: clamp(n.laune + 20), energie: clamp(n.energie - 12), satt: clamp(n.satt - 5) }))
            sag('Hui! Eggstrem lustig!')
          }}
        >
          ⚽ Spielen
        </button>
        <button
          type="button"
          disabled={e.schlaeft}
          onClick={() => {
            klang.ding()
            animiere('wackel')
            aendern((n) => ({ sauber: 100, laune: clamp(n.laune - 3) }))
            sag('Brrr, kalt! Aber blitzeblank.')
          }}
        >
          🛁 Baden
        </button>
        <button
          type="button"
          onClick={() => {
            klang.plopp()
            aendern((n) => ({ schlaeft: !n.schlaeft }))
            setEssenOffen(false)
            sag(e.schlaeft ? 'Guten Morgen! Zeit fürs Frühstück.' : 'Gute Nacht …')
          }}
        >
          {e.schlaeft ? '☀️ Aufwecken' : '🌙 Schlafen'}
        </button>
      </div>

      <p className="tama-fuss">
        {e.name} lebt nur auf diesem Gerät. Auch wenn du weg bist, bekommt es Hunger – schau regelmäßig vorbei!{' '}
        <button
          type="button"
          className="textknopf"
          onClick={() => {
            if (window.confirm(`Wirklich neu anfangen? ${e.name} wird dann gegen ein neues Ei getauscht.`)) {
              setE(null)
              try { window.localStorage.removeItem(KEY) } catch { /* egal */ }
            }
          }}
        >
          Neues Ei
        </button>
      </p>
    </SpielRahmen>
  )
}
