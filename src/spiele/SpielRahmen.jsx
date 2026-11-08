import { useState } from 'react'
import { istStumm, setStumm } from './klang.js'

export default function SpielRahmen({ titel, untertitel, children, ton = true }) {
  const [stumm, setS] = useState(istStumm())
  return (
    <main className="spiel">
      <div className="wrap">
        <div className="spiel-kopf">
          <a href="/spiele" className="zurueck">← Alle Spiele</a>
          {ton && (
            <button
              type="button"
              className="ton-knopf"
              aria-pressed={stumm}
              aria-label={stumm ? 'Ton einschalten' : 'Ton ausschalten'}
              onClick={() => {
                setStumm(!stumm)
                setS(!stumm)
              }}
            >
              {stumm ? '🔇' : '🔊'}
            </button>
          )}
        </div>
        <h1 className="spiel-titel">{titel}</h1>
        {untertitel && <p className="spiel-unter">{untertitel}</p>}
        {children}
      </div>
    </main>
  )
}
