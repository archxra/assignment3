import { readFileSync } from 'node:fs'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createApp } from './app.js'

const seed = JSON.parse(readFileSync(new URL('./seed.json', import.meta.url), 'utf8'))
const ownSession = seed.sessions.find((s) => s.childId === 1).id
const tokens = {}
let server
let url

const call = (path, role, options = {}) =>
  fetch(url + path, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(role && { Authorization: `Bearer ${tokens[role]}` }) },
  })

const patch = (body) => ({ method: 'PATCH', body: JSON.stringify(body) })

beforeAll(async () => {
  server = createApp(structuredClone(seed)).listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  url = `http://localhost:${server.address().port}/api`
  for (const { role, email, password } of seed.users.slice(0, 3)) {
    const response = await call('/login', null, { method: 'POST', body: JSON.stringify({ email, password }) })
    tokens[role] = (await response.json()).token
  }
})

afterAll(() => server.close())

describe('access to API', () => {
  it.each([
    ['/children', 200, 200, 200],
    ['/children/1', 200, 200, 200],
    ['/children/2', 200, 200, 403],
    ['/children/2/sessions', 200, 200, 403],
    ['/analytics', 200, 200, 403],
    ['/users', 200, 403, 403],
  ])('%s: admin %i, manager %i, user %i', async (path, admin, manager, user) => {
    expect((await call(path, 'admin')).status).toBe(admin)
    expect((await call(path, 'manager')).status).toBe(manager)
    expect((await call(path, 'user')).status).toBe(user)
  })

  it('rejects requests without a valid token', async () => {
    expect((await call('/children')).status).toBe(401)
    expect((await call('/children', 'unknown')).status).toBe(401)
  })

  it('shows a regular user only their own children, even with search', async () => {
    const all = await (await call('/children', 'user')).json()
    expect(all.map((c) => c.id)).toEqual([1, 6])
    const found = await (await call('/children?search=dana', 'user')).json()
    expect(found).toEqual([])
  })

  it('does not open a session through another child', async () => {
    const foreign = seed.sessions.find((s) => s.childId === 2).id
    expect((await call(`/children/1/sessions/${foreign}`, 'user')).status).toBe(404)
  })

  it('lets a manager write notes and a regular user only read them', async () => {
    const path = `/children/1/sessions/${ownSession}`
    expect((await call(path, 'user', patch({ note: 'x' }))).status).toBe(403)
    expect((await call(path, 'manager', patch({ note: 'Take breaks' }))).status).toBe(200)
    expect((await (await call(path, 'user')).json()).note).toBe('Take breaks')
  })

  it('never returns passwords', async () => {
    expect(await (await call('/users', 'admin')).text()).not.toContain('password')
  })

  it('allows only an administrator to change roles, except their own', async () => {
    expect((await call('/users/3', 'user', patch({ role: 'admin' }))).status).toBe(403)
    expect((await call('/users/1', 'admin', patch({ role: 'user' }))).status).toBe(400)
    expect((await call('/users/3', 'admin', patch({ role: 'boss' }))).status).toBe(400)
  })

  it('applies a new role immediately', async () => {
    expect((await call('/users/3', 'admin', patch({ role: 'manager' }))).status).toBe(200)
    expect((await call('/analytics', 'user')).status).toBe(200)
    await call('/users/3', 'admin', patch({ role: 'user' }))
    expect((await call('/analytics', 'user')).status).toBe(403)
  })
})
