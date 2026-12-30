import { createAsyncThunk } from '@reduxjs/toolkit'
import type { ActionReducerMapBuilder, AsyncThunk, Draft } from '@reduxjs/toolkit'
import type { ApiError } from './api'

export type LoadState<T> = {
  data: T | null
  status: 'idle' | 'loading' | 'success' | 'error'
  error: ApiError | null
  key: string | null
  requestId: string | null
}

export const initialLoadState = { data: null, status: 'idle', error: null, key: null, requestId: null } as const

type ThunkConfig = { rejectValue: ApiError }

export const createAppThunk = createAsyncThunk.withTypes<ThunkConfig>()

export function addLoadCases<State, Data, Arg>(
  builder: ActionReducerMapBuilder<State>,
  thunk: AsyncThunk<Data, Arg, ThunkConfig>,
  getTarget: (state: Draft<State>) => LoadState<Data>,
) {
  builder
    .addCase(thunk.pending, (state, { meta }) => {
      const target = getTarget(state)
      const key = JSON.stringify(meta.arg ?? null)
      if (target.key !== key) target.data = null
      target.key = key
      target.status = 'loading'
      target.error = null
      target.requestId = meta.requestId
    })
    .addCase(thunk.fulfilled, (state, { meta, payload }) => {
      const target = getTarget(state)
      if (target.requestId !== meta.requestId) return
      target.data = payload
      target.status = 'success'
    })
    .addCase(thunk.rejected, (state, { meta, payload }) => {
      const target = getTarget(state)
      if (target.requestId !== meta.requestId) return
      if (meta.aborted) {
        target.status = 'idle'
        return
      }
      target.data = null
      target.status = 'error'
      target.error = payload ?? { status: 0, message: 'Something went wrong' }
    })
}
