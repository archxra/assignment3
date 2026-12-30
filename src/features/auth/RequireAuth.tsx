import { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { LoadStatus } from '@/shared/LoadStatus'
import { fetchMe } from './authSlice'

export function RequireAuth() {
  const dispatch = useAppDispatch()
  const location = useLocation()
  const { token, user, error, returnAfterLogin } = useAppSelector((state) => state.auth)
  const needsUser = Boolean(token) && !user

  useEffect(() => {
    if (needsUser) dispatch(fetchMe())
  }, [dispatch, needsUser])

  if (!token) {
    const from = returnAfterLogin ? location.pathname + location.search : undefined
    return <Navigate to="/login" replace state={{ from }} />
  }
  if (!user) return <LoadStatus error={error} onRetry={() => dispatch(fetchMe())} />
  return <Outlet />
}
