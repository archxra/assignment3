import { randomUUID } from 'node:crypto'
import express from 'express'
import { ROLE_PERMISSIONS, canReadChild, hasPermission } from './permissions.js'

const getRisk = (index) => (index >= 55 ? 'high' : index >= 35 ? 'medium' : 'low')

const average = (values) =>
  values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : 0

export function createApp(db, { save = () => {}, getDelay = () => 0 } = {}) {
  const app = express()
  const tokens = new Map()

  const toPublicUser = ({ password, ...user }) => ({ ...user, permissions: ROLE_PERMISSIONS[user.role] })
  const toSession = (session) => ({ ...session, risk: getRisk(session.negativeIndex) })
  const toListItem = ({ readings, ...session }) => toSession(session)
  const toChild = (child) => {
    const sessions = db.sessions.filter((s) => s.childId === child.id)
    const averageIndex = average(sessions.map((s) => s.negativeIndex))
    return { ...child, averageIndex, risk: getRisk(averageIndex), sessionCount: sessions.length }
  }

  const requireAuth = (req, res, next) => {
    const token = req.get('Authorization')?.replace('Bearer ', '')
    const user = db.users.find((u) => u.id === tokens.get(token))
    if (!user) return res.status(401).json({ message: 'Please sign in' })
    req.user = user
    req.token = token
    next()
  }

  const requirePermission = (permission) => (req, res, next) => {
    if (!hasPermission(req.user, permission)) return res.status(403).json({ message: 'Access denied' })
    next()
  }

  const loadChild = (req, res, next) => {
    const id = Number(req.params.childId)
    if (!canReadChild(req.user, id)) return res.status(403).json({ message: 'Access denied' })
    req.child = db.children.find((c) => c.id === id)
    if (!req.child) return res.status(404).json({ message: 'Child not found' })
    next()
  }

  const loadSession = (req, res, next) => {
    req.session = db.sessions.find((s) => s.id === Number(req.params.sessionId) && s.childId === req.child.id)
    if (!req.session) return res.status(404).json({ message: 'Session not found' })
    next()
  }

  app.use(express.json())
  app.use((_req, _res, next) => setTimeout(next, getDelay()))

  app.post('/api/login', (req, res) => {
    const { email, password } = req.body ?? {}
    const user = db.users.find((u) => u.email === email && u.password === password)
    if (!user) return res.status(400).json({ message: 'Wrong email or password' })
    const token = randomUUID()
    tokens.set(token, user.id)
    res.json({ token, user: toPublicUser(user) })
  })

  app.use('/api', requireAuth)

  app.get('/api/me', (req, res) => {
    res.json(toPublicUser(req.user))
  })

  app.post('/api/logout', (req, res) => {
    tokens.delete(req.token)
    res.json({})
  })

  app.get('/api/children', (req, res) => {
    const search = String(req.query.search ?? '').trim().toLowerCase()
    const { risk } = req.query
    const children = db.children
      .filter((c) => canReadChild(req.user, c.id) && c.name.toLowerCase().includes(search))
      .map(toChild)
      .filter((c) => !risk || c.risk === risk)
    res.json(children)
  })

  app.get('/api/children/:childId', loadChild, (req, res) => {
    res.json(toChild(req.child))
  })

  app.get('/api/children/:childId/sessions', loadChild, (req, res) => {
    const { genre, risk } = req.query
    const sessions = db.sessions
      .filter((s) => s.childId === req.child.id)
      .map(toListItem)
      .filter((s) => (!genre || s.genre === genre) && (!risk || s.risk === risk))
      .sort((a, b) => b.startedAt.localeCompare(a.startedAt))
    res.json(sessions)
  })

  app.get('/api/children/:childId/sessions/:sessionId', loadChild, loadSession, (req, res) => {
    res.json(toSession(req.session))
  })

  app.patch(
    '/api/children/:childId/sessions/:sessionId',
    requirePermission('notes:write'),
    loadChild,
    loadSession,
    (req, res) => {
      const { note } = req.body ?? {}
      if (typeof note !== 'string' || note.length > 500) {
        return res.status(400).json({ message: 'The note must be up to 500 characters' })
      }
      req.session.note = note.trim()
      save(db)
      res.json(toSession(req.session))
    },
  )

  app.get('/api/analytics', requirePermission('analytics:read'), (_req, res) => {
    const genres = [...new Set(db.sessions.map((s) => s.genre))].sort()
    const ages = [...new Set(db.children.map((c) => c.age))].sort((a, b) => a - b)
    const ageOf = new Map(db.children.map((c) => [c.id, c.age]))
    const indexOf = (sessions) => average(sessions.map((s) => s.negativeIndex))
    res.json({
      byGenre: genres.map((genre) => ({ name: genre, index: indexOf(db.sessions.filter((s) => s.genre === genre)) })),
      byAge: ages.map((age) => ({
        name: String(age),
        index: indexOf(db.sessions.filter((s) => ageOf.get(s.childId) === age)),
      })),
    })
  })

  app.get('/api/users', requirePermission('users:manage'), (_req, res) => {
    res.json(db.users.map(toPublicUser))
  })

  app.patch('/api/users/:userId', requirePermission('users:manage'), (req, res) => {
    const user = db.users.find((u) => u.id === Number(req.params.userId))
    const { role } = req.body ?? {}
    if (!user) return res.status(404).json({ message: 'User not found' })
    if (!Object.hasOwn(ROLE_PERMISSIONS, role)) return res.status(400).json({ message: 'Unknown role' })
    if (user.id === req.user.id) return res.status(400).json({ message: 'You cannot change your own role' })
    user.role = role
    save(db)
    res.json(toPublicUser(user))
  })

  app.use('/api', (_req, res) => {
    res.status(404).json({ message: 'Not found' })
  })

  return app
}
