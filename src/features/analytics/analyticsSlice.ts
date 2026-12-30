import { createSlice } from '@reduxjs/toolkit'
import { request } from '@/shared/api'
import type { ApiError } from '@/shared/api'
import { addLoadCases, createAppThunk, initialLoadState } from '@/shared/loadState'
import type { LoadState } from '@/shared/loadState'
import type { Analytics } from '@/shared/types'

export const fetchAnalytics = createAppThunk('analytics/fetch', async (_: void, { signal, rejectWithValue }) => {
  try {
    return await request<Analytics>('/analytics', { signal })
  } catch (error) {
    return rejectWithValue(error as ApiError)
  }
})

const initialState: LoadState<Analytics> = initialLoadState

const analyticsSlice = createSlice({
  name: 'analytics',
  initialState,
  reducers: {},
  extraReducers: (builder) => addLoadCases(builder, fetchAnalytics, (state) => state),
})

export const analyticsReducer = analyticsSlice.reducer
