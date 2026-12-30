import { createAction, createSlice, isRejectedWithValue } from '@reduxjs/toolkit'
import { request } from '@/shared/api'
import type { ApiError } from '@/shared/api'
import { createAppThunk } from '@/shared/loadState'
import { getToken } from '@/shared/token'
import type { User } from '@/shared/types'

type AuthState = {
  token: string | null
  user: User | null
  error: ApiError | null
  returnAfterLogin: boolean
}

export const signedOut = createAction('auth/signedOut')

export const login = createAppThunk(
  'auth/login',
  async (credentials: { email: string; password: string }, { rejectWithValue }) => {
    try {
      return await request<{ token: string; user: User }>('/login', { method: 'POST', body: credentials })
    } catch (error) {
      return rejectWithValue(error as ApiError)
    }
  },
)

export const fetchMe = createAppThunk('auth/fetchMe', async (_: void, { rejectWithValue }) => {
  try {
    return await request<User>('/me')
  } catch (error) {
    return rejectWithValue(error as ApiError)
  }
})

export const logout = createAppThunk('auth/logout', async (_: void, { dispatch }) => {
  const finished = request('/logout', { method: 'POST' }).catch(() => {})
  dispatch(signedOut())
  await finished
})

const guest: AuthState = { token: null, user: null, error: null, returnAfterLogin: true }

const authSlice = createSlice({
  name: 'auth',
  initialState: (): AuthState => ({ ...guest, token: getToken() }),
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(signedOut, () => ({ ...guest, returnAfterLogin: false }))
      .addCase(login.fulfilled, (_state, { payload }) => ({ ...guest, ...payload }))
      .addCase(fetchMe.pending, (state) => {
        state.error = null
      })
      .addCase(fetchMe.fulfilled, (state, { payload }) => {
        state.user = payload
      })
      .addCase(fetchMe.rejected, (state, { payload }) => {
        state.error = payload ?? null
      })
      .addMatcher(isRejectedWithValue, (state, { payload }) =>
        (payload as ApiError).status === 401 ? guest : state,
      )
  },
})

export const authReducer = authSlice.reducer
