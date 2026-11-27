import { useEffect, useRef, useState } from 'react'
import Eggon from '../components/Eggon.jsx'
import Speggi from '../components/Speggi.jsx'
import { lies, schreib, mischen } from './speicher.js'
import { klang } from './klang.js'
import { PAARE, kartenSatz, paareAblegen, austeilen, tagesAusteilung, leereFeStat, teilText, STAT_KEY, T } from './faulesEiTag.js'
import { wienDatum, datumAnzeige, tagEintragen, aktuelleSerie, heuteErledigt, spracheImBrowser, liesSicher, schreibSicher } from './tagwerk.js'
import { TagRahmen, StatistikBox, TeilenKnopf } from './Tagwerk.jsx'

export { PAARE, kartenSatz }

// Nachrichten werden als [schlüssel, ...werte] gespeichert, damit ein Sprachwechsel sie neu übersetzt.
function text(t, n) {
  const v = t[n[0]]
  return typeof v === 'function' ? v(...n.slice(1)) : v
}

function neuerStand(modus, heute, sprache) {
  if (modus === 'tag') {
    const s = tagesAusteilung(heute, sprache)
    return { du: s.du, sp: s.sp, start: ['start', s.a, s.b], zufall: s.zufall }
  }
  const s = austeilen(mischen, sprache)
  return { du: s.du, sp: s.sp, start: ['start', s.a, s.b], zufall: Math.random }
}

