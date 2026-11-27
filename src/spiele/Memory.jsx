import { useEffect, useRef, useState } from 'react'
import SpielRahmen from './SpielRahmen.jsx'
import Eggon from '../components/Eggon.jsx'
import { lies, schreib } from './speicher.js'
import { klang } from './klang.js'
import { neuesSpiel } from './memory-karten.js'
import { TXT, MEMORY_PAARE, heuteWien, tagesZufall, recordDaily } from './tag.js'
import { useSprache, ModusWahl, TagesZeile, SpielFuss } from './Tagesaufgabe.jsx'

const STATS_KEY = 'eggstra-memory-tag'
const tagesSpiel = () => neuesSpiel('bilder', MEMORY_PAARE, tagesZufall('memory', heuteWien()))

export default function Memory() {
  const [L, umschalten] = useSprache()
  const T = TXT[L]
  const M = T.memory
  const [taeglich, setTaeglich] = useState(true)
  const [modus, setModus] = useState('bilder')
  const [paare, setPaare] = useState(MEMORY_PAARE)
  const [karten, setKarten] = useState(tagesSpiel)
  const [version, setVersion] = useState(0)
  const [meldung, setMeldung] = useState('')
  const [auswahl, setAuswahl] = useState([])
  const [zuege, setZuege] = useState(0)
  const [rekord, setRekord] = useState(() => lies('eggstra-memory-rekord', {}))
  const sperre = useRef(false)
  const fertig = karten.length > 0 && karten.every((k) => k.weg)
  const rekordKey = modus + paare

  function start(m = modus, p = paare, tag = false) {
    setTaeglich(tag)
    setModus(m)
    setPaare(p)
    setKarten(tag ? tagesSpiel() : neuesSpiel(m, p))
    setMeldung('')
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
    if (taeglich) {
      const day = heuteWien()
      const { st, zielNeu } = recordDaily(lies(STATS_KEY, null), day, zuege, true, true)
      schreib(STATS_KEY, st)
      setMeldung(zielNeu ? 'geschafft' : '')
      setVersion((v) => v + 1)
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
    <SpielRahmen titel={M.titel} untertitel={modus === 'bilder' ? M.unterBilder : M.unterWoerter} L={L} onSprache={umschalten}>
      <div className="leiste">
        <ModusWahl L={L} taeglich={taeglich} onWahl={(tag) => start(tag ? 'bilder' : modus, tag ? MEMORY_PAARE : paare, tag)} />
        {!taeglich && (
          <>
            <div className="umschalter" role="group" aria-label={M.art}>
              <button type="button" className={modus === 'bilder' ? 'an' : ''} onClick={() => start('bilder', paare)}>{M.bilder}</button>
              <button type="button" className={modus === 'woerter' ? 'an' : ''} onClick={() => start('woerter', paare)}>{M.woerter}</button>
            </div>
            <div className="umschalter" role="group" aria-label={M.anzahl}>
              {[4, 6, 8, 10].map((p) => (
                <button key={p} type="button" className={paare === p ? 'an' : ''} onClick={() => start(modus, p)}>{M.paare(p)}</button>
              ))}
            </div>
          </>
        )}
        <span className="zaehler" data-testid="zuege">{M.zuege}: {zuege}{rekord[rekordKey] ? ` · ${T.rekord}: ${rekord[rekordKey]}` : ''}</span>
      </div>

      <div className="memory-feld" style={{ '--spalten': spalten }}>
        {karten.map((k) => (
          <button
            key={k.id}
            type="button"
            className={'mem-karte' + (k.offen ? ' offen' : '') + (k.weg ? ' weg' : '')}
            onClick={() => aufdecken(k)}
            aria-label={k.offen ? (k.egg || modus !== 'bilder' ? k.text : M.namen[k.text] || k.text) : M.verdeckt}
            data-paar={k.paar}
          >
            <span className="mem-innen">
              <span className="mem-rueck" aria-hidden="true">🥚</span>
              <span className="mem-vorn">
                <span className="mem-ic">{k.ic}</span>
                <span className={'mem-text' + (k.egg ? ' egg' : '')}>{modus === 'bilder' ? M.namen[k.text] || k.text : k.text}</span>
              </span>
            </span>
          </button>
        ))}
      </div>

      {fertig && (
        <div className="gewonnen" role="status">
          <Eggon size={90} mood="staunt" />
          <div>
            <h2>{M.jubel}</h2>
            <p>{M.alle(zuege)}</p>
            <button type="button" className="btn btn-primary" onClick={() => start(modus, paare, taeglich)}>{M.nochmal}</button>
          </div>
        </div>
      )}

      {taeglich && <TagesZeile L={L} spiel="memory" statsKey={STATS_KEY} aufgabe={M.aufgabe(MEMORY_PAARE)} meldung={meldung && T[meldung]} version={version} />}
      <SpielFuss L={L} />
    </SpielRahmen>
  )
}
