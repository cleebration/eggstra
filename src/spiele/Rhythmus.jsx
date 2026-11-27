import { useEffect, useRef, useState } from 'react'
import SpielRahmen from './SpielRahmen.jsx'
import Eggon from '../components/Eggon.jsx'
import { song } from '../data.js'
import { audio, istStumm, klang } from './klang.js'
import { lies, schreib } from './speicher.js'
import { TXT, heuteWien, tagesZufall, rhythmusZiel, recordDaily } from './tag.js'
import { useSprache, ModusWahl, TagesZeile, SpielFuss } from './Tagesaufgabe.jsx'

const STATS_KEY = 'eggstra-rhythmus-tag'

const W = 360
const H = 480
const ZIEL = 400
const FALL = 280 // px pro Sekunde
const PERFEKT = 0.09
const GUT = 0.18
const TAKTE = 48
const BASS = [98, 98, 131, 110, 87, 87, 110, 131]

// rnd: Zufall für die Notenfolge – Tagesaufgabe = Seed des Tages (gleicher Takt für alle), sonst Math.random
function noten(bpm, rnd = Math.random) {
  const b = 60 / bpm
  const n = []
  for (let i = 4; i < TAKTE; i++) {
    const dichte = i < 16 ? 0.55 : i < 32 ? 0.75 : 0.9
    if (rnd() < dichte) n.push({ t: i * b, status: null })
    if (i >= 24 && rnd() < 0.22) n.push({ t: (i + 0.5) * b, status: null })
  }
  return n
}

// liefert den Text-Schlüssel (b90/b70/b40/b0) in TXT[L].rhythmus
function bewertung(prozent) {
  if (prozent >= 90) return 'b90'
  if (prozent >= 70) return 'b70'
  if (prozent >= 40) return 'b40'
  return 'b0'
}

