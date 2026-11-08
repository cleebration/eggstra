import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'

// Erzeugt beim Build dist/sw.js: speichert Seite + alle Dateien im Browser,
// damit die Spiele nach dem ersten Besuch auch offline laufen.
function offlinePlugin() {
  return {
    name: 'eggstra-offline',
    apply: 'build',
    generateBundle(_, bundle) {
      const publicDir = path.resolve('public')
      const oeffentlich = fs
        .readdirSync(publicDir)
        .filter((f) => !f.endsWith('.html') && f !== 'robots.txt')
        .map((f) => '/' + f)
      const gebaut = Object.keys(bundle).map((f) => '/' + f).filter((f) => !f.endsWith('.html'))
      const dateien = ['/', ...gebaut, ...oeffentlich]
      const version = crypto.createHash('sha1').update(dateien.join('|')).digest('hex').slice(0, 10)
      const vorlage = fs.readFileSync(path.resolve('sw-vorlage.js'), 'utf8')
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: vorlage.replace('__VERSION__', version).replace('__DATEIEN__', JSON.stringify(dateien)),
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), offlinePlugin()],
})
