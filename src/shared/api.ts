import { getToken } from './token'

export type ApiError = { status: number; message: string }

type Options = { method?: string; body?: unknown; signal?: AbortSignal }

export async function request<T>(path: string, { method = 'GET', body, signal }: Options = {}): Promise<T> {
  const token = getToken()
  let response: Response
  try {
    response = await fetch(`/api${path}`, {
      method,
      signal,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw { status: 0, message: 'The server is not available' } satisfies ApiError
  }

  const data = await response.json().catch(() => null)
  if (!response.ok || data === null) {
    throw { status: response.status, message: data?.message ?? 'Something went wrong' } satisfies ApiError
  }
  return data as T
}
