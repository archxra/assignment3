import { useState } from 'react'
import type { FormEvent } from 'react'
import { useAppDispatch } from '@/app/hooks'
import type { ApiError } from '@/shared/api'
import { saveNote } from './sessionsSlice'

type Props = { childId: string; sessionId: string; initialNote: string }

export function NoteForm({ childId, sessionId, initialNote }: Props) {
  const dispatch = useAppDispatch()
  const [note, setNote] = useState(initialNote)
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState('')

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setIsSaving(true)
    setMessage('')
    try {
      await dispatch(saveNote({ childId, sessionId, note })).unwrap()
      setMessage('Saved')
    } catch (error) {
      setMessage((error as ApiError).message)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form className="note" onSubmit={handleSubmit}>
      <textarea
        aria-label="Note"
        rows={3}
        maxLength={500}
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      <button type="submit" className="primary" disabled={isSaving}>
        {isSaving ? 'Saving...' : 'Save note'}
      </button>
      <span className="muted" role="status">
        {message}
      </span>
    </form>
  )
}