export default function FaulesEi() {
  const [sprache, setSprache] = useState(spracheImBrowser)
  const t = T[sprache] || T.de
  const [heute] = useState(() => wienDatum())
  const [modus, setModus] = useState('frei') // frei | tag
  const [stand, setStand] = useState(() => neuerStand('frei', heute, sprache))
  const [nachricht, setNachricht] = useState(stand.start)
  const [dran, setDran] = useState('du') // du | speggi | ende
  const [verloren, setVerloren] = useState(null) // 'du' | 'speggi'
  const [neu, setNeu] = useState(null)
  const [zuege, setZuege] = useState(0)
  const [bilanz, setBilanz] = useState(() => lies('eggstra-faulesei-bilanz', { du: 0, speggi: 0 }))
  const [stat, setStat] = useState(() => ({ ...leereFeStat(), ...liesSicher(STAT_KEY, {}) }))
  const [gewertet, setGewertet] = useState(false) // diese Runde zählt als Tagesrunde
  const timer = useRef(null)
  const zufall = useRef(stand.zufall)

  useEffect(() => () => clearTimeout(timer.current), [])

  const erledigt = heuteErledigt(stat, heute)

  function pruefeEnde(du, sp, z) {
    if (du.length + sp.length > 1) return false
    const verlierer = du.some((k) => k.faul) ? 'du' : 'speggi'
    setVerloren(verlierer)
    setDran('ende')
    const b = { ...bilanz, [verlierer === 'du' ? 'speggi' : 'du']: bilanz[verlierer === 'du' ? 'speggi' : 'du'] + 1 }
    setBilanz(b)
    schreib('eggstra-faulesei-bilanz', b)
    if (modus === 'tag' && !heuteErledigt(stat, heute)) {
      const gewonnen = verlierer === 'speggi'
      const n = tagEintragen(stat, heute, true)
      n.gewonnen = (stat.gewonnen || 0) + (gewonnen ? 1 : 0)
      n.ergebnis = { datum: heute, gewonnen, zuege: z }
      setStat(n)
      schreibSicher(STAT_KEY, n)
      setGewertet(true)
    }
    if (verlierer === 'du') {
      klang.knack()
      setNachricht(['verloren'])
    } else {
      klang.tada()
      setNachricht(['gewonnenMsg'])
    }
    return true
  }

  function speggiZieht(du, sp, z) {
    setDran('speggi')
    timer.current = setTimeout(() => {
      const i = Math.floor(zufall.current() * du.length)
      const karte = du[i]
      const duNeu = du.filter((_, j) => j !== i)
      let [spNeu, n] = paareAblegen([...sp, karte])
      spNeu = modus === 'tag' ? mischeMit(spNeu) : mischen(spNeu)
      if (karte.faul) {
        klang.plopp()
        setNachricht(['spZiehtFaul'])
      } else if (n) {
        klang.ding()
        setNachricht(['spZiehtPaar', karte.ei])
      } else {
        klang.plopp()
        setNachricht(['spZieht', karte.ei])
      }
      setStand((s) => ({ ...s, du: duNeu, sp: spNeu }))
      setNeu(null)
      if (!pruefeEnde(duNeu, spNeu, z)) setDran('du')
    }, 1100)
  }

  function mischeMit(arr) {
    const a = arr.slice()
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(zufall.current() * (i + 1))
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
  }

  function ziehen(i) {
    if (dran !== 'du') return
    const z = zuege + 1
    setZuege(z)
    const karte = stand.sp[i]
    const spNeu = stand.sp.filter((_, j) => j !== i)
    const [duNeu, n] = paareAblegen([...stand.du, karte])
    setNeu(n ? null : karte.id)
    if (karte.faul) {
      klang.knack()
      setNachricht(['duFaul'])
    } else if (n) {
      klang.ding()
      setNachricht(['duPaar', karte.ei])
    } else {
      klang.plopp()
      setNachricht(['duZieht', karte.ei])
    }
    setStand((s) => ({ ...s, du: duNeu, sp: spNeu }))
    if (!pruefeEnde(duNeu, spNeu, z)) speggiZieht(duNeu, spNeu, z)
  }

  function nochmal(m = modus) {
    clearTimeout(timer.current)
    const s = neuerStand(m, heute, sprache)
    zufall.current = s.zufall
    setModus(m)
    setStand(s)
    setNachricht(s.start)
    setDran('du')
    setVerloren(null)
    setNeu(null)
    setZuege(0)
    setGewertet(false)
  }

  const serie = aktuelleSerie(stat, heute)
  const ergebnisHeute = stat.ergebnis && stat.ergebnis.datum === heute ? stat.ergebnis : null
  const faulName = (k) => (k.faul ? kartenSatz(0, sprache)[0].ei : k.ei)

  return (
    <TagRahmen titel={t.titel} untertitel={t.unter} sprache={sprache} setSprache={setSprache}>
      <div className="tw-modus">
        <div className="umschalter" role="group" aria-label={t.tagesrunde}>
          <button type="button" className={modus === 'frei' ? 'an' : ''} aria-pressed={modus === 'frei'} onClick={() => nochmal('frei')}>{t.frei}</button>
          <button type="button" className={modus === 'tag' ? 'an' : ''} aria-pressed={modus === 'tag'} onClick={() => nochmal('tag')}>📅 {t.tagesrunde}</button>
        </div>
      </div>
      {modus === 'tag' && (
        <p className="tw-hinweis" data-testid="fe-tageshinweis">
          {erledigt && !gewertet ? t.tagesSchonGespielt : t.tagesHinweis(datumAnzeige(heute, sprache))}
        </p>
      )}

      <div className="leiste">
        <span className="zaehler">{t.bilanz(bilanz.du, bilanz.speggi)}</span>
        <a className="zaehler link" href="/spiele/faules-ei/druck">{t.drucken}</a>
      </div>

      <div className="fe-tisch">
        <div className="fe-spieler">
          <Speggi size={34} />
          <strong>Speggi</strong> · {t.karten(stand.sp.length)}
        </div>
        <div className="fe-hand gegner" data-testid="speggi-hand">
          {stand.sp.map((k, i) => dran === 'ende' ? (
            <div key={k.id} className={'fe-karte' + (k.faul ? ' faul' : '')}>
              <span className="fe-ic">{k.ic}</span>
              <span className="fe-wort">{faulName(k)}</span>
            </div>
          ) : (
            <button
              key={k.id}
              type="button"
              className="fe-karte rueck"
              disabled={dran !== 'du'}
              onClick={() => ziehen(i)}
              aria-label={t.zieheKarte(i + 1)}
            >
              🥚
            </button>
          ))}
        </div>

        <p className="fe-nachricht" role="status" data-testid="fe-nachricht">{text(t, nachricht)}</p>

        <div className="fe-hand" data-testid="deine-hand">
          {stand.du.map((k) => (
            <div key={k.id} className={'fe-karte' + (k.faul ? ' faul' : '') + (neu === k.id ? ' neu' : '')}>
              <span className="fe-ic">{k.ic}</span>
              <span className="fe-wort">{faulName(k)}</span>
            </div>
          ))}
        </div>
        <div className="fe-spieler">
          <Eggon size={34} mood={verloren === 'du' ? 'traurig' : 'froh'} />
          <strong>{t.du}</strong> · {t.karten(stand.du.length)}
        </div>
      </div>

      {dran === 'ende' && (
        <div className="gewonnen" role="status">
          <Eggon size={80} mood={verloren === 'du' ? 'traurig' : 'staunt'} />
          <div>
            <h2>{verloren === 'du' ? t.erwischt : t.gewonnen}</h2>
            <div className="tw-knoepfe">
              <button type="button" className="btn btn-primary" onClick={() => nochmal()}>{modus === 'tag' ? t.nochmalUeben : t.neueRunde}</button>
              {modus === 'tag' && ergebnisHeute && (
                <TeilenKnopf texte={t} text={teilText({ ...ergebnisHeute, serie, sprache })} />
              )}
            </div>
          </div>
        </div>
      )}

      <StatistikBox
        titel={t.statistik}
        werte={[
          { label: t.statTage, wert: stat.tage },
          { label: t.statGewonnen, wert: stat.gewonnen || 0 },
          { label: t.statSerie, wert: `${serie} 🔥` },
          { label: t.statBeste, wert: stat.besteSerie },
        ]}
      >
        {ergebnisHeute && dran !== 'ende' && (
          <>
            <p>{t.heute(ergebnisHeute.gewonnen)}</p>
            <TeilenKnopf texte={t} text={teilText({ ...ergebnisHeute, serie, sprache })} />
          </>
        )}
      </StatistikBox>
    </TagRahmen>
  )
}
