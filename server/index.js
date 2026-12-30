import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { createApp } from './app.js'

const PORT = 3003
const dbFile = new URL('./db.json', import.meta.url)
const seedFile = new URL('./seed.json', import.meta.url)

const db = JSON.parse(readFileSync(existsSync(dbFile) ? dbFile : seedFile, 'utf8'))

const app = createApp(db, {
  save: (data) => writeFileSync(dbFile, JSON.stringify(data)),
  getDelay: () => 200 + Math.random() * 600,
})

app.listen(PORT, (error) => {
  if (error) throw error
  console.log(`API: http://localhost:${PORT}/api`)
})
