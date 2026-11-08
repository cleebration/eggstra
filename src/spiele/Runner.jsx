import { useEffect, useRef, useState } from 'react'
import SpielRahmen from './SpielRahmen.jsx'
import { lies, schreib } from './speicher.js'
import { klang } from './klang.js'

const W = 800
const H = 320
const BODEN = 262
const EX = 120 // Eggons x-Position
const SCHWERKRAFT = 2300
const SPRUNG = -860

const HINDERNISSE = [
  { typ: 'toast', w: 46, h: 42 },
  { typ: 'tasse', w: 40, h: 40 },
  { typ: 'salz', w: 24, h: 58 },
]

function neuerZustand() {
  return {
    y: 0, // Höhe über Boden (negativ = oben)
    vy: 0,
    tempo: 330,
    weg: 0,
    punkte: 0,
    dinge: [],
    naechstes: 1.2,
    schild: false,
    dreh: 0,
    blinken: 0,
    zeit: 0,
  }
}

function zeichneEggon(c, x, y, dreh, schild, blinken, aus) {
  c.save()
  c.translate(x, y)
  c.rotate(Math.sin(dreh) * 0.12)
  if (schild) {
    c.beginPath()
    c.arc(0, -36, 48, 0, Math.PI * 2)
    c.fillStyle = 'rgba(201,83,58,.12)'
    c.fill()
    c.strokeStyle = 'rgba(201,83,58,.55)'
    c.lineWidth = 3
    c.stroke()
  }
  if (blinken > 0 && Math.floor(blinken * 20) % 2 === 0) c.globalAlpha = 0.4
  // Ärmchen
  c.strokeStyle = '#262019'
  c.lineWidth = 3
  c.lineCap = 'round'
  c.beginPath()
  c.moveTo(-30, -26); c.quadraticCurveTo(-40, -26, -42, -36)
  c.moveTo(30, -26); c.quadraticCurveTo(40, -26, 42, -36)
  c.stroke()
  // Schale
  c.beginPath()
  c.ellipse(0, -36, 31, 38, 0, 0, Math.PI * 2)
  c.fillStyle = '#FBF3E1'
  c.fill()
  c.strokeStyle = '#E0D2B4'
  c.lineWidth = 2
  c.stroke()
  // Dotter oben
  c.beginPath()
  c.ellipse(0, -66, 18, 7, 0, 0, Math.PI * 2)
  c.fillStyle = '#fff'
  c.fill()
  c.beginPath()
  c.ellipse(0, -68, 10, 6, 0, 0, Math.PI * 2)
  c.fillStyle = '#F2A30E'
  c.fill()
  // Gesicht
  c.fillStyle = 'rgba(245,154,154,.7)'
  c.beginPath(); c.ellipse(-17, -26, 6, 4, 0, 0, Math.PI * 2); c.fill()
  c.beginPath(); c.ellipse(17, -26, 6, 4, 0, 0, Math.PI * 2); c.fill()
  c.fillStyle = '#262019'
  if (aus) {
    c.lineWidth = 3
    ;[-11, 11].forEach((ax) => {
      c.beginPath(); c.moveTo(ax - 4, -42); c.lineTo(ax + 4, -34); c.moveTo(ax + 4, -42); c.lineTo(ax - 4, -34); c.stroke()
    })
  } else {
    c.beginPath(); c.arc(-11, -38, 4, 0, Math.PI * 2); c.fill()
    c.beginPath(); c.arc(11, -38, 4, 0, Math.PI * 2); c.fill()
  }
  c.beginPath()
  c.lineWidth = 3
  if (aus) c.arc(0, -16, 6, Math.PI * 1.1, Math.PI * 1.9)
  else c.arc(0, -26, 7, Math.PI * 0.15, Math.PI * 0.85)
  c.stroke()
  c.restore()
}

