import { useEffect, useState } from 'react'
import { TXT, sprache, heuteWien, kurzDatum, currentStreak, heute, normal, shareText } from './tag.js'
import { lies } from './speicher.js'

// Bausteine der Ausbaustufe (Auftrag 446): Sprache, Tagesaufgaben-Zeile mit Statistik/Teilen, Fußzeile.

const aktSprache = () => {
  try {
    return sprache(document.cookie, navigator.language)
  } catch {
    return 'de'
  }
}

export function setzeSprache(L) {
  try {
    const dom = /(^|\.)cleebration\.com$/.test(location.hostname) ? '; domain=.cleebration.com' : ''
    document.cookie = 'cleeb_lang=' + L + '; path=/; max-age=31536000; SameSite=Lax' + dom
  } catch {
    /* ohne Cookie gilt die Sprache nur bis zum Neuladen */
  }
  try {
    document.dispatchEvent(new CustomEvent('cleebration-sprache', { detail: L }))
  } catch {
    /* egal */
  }
}

// Liefert [L, umschalten]; setzt <html lang> und stellt beim Verlassen wieder auf Deutsch.
export function useSprache() {
  const [L, setL] = useState(aktSprache)
  useEffect(() => {
    const pruef = (e) => setL(e && e.detail ? e.detail : aktSprache())
    document.addEventListener('cleebration-sprache', pruef)
    return () => {
      document.removeEventListener('cleebration-sprache', pruef)
      document.documentElement.lang = 'de'
    }
  }, [])
  useEffect(() => {
    document.documentElement.lang = L
  }, [L])
  const umschalten = () => {
    const neu = L === 'de' ? 'en' : 'de'
    setzeSprache(neu)
    setL(neu)
  }
  return [L, umschalten]
}

// Umschalter Tagesaufgabe | Frei spielen
export function ModusWahl({ L, taeglich, onWahl }) {
  const T = TXT[L]
  return (
    <div className="umschalter" role="group" aria-label={T.modus}>
      <button type="button" className={taeglich ? 'an' : ''} aria-pressed={taeglich} onClick={() => onWahl(true)} data-testid="modus-tag">
        ★ {T.tagesaufgabe}
      </button>
      <button type="button" className={!taeglich ? 'an' : ''} aria-pressed={!taeglich} onClick={() => onWahl(false)}>
        {T.frei}
      </button>
    </div>
  )
}

// Zeile unter dem Spiel: Aufgabe des Tages, Status, Statistik und Teilen.
// statsKey = localStorage-Schlüssel, version = erhöhen, wenn neu gespeichert wurde.
export function TagesZeile({ L, spiel, statsKey, aufgabe, meldung, version }) {
  const T = TXT[L]
  const [offen, setOffen] = useState(false)
  const [hinweis, setHinweis] = useState('')
  const [st, setSt] = useState(() => normal(lies(statsKey, null)))
  const day = heuteWien()
  useEffect(() => {
    setSt(normal(lies(statsKey, null)))
  }, [statsKey, version])
  useEffect(() => setHinweis(''), [version, L])
  const t = heute(st, day)
  const serie = currentStreak(st, day)

  async function teilen() {
    const text = shareText(spiel, st, day, L)
    try {
      if (navigator.share) {
        await navigator.share({ text })
        return
      }
    } catch {
      return
    }
    try {
      await navigator.clipboard.writeText(text)
      setHinweis(T.kopiert)
    } catch {
      setHinweis(text)
    }
  }

  const tief = spiel === 'memory'
  const zeige = (v) => (v == null ? '–' : spiel === 'rhythmus' ? v + ' %' : v)
  return (
    <section className="tages-zeile" aria-label={T.tagesaufgabe} data-testid="tages-zeile">
      <p className="tz-text">
        <strong>★ {T.fuerAlle(kurzDatum(day, L))}</strong> {aufgabe}
      </p>
      {(meldung || t.geschafft) && (
        <p className="tz-meldung" role="status">
          {meldung || T.schonGeschafft}
          {t.geschafft && serie ? ' · ' + T.serie(serie) : ''}
        </p>
      )}
      <div className="tz-knoepfe">
        <button type="button" className="btn btn-ghost tz-knopf" aria-expanded={offen} onClick={() => setOffen(!offen)}>
          {offen ? T.schliessen : T.statistik}
        </button>
        <button type="button" className="btn btn-primary tz-knopf" onClick={teilen} disabled={!t.versuche}>
          {T.teilen}
        </button>
      </div>
      {hinweis && <p className="tz-hinweis" role="status">{hinweis}</p>}
      {offen && (
        <dl className="tz-stats" data-testid="statistik">
          <div><dt>{T.inFolge}</dt><dd>{serie}</dd></div>
          <div><dt>{T.laengste}</dt><dd>{st.daily.best || 0}</dd></div>
          <div><dt>{T.ziele}</dt><dd>{st.ziele || 0}</dd></div>
          <div><dt>{T.spiele}</dt><dd>{st.spiele || 0}</dd></div>
          <div><dt>{T.heuteBest}</dt><dd>{zeige(t.best)}</dd></div>
          <div><dt>{T.rekord}{tief ? ' ↓' : ''}</dt><dd>{zeige(st.rekord)}</dd></div>
        </dl>
      )}
    </section>
  )
}

export function SpielFuss({ L }) {
  const T = TXT[L]
  return (
    <p className="sp-fuss">
      {T.fuss} · <a href="https://store.cleebration.com/?k=spiele">{T.mehr}</a> · <a href="/impressum.html">{T.imp}</a> ·{' '}
      <a href="/datenschutz.html">{T.ds}</a>
    </p>
  )
}
