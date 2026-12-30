import { Suspense } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { logout } from '@/features/auth/authSlice'
import { usePermission } from '@/features/auth/usePermission'
import { ROLE_LABELS } from '@/shared/types'
import { useAppDispatch, useAppSelector } from './hooks'

export function AppLayout() {
  const dispatch = useAppDispatch()
  const user = useAppSelector((state) => state.auth.user)
  const canReadAnalytics = usePermission('analytics:read')
  const canManageUsers = usePermission('users:manage')

  return (
    <>
      <header className="topbar">
        <strong>PlayMood</strong>
        <nav>
          <NavLink to="/children">Children</NavLink>
          {canReadAnalytics && <NavLink to="/analytics">Analytics</NavLink>}
          {canManageUsers && <NavLink to="/users">Users</NavLink>}
        </nav>
        {user && (
          <span className="user">
            {user.name} <span className="muted">({ROLE_LABELS[user.role]})</span>
          </span>
        )}
        <button type="button" onClick={() => dispatch(logout())}>
          Sign out
        </button>
      </header>
      <main>
        <Suspense fallback={<p className="status">Loading...</p>}>
          <Outlet />
        </Suspense>
      </main>
    </>
  )
}
