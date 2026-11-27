import Eggon from '../components/Eggon.jsx'
import Speggi from '../components/Speggi.jsx'

export const spieleListe = [
  {
    href: '/spiele/eggon',
    titel: 'Mein Eggon',
    text: 'Füttere, bade und bespaße dein eigenes Eggon. Es merkt sich alles – auch wenn du weg bist.',
    ab: 'ab 4',
    ic: '🥚',
  },
  {
    href: '/spiele/memory',
    tag: true,
    titel: 'Eggon-Memory',
    text: 'Finde die Paare – mit Frühstücksbildern oder mit Egg-Wörtern und ihrer Auflösung.',
    ab: 'ab 3',
    ic: '🃏',
  },
  {
    href: '/spiele/rette-eggon',
    tag: true,
    titel: 'Rette Eggon!',
    text: 'Eggon kullert über den Frühstückstisch. Spring über Toast und Tassen, Speggi beschützt dich.',
    ab: 'ab 5',
    ic: '🏃',
  },
  {
    href: '/spiele/rhythmus',
    tag: true,
    titel: 'Eier-Rhythmus',
    text: 'Tipp im Takt, wenn das Ei unten ankommt – sonst knackt die Schale.',
    ab: 'ab 6',
    ic: '🥁',
  },
  {
    href: '/spiele/faules-ei',
    titel: 'Faules Ei',
    text: 'Das Kartenspiel gegen Speggi: Paare ablegen – und bloß nicht das faule Ei behalten!',
    ab: 'ab 5',
    ic: '🤢',
  },
]

export default function Spiele() {
  return (
    <main className="spiel">
      <div className="wrap">
        <div className="hub-kopf">
          <div className="hub-figuren" aria-hidden="true">
            <Eggon size={110} />
            <Speggi size={52} />
          </div>
          <span className="eyebrow">Spielen mit Eggon</span>
          <h1 className="spiel-titel">Eggstra-Spiele</h1>
          <p className="spiel-unter">
            Kostenlos, ohne Anmeldung, ohne Werbung. Einmal geöffnet, funktionieren die Spiele auch offline –
            leg sie dir einfach auf den Home-Bildschirm.
          </p>
        </div>
        <div className="hub-grid">
          {spieleListe.map((s) => (
            <a key={s.href} href={s.href} className="hub-karte">
              <span className="hub-ic" aria-hidden="true">{s.ic}</span>
              <span className="hub-ab">{s.ab}</span>
              <h2>{s.titel}</h2>
              <p>{s.text}</p>
              {s.tag && <span className="hub-tag">★ Jeden Tag eine neue Aufgabe – für alle gleich</span>}
              <span className="hub-los">Spielen →</span>
            </a>
          ))}
        </div>
        <p className="hub-druck">
          Lieber am Tisch? <a href="/spiele/faules-ei/druck">„Faules Ei“ zum Ausdrucken</a>
        </p>
      </div>
    </main>
  )
}
