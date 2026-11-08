// Kleine Geräusche per Web Audio – keine Dateien, also auch offline.
import { lies, schreib } from './speicher.js'

let ctx = null
let stumm = lies('eggstra-stumm', false)

export function audio() {
  if (ctx) return ctx
  const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)
  if (!AC) return null
  try {
    ctx = new AC()
  } catch {
    ctx = null
  }
  return ctx
}

export function istStumm() {
  return stumm
}

export function setStumm(v) {
  stumm = v
  schreib('eggstra-stumm', v)
}

function ton({ f = 440, f2 = null, dauer = 0.12, typ = 'sine', laut = 0.2, wann = 0 }) {
  if (stumm) return
  const a = audio()
  if (!a) return
  if (a.state === 'suspended') a.resume()
  const t = a.currentTime + wann
  const o = a.createOscillator()
  const g = a.createGain()
  o.type = typ
  o.frequency.setValueAtTime(f, t)
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dauer)
  g.gain.setValueAtTime(laut, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dauer)
  o.connect(g).connect(a.destination)
  o.start(t)
  o.stop(t + dauer + 0.02)
}

function rauschen(dauer = 0.08, laut = 0.25, wann = 0, hoch = 1200) {
  if (stumm) return
  const a = audio()
  if (!a) return
  const t = a.currentTime + wann
  const buf = a.createBuffer(1, Math.max(1, Math.floor(a.sampleRate * dauer)), a.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length)
  const s = a.createBufferSource()
  s.buffer = buf
  const filt = a.createBiquadFilter()
  filt.type = 'highpass'
  filt.frequency.value = hoch
  const g = a.createGain()
  g.gain.value = laut
  s.connect(filt).connect(g).connect(a.destination)
  s.start(t)
}

export const klang = {
  plopp: () => ton({ f: 520, f2: 260, dauer: 0.1, typ: 'sine', laut: 0.25 }),
  ding: () => {
    ton({ f: 880, dauer: 0.12, typ: 'triangle', laut: 0.18 })
    ton({ f: 1320, dauer: 0.18, typ: 'triangle', laut: 0.14, wann: 0.08 })
  },
  knack: () => {
    rauschen(0.07, 0.35, 0, 1800)
    ton({ f: 180, f2: 90, dauer: 0.12, typ: 'square', laut: 0.08 })
  },
  sprung: () => ton({ f: 300, f2: 700, dauer: 0.14, typ: 'sine', laut: 0.16 }),
  tada: () => {
    ;[523, 659, 784, 1046].forEach((f, i) => ton({ f, dauer: 0.22, typ: 'triangle', laut: 0.16, wann: i * 0.11 }))
  },
  mampf: () => {
    rauschen(0.05, 0.2, 0, 600)
    rauschen(0.05, 0.2, 0.12, 600)
  },
  // Beat-Bausteine fürs Rhythmus-Spiel (wann = Sekunden ab jetzt)
  kick: (wann = 0) => ton({ f: 150, f2: 45, dauer: 0.18, typ: 'sine', laut: 0.5, wann }),
  hihat: (wann = 0) => rauschen(0.04, 0.12, wann, 6000),
  bass: (f, wann = 0) => ton({ f, dauer: 0.22, typ: 'triangle', laut: 0.16, wann }),
}
