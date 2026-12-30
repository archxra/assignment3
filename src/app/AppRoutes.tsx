import { lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { LoginPage } from '@/features/auth/LoginPage'
import { RequireAuth } from '@/features/auth/RequireAuth'
import { RequirePermission } from '@/features/auth/RequirePermission'
import { MessagePage } from '@/shared/MessagePage'
import { AppLayout } from './AppLayout'

const ChildrenPage = lazy(() => import('@/features/children/ChildrenPage'))
const ChildLayout = lazy(() => import('@/features/children/ChildLayout'))
const ChildOverview = lazy(() => import('@/features/children/ChildOverview'))
const SessionsPage = lazy(() => import('@/features/sessions/SessionsPage'))
const SessionPage = lazy(() => import('@/features/sessions/SessionPage'))
const AnalyticsPage = lazy(() => import('@/features/analytics/AnalyticsPage'))
const UsersPage = lazy(() => import('@/features/users/UsersPage'))

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireAuth />}>
        <Route element={<AppLayout />}>
          <Route index element={<Navigate to="/children" replace />} />
          <Route path="children" element={<ChildrenPage />} />
          <Route path="children/:childId" element={<ChildLayout />}>
            <Route index element={<ChildOverview />} />
            <Route path="sessions" element={<SessionsPage />} />
            <Route path="sessions/:sessionId" element={<SessionPage />} />
          </Route>
          <Route element={<RequirePermission permission="analytics:read" />}>
            <Route path="analytics" element={<AnalyticsPage />} />
          </Route>
          <Route element={<RequirePermission permission="users:manage" />}>
            <Route path="users" element={<UsersPage />} />
          </Route>
          <Route path="*" element={<MessagePage title="404" text="Page not found" />} />
        </Route>
      </Route>
    </Routes>
  )
}
