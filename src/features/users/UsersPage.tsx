import { useEffect, useState } from 'react'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import type { ApiError } from '@/shared/api'
import { LoadStatus } from '@/shared/LoadStatus'
import { ROLE_LABELS } from '@/shared/types'
import type { Role } from '@/shared/types'
import { changeRole, fetchUsers } from './usersSlice'

export default function UsersPage() {
  const dispatch = useAppDispatch()
  const { data: users, error } = useAppSelector((state) => state.users)
  const currentUserId = useAppSelector((state) => state.auth.user?.id)
  const [savingId, setSavingId] = useState<number | null>(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    const request = dispatch(fetchUsers())
    return () => request.abort()
  }, [dispatch])

  const handleChange = async (id: number, role: Role) => {
    setSavingId(id)
    setMessage('')
    try {
      await dispatch(changeRole({ id, role })).unwrap()
      setMessage('Role changed')
    } catch (e) {
      setMessage((e as ApiError).message)
    } finally {
      setSavingId(null)
    }
  }

  if (!users) return <LoadStatus error={error} onRetry={() => dispatch(fetchUsers())} />

  return (
    <>
      <h1>Users</h1>
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>
                <select
                  aria-label={`Role of ${user.name}`}
                  value={user.role}
                  disabled={user.id === currentUserId || savingId !== null}
                  onChange={(e) => handleChange(user.id, e.target.value as Role)}
                >
                  {Object.entries(ROLE_LABELS).map(([role, label]) => (
                    <option key={role} value={role}>
                      {label}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted" role="status">
        {message}
      </p>
    </>
  )
}
