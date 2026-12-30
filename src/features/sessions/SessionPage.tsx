import { useEffect } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { usePermission } from '@/features/auth/usePermission'
import { LoadStatus } from '@/shared/LoadStatus'
import { RiskBadge } from '@/shared/RiskBadge'
import { NoteForm } from './NoteForm'
import { fetchSession } from './sessionsSlice'

export default function SessionPage() {
  const dispatch = useAppDispatch()
  const { childId = '', sessionId = '' } = useParams()
  const { state } = useLocation()
  const canWriteNotes = usePermission('notes:write')
  const { data: session, error } = useAppSelector((root) => root.sessions.current)

  useEffect(() => {
    const request = dispatch(fetchSession({ childId, sessionId }))
    return () => request.abort()
  }, [dispatch, childId, sessionId])

  if (!session || String(session.id) !== sessionId) {
    return <LoadStatus error={error} onRetry={() => dispatch(fetchSession({ childId, sessionId }))} />
  }

  const data = session.readings.map((reading, i) => ({
    ...reading,
    minute: Math.round(((i + 1) / session.readings.length) * session.minutes),
  }))

  return (
    <>
      <Link to={{ pathname: `/children/${childId}/sessions`, search: state?.sessionsQuery }} state={state}>
        ← Back to sessions
      </Link>
      <h2>
        {session.game}, {session.startedAt.slice(0, 10)} <RiskBadge risk={session.risk} />
      </h2>
      <p className="muted">
        {session.minutes} minutes, negative index {session.negativeIndex}
      </p>
      <div className="card">
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={data} margin={{ left: -20, right: 12, top: 8 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="minute" unit=" min" />
            <YAxis unit="%" />
            <Tooltip />
            <Legend />
            <Line dataKey="joy" stroke="#2a9d6f" dot={false} isAnimationActive={false} />
            <Line dataKey="sadness" stroke="#4f6bed" dot={false} isAnimationActive={false} />
            <Line dataKey="anger" stroke="#d64545" dot={false} isAnimationActive={false} />
            <Line dataKey="fear" stroke="#8a5cd1" dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <h2>Specialist note</h2>
      {canWriteNotes ? (
        <NoteForm key={session.id} childId={childId} sessionId={sessionId} initialNote={session.note} />
      ) : (
        <p>{session.note || 'No notes yet'}</p>
      )}
    </>
  )
}
