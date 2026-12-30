import { Link } from 'react-router-dom'

export function MessagePage({ title, text }: { title: string; text: string }) {
  return (
    <div className="status" role="alert">
      <h1>{title}</h1>
      <p>{text}</p>
      <Link to="/children">Go to children</Link>
    </div>
  )
}