function zeichneDing(c, d) {
  const x = d.x
  const y = d.typ === 'speggi' ? d.y : BODEN - d.h
  c.save()
  if (d.typ === 'toast') {
    c.fillStyle = '#B9762F'
    c.beginPath()
    c.roundRect(x, y, d.w, d.h, [16, 16, 4, 4])
    c.fill()
    c.fillStyle = '#F3D9A4'
    c.beginPath()
    c.roundRect(x + 6, y + 6, d.w - 12, d.h - 10, [12, 12, 3, 3])
    c.fill()
  } else if (d.typ === 'tasse') {
    c.strokeStyle = '#262019'
    c.lineWidth = 4
    c.beginPath(); c.arc(x + d.w, y + 18, 9, -Math.PI / 2, Math.PI / 2); c.stroke()
    c.fillStyle = '#fff'
    c.beginPath(); c.roundRect(x, y, d.w, d.h, [3, 3, 12, 12]); c.fill()
    c.strokeStyle = '#D9DCE2'; c.lineWidth = 2; c.stroke()
    c.fillStyle = '#F2A30E'
    c.fillRect(x, y + 12, d.w, 6)
  } else if (d.typ === 'salz') {
    c.fillStyle = '#ECEEF1'
    c.beginPath(); c.roundRect(x, y + 10, d.w, d.h - 10, 6); c.fill()
    c.strokeStyle = '#B5BAC3'; c.lineWidth = 2; c.stroke()
    c.fillStyle = '#9AA1AC'
    c.beginPath(); c.roundRect(x - 2, y, d.w + 4, 14, [8, 8, 2, 2]); c.fill()
  } else if (d.typ === 'speggi') {
    c.translate(x + d.w / 2, y + d.h / 2)
    c.rotate(Math.sin(d.wackel) * 0.3)
    c.fillStyle = '#C9533A'
    c.beginPath()
    c.moveTo(-8, -22)
    c.quadraticCurveTo(0, -11, -8, 0)
    c.quadraticCurveTo(-16, 11, -8, 22)
    c.lineTo(8, 22)
    c.quadraticCurveTo(0, 11, 8, 0)
    c.quadraticCurveTo(16, -11, 8, -22)
    c.closePath()
    c.fill()
    c.fillStyle = '#262019'
    c.beginPath(); c.arc(-4, -4, 2.2, 0, Math.PI * 2); c.arc(4, -4, 2.2, 0, Math.PI * 2); c.fill()
  }
  c.restore()
}

