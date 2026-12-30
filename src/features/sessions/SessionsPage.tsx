import { useEffect } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { FilterSelect } from '@/shared/FilterSelect'
import { useQueryFilters } from '@/shared/hooks'
import { LoadStatus } from '@/shared/LoadStatus'
import { RiskBadge } from '@/shared/RiskBadge'
import { fetchSessions } from './sessionsSlice'

export default function SessionsPage() {
  const dispatch = useAppDispatch()
  const { childId = '' } = useParams()
  const { state } = useLocation()
  const { query, getFilter, setFilter } = useQueryFilters()
  const { data: sessions, error } = useAppSelector((root) => root.sessions.list)

  useEffect(() => {
    const request = dispatch(fetchSessions({ childId, query }))
    return () => request.abort()
  }, [dispatch, childId, query])

  return (
    <>
      <div className="toolbar">
        <FilterSelect
          label="Genre"
          options={['Horror', 'Puzzle', 'Racing', 'Sandbox', 'Shooter']}
          value={getFilter('genre')}
          onChange={(value) => setFilter('genre', value)}
        />
        <FilterSelect
          label="Risk"
          options={['low', 'medium', 'high']}
          value={getFilter('risk')}
          onChange={(value) => setFilter('risk', value)}
        />
        {sessions && <span className="muted">{sessions.length} found</span>}
      </div>
      {!sessions ? (
        <LoadStatus error={error} onRetry={() => dispatch(fetchSessions({ childId, query }))} />
      ) : (
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Game</th>
              <th>Genre</th>
              <th>Minutes</th>
              <th>Index</th>
              <th>Risk</th>
              <th>Note</th>
            </tr>
          </thead>
          <tbody>
            {sessions.map((session) => (
              <tr key={session.id}>
                <td>
                  <Link
                    to={`/children/${childId}/sessions/${session.id}`}
                    state={{ ...state, sessionsQuery: query }}
                  >
                    {session.startedAt.slice(0, 10)}
                  </Link>
                </td>
                <td>{session.game}</td>
                <td>{session.genre}</td>
                <td>{session.minutes}</td>
                <td>{session.negativeIndex}</td>
                <td>
                  <RiskBadge risk={session.risk} />
                </td>
                <td>{session.note ? 'yes' : ''}</td>
              </tr>
            ))}
            {sessions.length === 0 && (
              <tr>
                <td colSpan={7}>Nothing found</td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </>
  )
}
