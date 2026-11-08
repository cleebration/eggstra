import Eggon from './Eggon.jsx'
import { spieleListe } from '../spiele/Spiele.jsx'

export default function SpieleTeaser() {
  return (
    <section id="spiele" className="spiele-teaser">
      <div className="wrap teaser-inner">
        <Eggon size={120} />
        <div>
          <span className="eyebrow">Neu: Spielen mit Eggon</span>
          <h2>{spieleListe.length} Spiele rund ums Frühstücksei</h2>
          <p>
            Eggon füttern, Memory, Hüpfen, Rhythmus und das Kartenspiel „Faules Ei“ – kostenlos, ohne Anmeldung
            und auch offline spielbar.
          </p>
          <a className="btn btn-primary" href="/spiele">Zu den Spielen</a>
        </div>
      </div>
    </section>
  )
}
