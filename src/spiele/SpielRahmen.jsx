import { useState } from 'react'
import { istStumm, setStumm } from './klang.js'
import { TXT } from './tag.js'

// L + onSprache (optional): Spiele mit DE/EN zeigen einen Sprachknopf; ohne bleibt alles deutsch.
export default function SpielRahmen({ titel, untertitel, children, ton = true, L = 'de', onSprache }) {
  const [stumm, setS] = useState(istStumm())
  const T = TXT[L] || TXT.de
  return (
    <main className="spiel">
      <div className="wrap">
        <div className="spiel-kopf">
          <a href="/spiele" className="zurueck">{T.alle}</a>
          <div className="kopf-rechts">
            {onSprache && (
              <button type="button" className="sprach-knopf" title={T.sprachTitel} aria-label={T.sprachTitel} onClick={onSprache} data-testid="sprache">
                {T.sprachKnopf}
              </button>
            )}
            {ton && (
              <button
                type="button"
                className="ton-knopf"
                aria-pressed={stumm}
                aria-label={stumm ? T.tonAn : T.tonAus}
                onClick={() => {
                  setStumm(!stumm)
                  setS(!stumm)
                }}
              >
                {stumm ? '🔇' : '🔊'}
              </button>
            )}
          </div>
        </div>
        <h1 className="spiel-titel">{titel}</h1>
        {untertitel && <p className="spiel-unter">{untertitel}</p>}
        {children}
      </div>
    </main>
  )
}
