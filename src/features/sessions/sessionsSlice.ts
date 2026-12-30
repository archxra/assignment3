import { createSlice } from '@reduxjs/toolkit'
import { request } from '@/shared/api'
import type { ApiError } from '@/shared/api'
import { addLoadCases, createAppThunk, initialLoadState } from '@/shared/loadState'
import type { LoadState } from '@/shared/loadState'
import type { Session, SessionListItem } from '@/shared/types'

type SessionPath = { childId: string; sessionId: string }

export const fetchSessions = createAppThunk(
  'sessions/fetchList',
  async ({ childId, query }: { childId: string; query: string }, { signal, rejectWithValue }) => {
    try {
      return await request<SessionListItem[]>(`/children/${childId}/sessions?${query}`, { signal })
    } catch (error) {
      return rejectWithValue(error as ApiError)
    }
  },
)

export const fetchSession = createAppThunk(
  'sessions/fetchOne',
  async ({ childId, sessionId }: SessionPath, { signal, rejectWithValue }) => {
    try {
      return await request<Session>(`/children/${childId}/sessions/${sessionId}`, { signal })
    } catch (error) {
      return rejectWithValue(error as ApiError)
    }
  },
)

export const saveNote = createAppThunk(
  'sessions/saveNote',
  async ({ childId, sessionId, note }: SessionPath & { note: string }, { rejectWithValue }) => {
    try {
      return await request<Session>(`/children/${childId}/sessions/${sessionId}`, {
        method: 'PATCH',
        body: { note },
      })
    } catch (error) {
      return rejectWithValue(error as ApiError)
    }
  },
)

type SessionsState = { list: LoadState<SessionListItem[]>; current: LoadState<Session> }

const initialState: SessionsState = { list: initialLoadState, current: initialLoadState }

const sessionsSlice = createSlice({
  name: 'sessions',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    addLoadCases(builder, fetchSessions, (state) => state.list)
    addLoadCases(builder, fetchSession, (state) => state.current)
    builder.addCase(saveNote.fulfilled, (state, { payload }) => {
      if (state.current.data?.id === payload.id) state.current.data = payload
    })
  },
})

export const sessionsReducer = sessionsSlice.reducer
