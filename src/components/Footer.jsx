import Logo from './Logo.jsx'

export default function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer>
      <div className="wrap">
        <a href="/" className="footer-brand"><Logo size={22} /></a>
        <p>Frühstück mit Wortwitz · folge auf Instagram &amp; Pinterest</p>
        <div className="footer-links">
          <a href="/spiele">Spiele</a>
          <a href="/newsletter">Newsletter</a>
          <a href="/impressum.html">Impressum</a>
          <a href="/datenschutz.html">Datenschutz</a>
          <a href="https://www.facebook.com/MyEggstra" rel="me noopener" target="_blank">Facebook</a>
        </div>
        <p className="lied-zur-seite"><a href="https://cleebration.com/musik/seit-vierzig-jahren#eggstra-zum-fruehstueck">♪ Das Lied zur Seite: „Eggstra zum Frühstück“ – auf der CD „Seit vierzig Jahren“</a></p>
        <p className="copyright">© {year} eggstra · ein Projekt von cleebration · eggstra.at</p>
      </div>
    </footer>
  )
}
