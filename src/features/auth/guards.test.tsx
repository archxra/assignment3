import { renderToStaticMarkup } from 'react-dom/server'
import { Provider } from 'react-redux'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { expect, it } from 'vitest'
import { createStore } from '@/app/store'
import type { Permission, User } from '@/shared/types'
import { login } from './authSlice'
import { RequireAuth } from './RequireAuth'
import { RequirePermission } from './RequirePermission'

function renderAnalytics(permissions?: Permission[]) {
  const store = createStore()
  if (permissions) {
    const user: User = { id: 1, name: 'Test', email: 't@t.test', role: 'user', permissions }
    const credentials = { email: '', password: '' }
    store.dispatch(login.fulfilled({ token: 't', user }, 'id', credentials))
  }
  return renderToStaticMarkup(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/analytics']}>
        <Routes>
          <Route element={<RequireAuth />}>
            <Route element={<RequirePermission permission="analytics:read" />}>
              <Route path="analytics" element={<p>Secret</p>} />
            </Route>
          </Route>
        </Routes>
      </MemoryRouter>
    </Provider>,
  )
}

it('renders nothing for a guest', () => {
  expect(renderAnalytics()).toBe('')
})

it('shows 403 without the permission', () => {
  const html = renderAnalytics(['children:read-own'])
  expect(html).toContain('403')
  expect(html).not.toContain('Secret')
})

it('opens the page with the permission', () => {
  expect(renderAnalytics(['analytics:read'])).toContain('Secret')
})