export default function Rhythmus() {
  const canvasRef = useRef(null)
  const [phase, setPhase] = useState('bereit')
  const phaseRef = useRef('bereit')
  const [stand, setStand] = useState({ punkte: 0, knacks: 0, serie: 0 })
  const [ergebnis, setErgebnis] = useState(null)
  const [rekord, setRekord] = useState(() => lies('eggstra-rhythmus-rekord', 0))
  const spiel = useRef(null)
  const audioEl = useRef(null)
  const [L, umschalten] = useSprache()
  const LRef = useRef(L)
  LRef.current = L
  const T = TXT[L]
  const R = T.rhythmus
  const [taeglich, setTaeglich] = useState(true)
  const [meldung, setMeldung] = useState(null)
  const [version, setVersion] = useState(0)

  function wahl(tag) {
    stop()
    spiel.current = null
    setTaeglich(tag)
    setMeldung(null)
    setErgebnis(null)
    setStand({ punkte: 0, knacks: 0, serie: 0 })
    setP('bereit')
  }

  function tagesErgebnis(s, prozent) {
    if (!s.tag) return
    const ziel = rhythmusZiel(s.tag)
    const { st, zielNeu } = recordDaily(lies(STATS_KEY, null), s.tag, prozent, prozent >= ziel)
    schreib(STATS_KEY, st)
    setMeldung(zielNeu ? { art: 'geschafft' } : prozent < ziel ? { art: 'knapp', n: ziel - prozent } : null)
    setVersion((v) => v + 1)
  }

  function setP(p) {
    phaseRef.current = p
    setPhase(p)
  }

  function uhr() {
    const s = spiel.current
    if (!s) return 0
    if (s.modus === 'song') return audioEl.current.currentTime - (song.offset || 0)
    if (s.modus === 'ctx') return s.ctx.currentTime - s.t0
    return (performance.now() - s.t0) / 1000
  }

  function stop() {
    const s = spiel.current
    if (s && s.timer) clearInterval(s.timer)
    if (audioEl.current) audioEl.current.pause()
  }

  function start() {
    stop()
    const bpm = song.bpm || 96
    const tag = taeglich ? heuteWien() : null
    const s = { bpm, tag, noten: noten(bpm, tag ? tagesZufall('rhythmus', tag) : Math.random), punkte: 0, knacks: 0, serie: 0, treffer: 0, effekte: [], geplant: 0 }
    if (song.src) {
      if (!audioEl.current) audioEl.current = new Audio(song.src)
      audioEl.current.currentTime = 0
      audioEl.current.muted = istStumm()
      audioEl.current.play().catch(() => {})
      s.modus = 'song'
    } else {
      const ctx = audio()
      if (ctx) {
        if (ctx.state === 'suspended') ctx.resume()
        s.modus = 'ctx'
        s.ctx = ctx
        s.t0 = ctx.currentTime + 0.3
        // Beat-Planer: plant Schläge kurz im Voraus
        s.timer = setInterval(() => {
          const b = 60 / bpm
          const jetzt = ctx.currentTime - s.t0
          while (s.geplant < TAKTE + 2 && s.geplant * b < jetzt + 0.15) {
            const wann = s.t0 + s.geplant * b - ctx.currentTime
            if (wann > -0.02) {
              klang.kick(Math.max(0, wann))
              klang.hihat(Math.max(0, wann + b / 2))
              if (s.geplant % 2 === 0) klang.bass(BASS[(s.geplant / 2) % BASS.length], Math.max(0, wann))
            }
            s.geplant++
          }
        }, 25)
      } else {
        s.modus = 'perf'
        s.t0 = performance.now() + 300
      }
    }
    spiel.current = s
    setStand({ punkte: 0, knacks: 0, serie: 0 })
    setErgebnis(null)
    setMeldung(null)
    setP('laeuft')
  }

  function tippen() {
    if (phaseRef.current !== 'laeuft') return
    const s = spiel.current
    const t = uhr()
    let beste = null
    for (const n of s.noten) {
      if (n.status) continue
      const d = Math.abs(n.t - t)
      if (d <= GUT && (!beste || d < Math.abs(beste.t - t))) beste = n
    }
    if (!beste) return
    const d = Math.abs(beste.t - t)
    if (d <= PERFEKT) {
      beste.status = 'perfekt'
      s.serie++
      s.punkte += 100 + Math.min(s.serie, 20) * 5
      s.effekte.push({ text: TXT[LRef.current].rhythmus.perfekt, t })
    } else {
      beste.status = 'gut'
      s.serie++
      s.punkte += 50
      s.effekte.push({ text: TXT[LRef.current].rhythmus.gut, t })
    }
    s.treffer++
    if (s.modus !== 'ctx') klang.plopp()
    setStand({ punkte: s.punkte, knacks: s.knacks, serie: s.serie })
  }

  useEffect(() => {
    const onKey = (e) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault()
        if (phaseRef.current === 'laeuft') tippen()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      stop()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const cv = canvasRef.current
    const c = cv && cv.getContext ? cv.getContext('2d') : null
    if (!c) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    cv.width = W * dpr
    cv.height = H * dpr
    c.scale(dpr, dpr)
    let raf

    function ei(x, y, kaputt) {
      c.save()
      c.translate(x, y)
      c.beginPath()
      c.ellipse(0, 0, 22, 28, 0, 0, Math.PI * 2)
      c.fillStyle = kaputt ? '#E9DFC9' : '#FBF3E1'
      c.fill()
      c.strokeStyle = '#E0D2B4'
      c.lineWidth = 2
      c.stroke()
      if (kaputt) {
        c.strokeStyle = '#6F6A62'
        c.beginPath()
        c.moveTo(-18, -2); c.lineTo(-8, 4); c.lineTo(0, -4); c.lineTo(8, 4); c.lineTo(18, -2)
        c.stroke()
      } else {
        c.fillStyle = '#262019'
        c.beginPath(); c.arc(-7, -2, 2.6, 0, Math.PI * 2); c.arc(7, -2, 2.6, 0, Math.PI * 2); c.fill()
        c.fillStyle = 'rgba(245,154,154,.7)'
        c.beginPath(); c.ellipse(-12, 6, 4, 2.6, 0, 0, Math.PI * 2); c.ellipse(12, 6, 4, 2.6, 0, 0, Math.PI * 2); c.fill()
      }
      c.restore()
    }

    function bild() {
      const s = spiel.current
      const t = s && phaseRef.current !== 'bereit' ? uhr() : 0
      c.clearRect(0, 0, W, H)
      c.fillStyle = '#FBF3E1'
      c.fillRect(0, 0, W, H)
      // Bahn
      c.fillStyle = '#fff'
      c.fillRect(W / 2 - 50, 0, 100, H)
      // Taktpuls
      if (s) {
        const b = 60 / s.bpm
        const phase = ((t % b) + b) % b / b
        const puls = Math.max(0, 1 - phase * 3)
        c.fillStyle = `rgba(251,210,78,${0.15 + puls * 0.35})`
        c.fillRect(0, ZIEL - 40, W, 80)
      }
      // Eierbecher = Ziel
      c.fillStyle = '#F2A30E'
      c.beginPath()
      c.moveTo(W / 2 - 34, ZIEL + 6)
      c.quadraticCurveTo(W / 2, ZIEL + 58, W / 2 + 34, ZIEL + 6)
      c.closePath()
      c.fill()
      c.fillRect(W / 2 - 8, ZIEL + 30, 16, 26)
      c.fillRect(W / 2 - 26, ZIEL + 54, 52, 8)
      c.strokeStyle = '#E07C00'
      c.lineWidth = 3
      c.beginPath(); c.moveTo(W / 2 - 60, ZIEL); c.lineTo(W / 2 + 60, ZIEL); c.stroke()

      if (s && phaseRef.current === 'laeuft') {
        let offen = false
        for (const n of s.noten) {
          const y = ZIEL - (n.t - t) * FALL
          if (!n.status && t - n.t > GUT) {
            n.status = 'knack'
            s.knacks++
            s.serie = 0
            n.knackZeit = t
            klang.knack()
            setStand({ punkte: s.punkte, knacks: s.knacks, serie: 0 })
          }
          if (!n.status) offen = true
          if (y < -40 || y > H + 40) continue
          if (n.status === 'knack') {
            if (t - n.knackZeit < 0.5) ei(W / 2, ZIEL + 10, true)
          } else if (!n.status) {
            ei(W / 2, y, false)
          }
        }
        s.effekte = s.effekte.filter((e) => t - e.t < 0.6)
        for (const e of s.effekte) {
          c.globalAlpha = 1 - (t - e.t) / 0.6
          c.fillStyle = '#E07C00'
          c.font = '700 26px Fredoka, sans-serif'
          c.textAlign = 'center'
          c.fillText(e.text, W / 2, ZIEL - 60 - (t - e.t) * 60)
          c.globalAlpha = 1
        }
        const letzte = s.noten.length ? s.noten[s.noten.length - 1].t : 0
        if (!offen && t > letzte + 0.8) {
          stop()
          const prozent = s.noten.length ? Math.round((s.treffer / s.noten.length) * 100) : 0
          setErgebnis({ punkte: s.punkte, prozent, text: bewertung(prozent) })
          tagesErgebnis(s, prozent)
          setRekord((r) => {
            if (s.punkte > r) {
              schreib('eggstra-rhythmus-rekord', s.punkte)
              return s.punkte
            }
            return r
          })
          setP('aus')
        }
      }
      raf = requestAnimationFrame(bild)
    }
    raf = requestAnimationFrame(bild)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <SpielRahmen titel={R.titel} untertitel={R.unter(song.title)} L={L} onSprache={umschalten}>
      <div className="leiste">
        <ModusWahl L={L} taeglich={taeglich} onWahl={wahl} />
        <span className="zaehler" data-testid="rh-punkte">{R.punkte}: {stand.punkte}</span>
        <span className="zaehler">{R.serieL}: {stand.serie}</span>
        <span className="zaehler">{R.geknackt}: {stand.knacks}</span>
        <span className="zaehler">{T.rekord}: {rekord}</span>
      </div>
      <div
        className="leinwand-rahmen rhythmus"
        onPointerDown={(e) => {
          e.preventDefault()
          tippen()
        }}
        role="button"
        tabIndex={0}
        aria-label={R.feld}
      >
        <canvas ref={canvasRef} className="leinwand" style={{ aspectRatio: `${W} / ${H}` }} />
        {phase !== 'laeuft' && (
          <div className="overlay">
            {ergebnis ? (
              <>
                <Eggon size={70} mood={ergebnis.prozent >= 40 ? 'froh' : 'traurig'} />
                <h2>{R[ergebnis.text]}</h2>
                <p>{R.ergebnis(ergebnis.punkte, ergebnis.prozent)}</p>
              </>
            ) : (
              <>
                <h2>{R.bereit}</h2>
                <p>{R.tonHinweis}</p>
              </>
            )}
            <button
              type="button"
              className="btn btn-primary"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={start}
            >
              {ergebnis ? R.nochmal : R.start}
            </button>
          </div>
        )}
      </div>
      {taeglich && (
        <TagesZeile
          L={L}
          spiel="rhythmus"
          statsKey={STATS_KEY}
          aufgabe={R.aufgabe(rhythmusZiel(heuteWien()))}
          meldung={meldung && (meldung.art === 'knapp' ? R.knapp(meldung.n) : T.geschafft)}
          version={version}
        />
      )}
      <SpielFuss L={L} />
    </SpielRahmen>
  )
}
