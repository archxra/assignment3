import { writeFileSync } from 'node:fs'

let state = 20261229
function random() {
  state = (state * 1664525 + 1013904223) % 4294967296
  return state / 4294967296
}
const between = (min, max) => min + random() * (max - min)
const pick = (list) => list[Math.floor(random() * list.length)]

const NAMES = ['Aruzhan', 'Alikhan', 'Dana', 'Timur', 'Amina', 'Sanzhar', 'Sofia', 'Artem', 'Madina', 'Daniyar', 'Alina', 'Nurlan']
const LETTERS = ['A', 'B', 'K', 'M', 'S']
const GAMES = [
  { game: 'Block Valley', genre: 'Sandbox', stress: 0.18, weights: [1, 0.4, 0.5] },
  { game: 'Turbo Karts', genre: 'Racing', stress: 0.36, weights: [0.7, 1.6, 0.4] },
  { game: 'Logic Island', genre: 'Puzzle', stress: 0.22, weights: [1.1, 0.9, 0.3] },
  { game: 'Arena Strike', genre: 'Shooter', stress: 0.58, weights: [0.6, 1.8, 0.8] },
  { game: 'Dark Corridor', genre: 'Horror', stress: 0.62, weights: [0.6, 0.6, 2.1] },
]

function createReading(negative, weights) {
  const parts = weights.map((w) => w * between(0.6, 1.4))
  const sum = parts.reduce((a, b) => a + b, 0)
  const [sadness, anger, fear] = parts.map((x) => Math.round((x / sum) * negative * 100))
  const rest = 100 - sadness - anger - fear
  const joy = Math.round(rest * between(0.35, 0.75))
  return { joy, neutral: rest - joy, sadness, anger, fear }
}

function negativeIndex(readings, minutes, age) {
  const values = readings.map((r) => r.sadness * 0.8 + r.anger + r.fear * 0.9)
  const average = values.reduce((a, b) => a + b, 0) / values.length
  const limit = age < 8 ? 45 : age < 12 ? 60 : 90
  const overtime = Math.min(100, (Math.max(0, minutes - limit) / limit) * 100)
  return Math.round(average * 0.6 + Math.max(...values) * 0.25 + overtime * 0.15)
}

const children = NAMES.flatMap((name) => LETTERS.map((letter) => `${name} ${letter}.`)).map((name, i) => ({
  id: i + 1,
  name,
  age: 6 + Math.floor(random() * 10),
}))

const sessions = children
  .flatMap((child) => {
    const mood = between(-0.2, 0.15)
    return Array.from({ length: 12 + Math.floor(random() * 8) }, () => {
      const { game, genre, stress, weights } = pick(GAMES)
      const minutes = Math.round(between(15, 140))
      const readings = Array.from({ length: 12 }, () =>
        createReading(Math.min(0.92, Math.max(0.03, stress + mood + between(-0.12, 0.12))), weights),
      )
      const startedAt = new Date(Date.UTC(2026, 8, 1, 8) + Math.floor(random() * 110 * 1440) * 60000)
      return {
        childId: child.id,
        game,
        genre,
        startedAt: startedAt.toISOString(),
        minutes,
        negativeIndex: negativeIndex(readings, minutes, child.age),
        note: '',
        readings,
      }
    })
  })
  .map((session, i) => ({ id: i + 1, ...session }))

const users = [
  { id: 1, name: 'Yerassyl Seralyuly', email: 'admin@playmood.test', password: 'admin123', role: 'admin', childIds: [] },
  { id: 2, name: 'Aigerim Sadykova', email: 'manager@playmood.test', password: 'manager123', role: 'manager', childIds: [] },
  { id: 3, name: 'Marat Akhmetov', email: 'parent@playmood.test', password: 'parent123', role: 'user', childIds: [1, 6] },
  { id: 4, name: 'Olga Kim', email: 'olga@playmood.test', password: 'olga123', role: 'user', childIds: [31] },
]

writeFileSync(new URL('./seed.json', import.meta.url), JSON.stringify({ users, children, sessions }))
console.log(`${children.length} children, ${sessions.length} sessions`)
