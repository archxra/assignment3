const KEY = 'playmood-token'

export const getToken = () => globalThis.localStorage?.getItem(KEY) ?? null

export function saveToken(token: string | null) {
  if (!globalThis.localStorage) return
  if (token) localStorage.setItem(KEY, token)
  else localStorage.removeItem(KEY)
}
