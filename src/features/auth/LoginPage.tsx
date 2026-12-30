import { useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import type { ApiError } from '@/shared/api'
import { login } from './authSlice'

const DEMO_ACCOUNTS = [
  { label: 'Administrator', email: 'admin@playmood.test', password: 'admin123' },
  { label: 'Manager', email: 'manager@playmood.test', password: 'manager123' },
  { label: 'Regular user', email: 'parent@playmood.test', password: 'parent123' },
]

export function LoginPage() {
  const dispatch = useAppDispatch()
  const location = useLocation()
  const token = useAppSelector((state) => state.auth.token)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  if (token) return <Navigate to={location.state?.from ?? '/children'} replace />

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setIsLoading(true)
    setError('')
    try {
      await dispatch(login({ email, password })).unwrap()
    } catch (e) {
      setError((e as ApiError).message)
      setIsLoading(false)
    }
  }

  return (
    <form className="login card" onSubmit={handleSubmit}>
      <h1>PlayMood</h1>
      <label>
        Email
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label>
        Password
        <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="primary" disabled={isLoading}>
        {isLoading ? 'Signing in...' : 'Sign in'}
      </button>
      <p className="muted">Demo accounts:</p>
      <div className="demo">
        {DEMO_ACCOUNTS.map((account) => (
          <button
            key={account.email}
            type="button"
            onClick={() => {
              setEmail(account.email)
              setPassword(account.password)
            }}
          >
            {account.label}
          </button>
        ))}
      </div>
    </form>
  )
}
