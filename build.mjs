// Отбираем только действующие демо. Старые макеты остаются в истории проекта.
import { cpSync, mkdirSync } from 'node:fs'

const pages = [
  'index.html', 'auto.html', 'time.html', 'trip.html', 'form.html',
  'concepts/city-door-b95e31.html',
  'concepts/folio-78d8bf.html',
  ...Array.from({ length: 22 }, (_, i) => String(i + 1).padStart(2, '0') + '.html')
]
mkdirSync('dist/concepts', { recursive: true })
for (const path of ['assets', ...pages]) {
  cpSync(path, 'dist/' + path, { recursive: true })
}
