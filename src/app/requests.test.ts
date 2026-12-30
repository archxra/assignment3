import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { login, logout } from '@/features/auth/authSlice'
import { fetchChildren } from '@/features/children/childrenSlice'
import { createStore } from './store'

type Pending = { url: string; signal?: AbortSignal; reply: (data: unknown, status?: number) => void }
let requests: Pending[]

beforeEach(() => {
  requests = []
  const storage = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
    removeItem: (key: string) => storage.delete(key),
  })
  vi.stubGlobal('fetch', (url: string, { signal }: RequestInit) =>
    new Promise((resolve, reject) => {
      signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')))
      requests.push({
        url,
        signal: signal ?? undefined,
        reply: (data, status = 200) => resolve(new Response(JSON.stringify(data), { status })),
      })
    }),
  )
})

afterEach(() => vi.unstubAllGlobals())

const child = (name: string) => ({ id: 1, name })

it('ignores an old response that arrives after a new one', async () => {
  const store = createStore()
  const first = store.dispatch(fetchChildren('search=a'))
  const second = store.dispatch(fetchChildren('search=al'))
  requests[1].reply([child('new')])
  await second
  requests[0].reply([child('old')])
  await first
  expect(store.getState().children.list.data).toEqual([child('new')])
})

it('aborts the request without showing an error', async () => {
  const store = createStore()
  const request = store.dispatch(fetchChildren('search=a'))
  await Promise.resolve()
  request.abort()
  await request
  expect(requests[0].signal?.aborted).toBe(true)
  expect(store.getState().children.list).toMatchObject({ status: 'idle', error: null })
})

it('stores the error and recovers after a retry', async () => {
  const store = createStore()
  const failed = store.dispatch(fetchChildren(''))
  requests[0].reply({ message: 'Broken' }, 500)
  await failed
  expect(store.getState().children.list).toMatchObject({ status: 'error', error: { status: 500, message: 'Broken' } })
  const retry = store.dispatch(fetchChildren(''))
  requests[1].reply([child('ok')])
  await retry
  expect(store.getState().children.list).toMatchObject({ status: 'success', error: null })
})

it('clears data on logout and ignores responses that were still loading', async () => {
  const store = createStore()
  const signIn = store.dispatch(login({ email: 'a', password: 'b' }))
  requests[0].reply({ token: 't', user: { id: 1, permissions: [] } })
  await signIn
  expect(localStorage.getItem('playmood-token')).toBe('t')
  const loading = store.dispatch(fetchChildren(''))
  const signOut = store.dispatch(logout())
  requests[1].reply([child('private')])
  requests[2].reply({})
  await Promise.all([loading, signOut])
  expect(store.getState().children.list.data).toBeNull()
  expect(localStorage.getItem('playmood-token')).toBeNull()
})

it('signs the user out when the token is no longer valid', async () => {
  localStorage.setItem('playmood-token', 'old')
  const store = createStore()
  const request = store.dispatch(fetchChildren(''))
  requests[0].reply({ message: 'Please sign in' }, 401)
  await request
  expect(store.getState().auth.token).toBeNull()
})
