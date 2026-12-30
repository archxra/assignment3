import { useAppSelector } from '@/app/hooks'
import { RiskBadge } from '@/shared/RiskBadge'

const ADVICE = {
  low: 'No action needed, keep the current play time.',
  medium: 'Shorten the sessions and add breaks every 30 minutes.',
  high: 'Limit shooter and horror games and discuss the sessions with a specialist.',
}

export default function ChildOverview() {
  const child = useAppSelector((state) => state.children.current.data)
  if (!child) return null

  return (
    <>
      <div className="cards">
        <div className="card">
          <span className="muted">Sessions</span>
          <strong>{child.sessionCount}</strong>
        </div>
        <div className="card">
          <span className="muted">Average negative index</span>
          <strong>{child.averageIndex}</strong>
        </div>
        <div className="card">
          <span className="muted">Risk</span>
          <RiskBadge risk={child.risk} />
        </div>
      </div>
      <p className="card">{ADVICE[child.risk]}</p>
    </>
  )
}
