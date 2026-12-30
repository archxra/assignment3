import { combineReducers, configureStore } from '@reduxjs/toolkit'
import type { Action } from '@reduxjs/toolkit'
import { analyticsReducer } from '@/features/analytics/analyticsSlice'
import { authReducer, signedOut } from '@/features/auth/authSlice'
import { childrenReducer } from '@/features/children/childrenSlice'
import { sessionsReducer } from '@/features/sessions/sessionsSlice'
import { usersReducer } from '@/features/users/usersSlice'
import { saveToken } from '@/shared/token'

const appReducer = combineReducers({
  auth: authReducer,
  children: childrenReducer,
  sessions: sessionsReducer,
  analytics: analyticsReducer,
  users: usersReducer,
})

const rootReducer = (state: ReturnType<typeof appReducer> | undefined, action: Action) =>
  appReducer(signedOut.match(action) ? undefined : state, action)

export function createStore() {
  const store = configureStore({ reducer: rootReducer })
  let token = store.getState().auth.token
  store.subscribe(() => {
    const next = store.getState().auth.token
    if (next === token) return
    token = next
    saveToken(token)
  })
  return store
}

export type AppStore = ReturnType<typeof createStore>
export type RootState = ReturnType<AppStore['getState']>
export type AppDispatch = AppStore['dispatch']
