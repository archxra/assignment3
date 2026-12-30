export type Role = 'admin' | 'manager' | 'user'
export type Permission =
  | 'children:read-all'
  | 'children:read-own'
  | 'notes:write'
  | 'analytics:read'
  | 'users:manage'
export type Risk = 'low' | 'medium' | 'high'

export type User = {
  id: number
  name: string
  email: string
  role: Role
  permissions: Permission[]
}

export type Child = {
  id: number
  name: string
  age: number
  averageIndex: number
  risk: Risk
  sessionCount: number
}

export type SessionListItem = {
  id: number
  childId: number
  game: string
  genre: string
  startedAt: string
  minutes: number
  negativeIndex: number
  risk: Risk
  note: string
}

export type Reading = Record<'joy' | 'neutral' | 'sadness' | 'anger' | 'fear', number>
export type Session = SessionListItem & { readings: Reading[] }

export type AnalyticsItem = { name: string; index: number }
export type Analytics = { byGenre: AnalyticsItem[]; byAge: AnalyticsItem[] }

export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Administrator',
  manager: 'Manager',
  user: 'Regular user',
}
