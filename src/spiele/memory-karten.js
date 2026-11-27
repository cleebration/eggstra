// Kartensatz fürs Memory – ausgelagert, damit Tagesaufgabe und Test denselben Code nutzen.
import { eggwoerter } from '../data.js'
import { mischen } from './speicher.js'

export const BILDER = [
  ['🥚', 'Ei'], ['🥓', 'Speck'], ['🍞', 'Toast'], ['☕', 'Kaffee'], ['🧂', 'Salz'],
  ['🥐', 'Kipferl'], ['🧈', 'Butter'], ['🍳', 'Spiegelei'], ['🍓', 'Erdbeere'], ['🥛', 'Milch'],
]

// rnd: Zufallsgenerator (Tagesaufgabe = Seed des Tages), sonst Math.random
export function neuesSpiel(modus, paare, rnd = Math.random) {
  let karten = []
  if (modus === 'bilder') {
    mischen(BILDER, rnd).slice(0, paare).forEach(([ic, name], i) => {
      karten.push({ paar: i, ic, text: name })
      karten.push({ paar: i, ic, text: name })
    })
  } else {
    mischen(eggwoerter, rnd).slice(0, paare).forEach((w, i) => {
      karten.push({ paar: i, ic: '🥚', text: w.ei, egg: true })
      karten.push({ paar: i, ic: w.ic, text: w.wort })
    })
  }
  return mischen(karten, rnd).map((k, id) => ({ ...k, id, offen: false, weg: false }))
}
