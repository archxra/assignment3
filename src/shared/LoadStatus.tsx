import type { ApiError } from './api'
import { MessagePage } from './MessagePage'

export function LoadStatus({ error, onRetry }: { error: ApiError | null; onRetry: () => void }) {
  if (!error) return <p className="status">Loading...</p>
  if (error.status === 403) return <Forbidden />
  if (error.status === 404) return <MessagePage title="404" text={error.message} />
  return (
    <div className="status" role="alert">
      <p>{error.message}</p>
      <button type="button" onClick={onRetry}>
        Try again
      </button>
    </div>
  )
}

export function Forbidden() {
  return <MessagePage title="403" text="You don't have access to this page" />
}
