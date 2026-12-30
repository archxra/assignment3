import { createSlice } from '@reduxjs/toolkit'
import { request } from '@/shared/api'
import type { ApiError } from '@/shared/api'
import { addLoadCases, createAppThunk, initialLoadState } from '@/shared/loadState'
import type { LoadState } from '@/shared/loadState'
import type { Child } from '@/shared/types'

export const fetchChildren = createAppThunk(
  'children/fetchList',
  async (query: string, { signal, rejectWithValue }) => {
    try {
      return await request<Child[]>(`/children?${query}`, { signal })
    } catch (error) {
      return rejectWithValue(error as ApiError)
    }
  },
)

export const fetchChild = createAppThunk(
  'children/fetchOne',
  async (childId: string, { signal, rejectWithValue }) => {
    try {
      return await request<Child>(`/children/${childId}`, { signal })
    } catch (error) {
      return rejectWithValue(error as ApiError)
    }
  },
)

type ChildrenState = { list: LoadState<Child[]>; current: LoadState<Child> }

const initialState: ChildrenState = { list: initialLoadState, current: initialLoadState }

const childrenSlice = createSlice({
  name: 'children',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    addLoadCases(builder, fetchChildren, (state) => state.list)
    addLoadCases(builder, fetchChild, (state) => state.current)
  },
})

export const childrenReducer = childrenSlice.reducer
