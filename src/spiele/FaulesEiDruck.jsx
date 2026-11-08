import { kartenSatz } from './FaulesEi.jsx'

// Druckbogen: 63 × 88 mm (Spielkarten-Standard), 9 Karten pro A4-Seite.
export default function FaulesEiDruck() {
  const karten = kartenSatz()
  const seiten = []
  for (let i = 0; i < karten.length; i += 9) seiten.push(karten.slice(i, i + 9))

  return (
    <main className="druck">
      <div className="wrap druck-hinweis">
        <a href="/spiele/faules-ei" className="zurueck">← Zum Online-Spiel</a>
        <h1 className="spiel-titel">„Faules Ei“ zum Ausdrucken</h1>
        <p className="spiel-unter">
          {karten.length} Karten (8 Paare + 1 faules Ei) im Spielkarten-Format 63 × 88 mm. Auf A4 drucken
          (Skalierung 100 %, „Tatsächliche Größe“), Rückseiten auf die Rückseite des Blatts, ausschneiden – fertig.
        </p>
        <div className="regeln">
          <h2>Spielregeln (2–5 Spieler, ab 5 Jahren)</h2>
          <ol>
            <li>Alle Karten mischen und reihum verteilen.</li>
            <li>Jeder legt seine Paare (zwei gleiche Egg-Wörter) offen ab.</li>
            <li>Reihum zieht jeder eine verdeckte Karte vom linken Nachbarn. Passt sie, wird das Paar abgelegt.</li>
            <li>Wer am Ende das faule Ei in der Hand hat, verliert – und muss das nächste Frühstücksei köpfen.</li>
          </ol>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => window.print()}>Drucken</button>
      </div>

      {seiten.map((s, i) => (
        <div className="druck-seite" key={'v' + i}>
          {s.map((k) => (
            <div className={'druck-karte' + (k.faul ? ' faul' : '')} key={k.id}>
              <span className="dk-ecke">{k.ic}</span>
              <span className="dk-ic">{k.ic}</span>
              <span className="dk-wort">{k.ei}</span>
              <span className="dk-aufl">{k.faul ? k.wort : '= ' + k.wort}</span>
              <span className="dk-marke">eggstra</span>
            </div>
          ))}
        </div>
      ))}
      {seiten.map((s, i) => (
        <div className="druck-seite rueckseiten" key={'r' + i}>
          {s.map((k) => (
            <div className="druck-karte rueck" key={k.id}>
              <span className="dk-rueck-ei">🥚</span>
              <span className="dk-marke">eggstra</span>
            </div>
          ))}
        </div>
      ))}
    </main>
  )
}
