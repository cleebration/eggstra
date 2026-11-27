// UI-Bausteine für „Faules Ei“ und „Mein Eggon“ (Auftrag 446): Rahmen mit Sprachwahl,
// Statistik, Teilen-Knopf, Fußzeile. Eigene Datei, damit SpielRahmen.jsx unverändert bleibt.
import { useState } from 'react'
import { istStumm, setStumm } from './klang.js'
import { spracheSetzen, teilen } from './tagwerk.js'
import './tagwerk.css'

const R = {
  de: { zurueck: '← Alle Spiele', tonAn: 'Ton einschalten', tonAus: 'Ton ausschalten', sprache: 'Sprache', impressum: 'Impressum', datenschutz: 'Datenschutz', lokal: 'Spielstände bleiben nur auf diesem Gerät. Keine Anmeldung, keine Analyse.' },
  en: { zurueck: '← All games', tonAn: 'Sound on', tonAus: 'Sound off', sprache: 'Language', impressum: 'Imprint', datenschutz: 'Privacy', lokal: 'Progress stays on this device only. No sign-up, no tracking.' },
}

export function TagRahmen({ titel, untertitel, sprache, setSprache, children }) {
  const r = R[sprache] || R.de
  const [stumm, setS] = useState(istStumm())
  return (
    <main className="spiel" lang={sprache}>
      <div className="wrap">
        <div className="spiel-kopf">
          <a href="/spiele" className="zurueck">{r.zurueck}</a>
          <div className="tw-kopf-rechts">
            <div className="umschalter tw-sprache" role="group" aria-label={r.sprache}>
              {['de', 'en'].map((s) => (
                <button
                  key={s}
                  type="button"
                  className={sprache === s ? 'an' : ''}
                  aria-pressed={sprache === s}
                  onClick={() => {
                    spracheSetzen(s)
                    setSprache(s)
                  }}
                >
                  {s.toUpperCase()}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="ton-knopf"
              aria-pressed={stumm}
              aria-label={stumm ? r.tonAn : r.tonAus}
              onClick={() => {
                setStumm(!stumm)
                setS(!stumm)
              }}
            >
              {stumm ? '🔇' : '🔊'}
            </button>
          </div>
        </div>
        <h1 className="spiel-titel">{titel}</h1>
        {untertitel && <p className="spiel-unter">{untertitel}</p>}
        {children}
        <SpielFuss sprache={sprache} />
      </div>
    </main>
  )
}

export function SpielFuss({ sprache }) {
  const r = R[sprache] || R.de
  return (
    <p className="tw-fuss">
      {r.lokal} · <a href="/impressum.html">{r.impressum}</a> · <a href="/datenschutz.html">{r.datenschutz}</a>
    </p>
  )
}

// werte: [{ label, wert }]
export function StatistikBox({ titel, werte, children }) {
  return (
    <section className="tw-stat" aria-label={titel}>
      <h2>{titel}</h2>
      <dl>
        {werte.map((w) => (
          <div key={w.label}>
            <dt>{w.label}</dt>
            <dd>{w.wert}</dd>
          </div>
        ))}
      </dl>
      {children}
    </section>
  )
}

// texte: { teilen, geteilt, kopiert, teilFehler }
export function TeilenKnopf({ text, texte, className = 'btn' }) {
  const [info, setInfo] = useState(null)
  return (
    <span className="tw-teilen">
      <button
        type="button"
        className={className}
        onClick={async () => {
          const r = await teilen(text)
          setInfo(r === 'geteilt' ? texte.geteilt : r === 'kopiert' ? texte.kopiert : r === 'fehler' ? texte.teilFehler : null)
        }}
      >
        {texte.teilen}
      </button>
      {info && <span className="tw-info" role="status">{info}</span>}
    </span>
  )
}
