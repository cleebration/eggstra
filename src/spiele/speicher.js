// Kleiner, ausfallsicherer Speicher (localStorage kann in privaten Fenstern fehlen).
export function lies(key, fallback) {
  try {
    const v = window.localStorage.getItem(key)
    return v == null ? fallback : JSON.parse(v)
  } catch {
    return fallback
  }
}

export function schreib(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* egal – Spiel läuft trotzdem */
  }
}

// rnd: optionaler Zufallsgenerator (Tagesaufgabe = fester Seed), sonst Math.random
export function mischen(arr, rnd = Math.random) {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
