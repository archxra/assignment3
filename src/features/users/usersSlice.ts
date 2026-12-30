import { createSlice } from '@reduxjs/toolkit'
import { request } from '@/shared/api'
import type { ApiError } from '@/shared/api'
import { addLoadCases, createAppThunk, initialLoadState } from '@/shared/loadState'
import type { LoadState } from '@/shared/loadState'
import type { Role, User } from '@/shared/types'

export const fetchUsers = createAppThunk('users/fetch', async (_: void, { signal, rejectWithValue }) => {
  try {
    return await request<User[]>('/users', { signal })
  } catch (error) {
    return rejectWithValue(error as ApiError)
  }
})

export const changeRole = createAppThunk(
  'users/changeRole',
  async ({ id, role }: { id: number; role: Role }, { rejectWithValue }) => {
    try {
      return await request<User>(`/users/${id}`, { method: 'PATCH', body: { role } })
    } catch (error) {
      return rejectWithValue(error as ApiError)
    }
  },
)

const initialState: LoadState<User[]> = initialLoadState

const usersSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    addLoadCases(builder, fetchUsers, (state) => state)
    builder.addCase(changeRole.fulfilled, (state, { payload }) => {
      state.data = state.data?.map((user) => (user.id === payload.id ? payload : user)) ?? null
    })
  },
})

export const usersReducer = usersSlice.reducer