export default function Runner() {
  const canvasRef = useRef(null)
  const zustand = useRef(neuerZustand())
  const [phase, setPhase] = useState('bereit') // bereit | laeuft | aus
  const phaseRef = useRef('bereit')
  const [punkte, setPunkte] = useState(0)
  const [rekord, setRekord] = useState(() => lies('eggstra-runner-rekord', 0))

  function setP(p) {
    phaseRef.current = p
    setPhase(p)
  }

  function start() {
    zustand.current = neuerZustand()
    setPunkte(0)
    setP('laeuft')
  }

  function springen() {
    if (phaseRef.current !== 'laeuft') {
      start()
      return
    }
    const z = zustand.current
    if (z.y >= -2) {
      z.vy = SPRUNG
      klang.sprung()
    }
  }

  useEffect(() => {
    const onKey = (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault()
        springen()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const cv = canvasRef.current
    const c = cv && cv.getContext ? cv.getContext('2d') : null
    if (!c) return
    if (!c.roundRect) {
      c.roundRect = function (x, y, w, h) { this.rect(x, y, w, h) }
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    cv.width = W * dpr
    cv.height = H * dpr
    c.scale(dpr, dpr)
    let raf
    let letzte = performance.now()
    let anzeige = 0

    function schritt(jetzt) {
      const dt = Math.min(0.05, (jetzt - letzte) / 1000)
      letzte = jetzt
      const z = zustand.current
      const laeuft = phaseRef.current === 'laeuft'

      if (laeuft) {
        z.zeit += dt
        z.tempo = Math.min(720, 330 + z.zeit * 9)
        z.weg += z.tempo * dt
        z.punkte += z.tempo * dt * 0.02
        z.dreh += dt * (z.tempo / 40)
        z.vy += SCHWERKRAFT * dt
        z.y = Math.min(0, z.y + z.vy * dt)
        if (z.y === 0) z.vy = 0
        if (z.blinken > 0) z.blinken -= dt

        z.naechstes -= dt
        if (z.naechstes <= 0) {
          if (Math.random() < 0.14 && !z.schild) {
            z.dinge.push({ typ: 'speggi', x: W + 20, y: BODEN - 170, w: 26, h: 46, wackel: 0 })
          } else {
            const h = HINDERNISSE[Math.floor(Math.random() * HINDERNISSE.length)]
            z.dinge.push({ ...h, x: W + 20 })
            if (z.zeit > 25 && Math.random() < 0.25) {
              const h2 = HINDERNISSE[Math.floor(Math.random() * 2)]
              z.dinge.push({ ...h2, x: W + 20 + h.w + 8 })
            }
          }
          const luecke = 0.95 + Math.random() * 0.9
          z.naechstes = Math.max(0.6, luecke * (420 / z.tempo) * 1.4)
        }

        const ey = BODEN + z.y
        const box = { l: EX - 24, r: EX + 24, o: ey - 70, u: ey - 4 }
        for (const d of z.dinge) {
          d.x -= z.tempo * dt
          if (d.typ === 'speggi') d.wackel += dt * 6
          if (d.trifft) continue
          const dy = d.typ === 'speggi' ? d.y : BODEN - d.h
          const hit = box.r > d.x + 4 && box.l < d.x + d.w - 4 && box.u > dy + 4 && box.o < dy + d.h
          if (!hit) continue
          d.trifft = true
          if (d.typ === 'speggi') {
            z.schild = true
            z.punkte += 5
            klang.ding()
          } else if (z.blinken > 0) {
            // gerade getroffen – kurz unverwundbar
          } else if (z.schild) {
            z.schild = false
            z.blinken = 1.2
            klang.knack()
          } else {
            klang.knack()
            setP('aus')
            const p = Math.floor(z.punkte)
            setRekord((r) => {
              if (p > r) {
                schreib('eggstra-runner-rekord', p)
                return p
              }
              return r
            })
          }
        }
        z.dinge = z.dinge.filter((d) => d.x > -80 && !(d.typ === 'speggi' && d.trifft))
        anzeige += dt
        if (anzeige > 0.1) {
          anzeige = 0
          setPunkte(Math.floor(z.punkte))
        }
      }

      // Zeichnen
      c.clearRect(0, 0, W, H)
      const himmel = c.createLinearGradient(0, 0, 0, H)
      himmel.addColorStop(0, '#FBF3E1')
      himmel.addColorStop(1, '#F6E6C4')
      c.fillStyle = himmel
      c.fillRect(0, 0, W, H)
      // Fenster-Sonne
      c.fillStyle = 'rgba(251,210,78,.55)'
      c.beginPath(); c.arc(660, 70, 34, 0, Math.PI * 2); c.fill()
      // Tischtuch (Karomuster, scrollt)
      c.fillStyle = '#fff'
      c.fillRect(0, BODEN, W, H - BODEN)
      const off = -(z.weg % 40)
      c.fillStyle = 'rgba(224,124,0,.18)'
      for (let x = off; x < W; x += 40) c.fillRect(x, BODEN, 20, H - BODEN)
      for (let y = BODEN + 10; y < H; y += 20) c.fillRect(0, y, W, 10)
      c.fillStyle = '#E07C00'
      c.fillRect(0, BODEN, W, 3)

      for (const d of z.dinge) zeichneDing(c, d)
      zeichneEggon(c, EX, BODEN + z.y, z.dreh, z.schild, z.blinken, phaseRef.current === 'aus')

      raf = requestAnimationFrame(schritt)
    }
    raf = requestAnimationFrame(schritt)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <SpielRahmen titel="Rette Eggon!" untertitel="Tippen, Klicken oder Leertaste = springen. Speggi gibt dir einen Schutzschild.">
      <div className="leiste">
        <span className="zaehler" data-testid="punkte">Punkte: {punkte}</span>
        <span className="zaehler">Rekord: {rekord}</span>
      </div>
      <div
        className="leinwand-rahmen"
        onPointerDown={(e) => {
          e.preventDefault()
          springen()
        }}
        role="button"
        tabIndex={0}
        aria-label="Spielfeld – tippen zum Springen"
      >
        <canvas ref={canvasRef} className="leinwand" style={{ aspectRatio: `${W} / ${H}` }} />
        {phase !== 'laeuft' && (
          <div className="overlay">
            {phase === 'aus' ? (
              <>
                <h2>Eggon ist gekullert!</h2>
                <p>{punkte} Punkte{punkte >= rekord && punkte > 0 ? ' – neuer Rekord!' : ''}</p>
              </>
            ) : (
              <h2>Bereit zum Kullern?</h2>
            )}
            <button
              type="button"
              className="btn btn-primary"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={start}
            >
              {phase === 'aus' ? 'Nochmal' : 'Los geht’s'}
            </button>
          </div>
        )}
      </div>
    </SpielRahmen>
  )
}
