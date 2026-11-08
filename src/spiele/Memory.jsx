import { useEffect, useRef, useState } from 'react'
import SpielRahmen from './SpielRahmen.jsx'
import Eggon from '../components/Eggon.jsx'
import { eggwoerter } from '../data.js'
import { lies, schreib, mischen } from './speicher.js'
import { klang } from './klang.js'

const BILDER = [
  ['🥚', 'Ei'], ['🥓', 'Speck'], ['🍞', 'Toast'], ['☕', 'Kaffee'], ['🧂', 'Salz'],
  ['🥐', 'Kipferl'], ['🧈', 'Butter'], ['🍳', 'Spiegelei'], ['🍓', 'Erdbeere'], ['🥛', 'Milch'],
]

function neuesSpiel(modus, paare) {
  let karten = []
  if (modus === 'bilder') {
    mischen(BILDER).slice(0, paare).forEach(([ic, name], i) => {
      karten.push({ paar: i, ic, text: name })
      karten.push({ paar: i, ic, text: name })
    })
  } else {
    mischen(eggwoerter).slice(0, paare).forEach((w, i) => {
      karten.push({ paar: i, ic: '🥚', text: w.ei, egg: true })
      karten.push({ paar: i, ic: w.ic, text: w.wort })
    })
  }
  return mischen(karten).map((k, id) => ({ ...k, id, offen: false, weg: false }))
}

export default function Memory() {
  const [modus, setModus] = useState('bilder')
  const [paare, setPaare] = useState(6)
  const [karten, setKarten] = useState(() => neuesSpiel('bilder', 6))
  const [auswahl, setAuswahl] = useState([])
  const [zuege, setZuege] = useState(0)
  const [rekord, setRekord] = useState(() => lies('eggstra-memory-rekord', {}))
  const sperre = useRef(false)
  const fertig = karten.length > 0 && karten.every((k) => k.weg)
  const rekordKey = modus + paare

  function start(m = modus, p = paare) {
    setModus(m)
    setPaare(p)
    setKarten(neuesSpiel(m, p))
    setAuswahl([])
    setZuege(0)
    sperre.current = false
  }

  useEffect(() => {
    if (!fertig) return
    klang.tada()
    const alt = rekord[rekordKey]
    if (!alt || zuege < alt) {
      const neu = { ...rekord, [rekordKey]: zuege }
      setRekord(neu)
      schreib('eggstra-memory-rekord', neu)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fertig])

  function aufdecken(k) {
    if (sperre.current || k.offen || k.weg) return
    klang.plopp()
    const neu = karten.map((x) => (x.id === k.id ? { ...x, offen: true } : x))
    const sel = [...auswahl, k]
    setKarten(neu)
    if (sel.length < 2) {
      setAuswahl(sel)
      return
    }
    setZuege((z) => z + 1)
    setAuswahl([])
    const [a, b] = sel
    sperre.current = true
    if (a.paar === b.paar) {
      setTimeout(() => {
        klang.ding()
        setKarten((ks) => ks.map((x) => (x.paar === a.paar ? { ...x, weg: true, offen: true } : x)))
        sperre.current = false
      }, 450)
    } else {
      setTimeout(() => {
        setKarten((ks) => ks.map((x) => (x.id === a.id || x.id === b.id ? { ...x, offen: false } : x)))
        sperre.current = false
      }, 1000)
    }
  }

  const spalten = paare <= 6 ? 4 : paare <= 8 ? 4 : 5

  return (
    <SpielRahmen
      titel="Eggon-Memory"
      untertitel={modus === 'bilder' ? 'Finde die gleichen Frühstücksbilder.' : 'Finde das Egg-Wort und seine Auflösung, z. B. „Eggsakt“ und „exakt“.'}
    >
      <div className="leiste">
        <div className="umschalter" role="group" aria-label="Spielart">
          <button type="button" className={modus === 'bilder' ? 'an' : ''} onClick={() => start('bilder', paare)}>Bilder</button>
          <button type="button" className={modus === 'woerter' ? 'an' : ''} onClick={() => start('woerter', paare)}>Egg-Wörter</button>
        </div>
        <div className="umschalter" role="group" aria-label="Anzahl Paare">
          {[4, 6, 8, 10].map((p) => (
            <button key={p} type="button" className={paare === p ? 'an' : ''} onClick={() => start(modus, p)}>{p} Paare</button>
          ))}
        </div>
        <span className="zaehler" data-testid="zuege">Züge: {zuege}{rekord[rekordKey] ? ` · Rekord: ${rekord[rekordKey]}` : ''}</span>
      </div>

      <div className="memory-feld" style={{ '--spalten': spalten }}>
        {karten.map((k) => (
          <button
            key={k.id}
            type="button"
            className={'mem-karte' + (k.offen ? ' offen' : '') + (k.weg ? ' weg' : '')}
            onClick={() => aufdecken(k)}
            aria-label={k.offen ? k.text : 'verdeckte Karte'}
            data-paar={k.paar}
          >
            <span className="mem-innen">
              <span className="mem-rueck" aria-hidden="true">🥚</span>
              <span className="mem-vorn">
                <span className="mem-ic">{k.ic}</span>
                <span className={'mem-text' + (k.egg ? ' egg' : '')}>{k.text}</span>
              </span>
            </span>
          </button>
        ))}
      </div>

      {fertig && (
        <div className="gewonnen" role="status">
          <Eggon size={90} mood="staunt" />
          <div>
            <h2>Eggszellent!</h2>
            <p>Alle Paare in {zuege} Zügen gefunden.</p>
            <button type="button" className="btn btn-primary" onClick={() => start()}>Nochmal spielen</button>
          </div>
        </div>
      )}
    </SpielRahmen>
  )
}
