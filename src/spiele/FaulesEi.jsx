import { useEffect, useRef, useState } from 'react'
import SpielRahmen from './SpielRahmen.jsx'
import Eggon from '../components/Eggon.jsx'
import Speggi from '../components/Speggi.jsx'
import { eggwoerter } from '../data.js'
import { lies, schreib, mischen } from './speicher.js'
import { klang } from './klang.js'

export const PAARE = 8

export function kartenSatz(anzahl = PAARE) {
  const karten = []
  eggwoerter.slice(0, anzahl).forEach((w, i) => {
    karten.push({ id: i * 2, paar: i, ...w })
    karten.push({ id: i * 2 + 1, paar: i, ...w })
  })
  karten.push({ id: 999, paar: -1, faul: true, ei: 'Faules Ei', wort: 'bloß weg damit!', ic: '🤢' })
  return karten
}

// Entfernt alle Paare aus einer Hand, gibt [rest, anzahlPaare] zurück
function paareAblegen(hand) {
  const nachPaar = {}
  hand.forEach((k) => {
    if (k.faul) return
    nachPaar[k.paar] = (nachPaar[k.paar] || 0) + 1
  })
  const weg = new Set(Object.keys(nachPaar).filter((p) => nachPaar[p] >= 2).map(Number))
  return [hand.filter((k) => k.faul || !weg.has(k.paar)), weg.size]
}

function austeilen() {
  const m = mischen(kartenSatz())
  let du = []
  let sp = []
  m.forEach((k, i) => (i % 2 === 0 ? du : sp).push(k))
  const [du2, a] = paareAblegen(du)
  const [sp2, b] = paareAblegen(sp)
  return { du: du2, sp: mischen(sp2), start: `Du legst ${a} Paar${a === 1 ? '' : 'e'} ab, Speggi ${b}. Zieh eine Karte von Speggi!` }
}

export default function FaulesEi() {
  const [stand, setStand] = useState(() => austeilen())
  const [nachricht, setNachricht] = useState(stand.start)
  const [dran, setDran] = useState('du') // du | speggi | ende
  const [verloren, setVerloren] = useState(null) // 'du' | 'speggi'
  const [neu, setNeu] = useState(null)
  const [bilanz, setBilanz] = useState(() => lies('eggstra-faulesei-bilanz', { du: 0, speggi: 0 }))
  const timer = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  function pruefeEnde(du, sp) {
    if (du.length + sp.length > 1) return false
    const verlierer = du.some((k) => k.faul) ? 'du' : 'speggi'
    setVerloren(verlierer)
    setDran('ende')
    const b = { ...bilanz, [verlierer === 'du' ? 'speggi' : 'du']: bilanz[verlierer === 'du' ? 'speggi' : 'du'] + 1 }
    setBilanz(b)
    schreib('eggstra-faulesei-bilanz', b)
    if (verlierer === 'du') {
      klang.knack()
      setNachricht('Oje – du hast das faule Ei! Speggi gewinnt.')
    } else {
      klang.tada()
      setNachricht('Eggszellent! Speggi bleibt auf dem faulen Ei sitzen.')
    }
    return true
  }

  function speggiZieht(du, sp) {
    setDran('speggi')
    timer.current = setTimeout(() => {
      const i = Math.floor(Math.random() * du.length)
      const karte = du[i]
      const duNeu = du.filter((_, j) => j !== i)
      let [spNeu, n] = paareAblegen([...sp, karte])
      spNeu = mischen(spNeu)
      if (karte.faul) {
        klang.plopp()
        setNachricht('Speggi hat dein faules Ei gezogen! Jetzt du.')
      } else if (n) {
        klang.ding()
        setNachricht(`Speggi zieht „${karte.ei}“ und legt ein Paar ab. Du bist dran.`)
      } else {
        klang.plopp()
        setNachricht(`Speggi zieht „${karte.ei}“ – kein Paar. Du bist dran.`)
      }
      setStand({ du: duNeu, sp: spNeu })
      setNeu(null)
      if (!pruefeEnde(duNeu, spNeu)) setDran('du')
    }, 1100)
  }

  function ziehen(i) {
    if (dran !== 'du') return
    const karte = stand.sp[i]
    const spNeu = stand.sp.filter((_, j) => j !== i)
    const [duNeu, n] = paareAblegen([...stand.du, karte])
    setNeu(n ? null : karte.id)
    if (karte.faul) {
      klang.knack()
      setNachricht('Iiih, das faule Ei! Hoffentlich zieht Speggi es zurück …')
    } else if (n) {
      klang.ding()
      setNachricht(`„${karte.ei}“ – Paar! Abgelegt.`)
    } else {
      klang.plopp()
      setNachricht(`Du ziehst „${karte.ei}“. Kein Paar.`)
    }
    setStand({ du: duNeu, sp: spNeu })
    if (!pruefeEnde(duNeu, spNeu)) speggiZieht(duNeu, spNeu)
  }

  function nochmal() {
    clearTimeout(timer.current)
    const s = austeilen()
    setStand(s)
    setNachricht(s.start)
    setDran('du')
    setVerloren(null)
    setNeu(null)
  }

  return (
    <SpielRahmen titel="Faules Ei" untertitel="Zieh Karten von Speggi, leg Paare ab. Wer am Ende das faule Ei hat, verliert.">
      <div className="leiste">
        <span className="zaehler">Du {bilanz.du} : {bilanz.speggi} Speggi</span>
        <a className="zaehler link" href="/spiele/faules-ei/druck">Zum Ausdrucken</a>
      </div>

      <div className="fe-tisch">
        <div className="fe-spieler">
          <Speggi size={34} />
          <strong>Speggi</strong> · {stand.sp.length} {stand.sp.length === 1 ? 'Karte' : 'Karten'}
        </div>
        <div className="fe-hand gegner" data-testid="speggi-hand">
          {stand.sp.map((k, i) => dran === 'ende' ? (
            <div key={k.id} className={'fe-karte' + (k.faul ? ' faul' : '')}>
              <span className="fe-ic">{k.ic}</span>
              <span className="fe-wort">{k.ei}</span>
            </div>
          ) : (
            <button
              key={k.id}
              type="button"
              className="fe-karte rueck"
              disabled={dran !== 'du'}
              onClick={() => ziehen(i)}
              aria-label={`Karte ${i + 1} von Speggi ziehen`}
            >
              🥚
            </button>
          ))}
        </div>

        <p className="fe-nachricht" role="status" data-testid="fe-nachricht">{nachricht}</p>

        <div className="fe-hand" data-testid="deine-hand">
          {stand.du.map((k) => (
            <div key={k.id} className={'fe-karte' + (k.faul ? ' faul' : '') + (neu === k.id ? ' neu' : '')}>
              <span className="fe-ic">{k.ic}</span>
              <span className="fe-wort">{k.ei}</span>
            </div>
          ))}
        </div>
        <div className="fe-spieler">
          <Eggon size={34} mood={verloren === 'du' ? 'traurig' : 'froh'} />
          <strong>Du</strong> · {stand.du.length} {stand.du.length === 1 ? 'Karte' : 'Karten'}
        </div>
      </div>

      {dran === 'ende' && (
        <div className="gewonnen" role="status">
          <Eggon size={80} mood={verloren === 'du' ? 'traurig' : 'staunt'} />
          <div>
            <h2>{verloren === 'du' ? 'Faules Ei erwischt!' : 'Gewonnen!'}</h2>
            <button type="button" className="btn btn-primary" onClick={nochmal}>Neue Runde</button>
          </div>
        </div>
      )}
    </SpielRahmen>
  )
}
