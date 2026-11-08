import Nav from './components/Nav.jsx'
import Hero from './components/Hero.jsx'
import Sprueche from './components/Sprueche.jsx'
import SpieleTeaser from './components/SpieleTeaser.jsx'
import Shop from './components/Shop.jsx'
import Newsletter from './components/Newsletter.jsx'
import Footer from './components/Footer.jsx'
import Spiele from './spiele/Spiele.jsx'
import Memory from './spiele/Memory.jsx'
import Runner from './spiele/Runner.jsx'
import Rhythmus from './spiele/Rhythmus.jsx'
import FaulesEi from './spiele/FaulesEi.jsx'
import FaulesEiDruck from './spiele/FaulesEiDruck.jsx'
import Tamagotchi from './spiele/Tamagotchi.jsx'
import './spiele/spiele.css'

// Seiten über den Pfad – vercel.json leitet alle Pfade auf index.html.
const SEITEN = {
  '/newsletter': { nav: 'newsletter', el: <Newsletter /> },
  '/spiele': { nav: 'spiele', el: <Spiele /> },
  '/spiele/memory': { nav: 'spiele', el: <Memory /> },
  '/spiele/rette-eggon': { nav: 'spiele', el: <Runner /> },
  '/spiele/rhythmus': { nav: 'spiele', el: <Rhythmus /> },
  '/spiele/faules-ei': { nav: 'spiele', el: <FaulesEi /> },
  '/spiele/faules-ei/druck': { nav: 'spiele', el: <FaulesEiDruck /> },
  '/spiele/eggon': { nav: 'spiele', el: <Tamagotchi /> },
}

export default function App() {
  const pfad = window.location.pathname.replace(/\/+$/, '') || '/'
  const seite = SEITEN[pfad]
  return (
    <>
      <Nav aktiv={seite ? seite.nav : ''} />
      {seite ? (
        seite.el
      ) : (
        <>
          <Hero />
          <Sprueche />
          <SpieleTeaser />
          <Shop />
        </>
      )}
      <Footer />
    </>
  )
}
