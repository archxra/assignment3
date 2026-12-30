import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation, useParams } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { LoadStatus } from '@/shared/LoadStatus'
import { fetchChild } from './childrenSlice'

export default function ChildLayout() {
  const dispatch = useAppDispatch()
  const { childId = '' } = useParams()
  const { state } = useLocation()
  const { data: child, error } = useAppSelector((root) => root.children.current)

  useEffect(() => {
    const request = dispatch(fetchChild(childId))
    return () => request.abort()
  }, [dispatch, childId])

  if (!child || String(child.id) !== childId) {
    return <LoadStatus error={error} onRetry={() => dispatch(fetchChild(childId))} />
  }

  return (
    <>
      <Link to={{ pathname: '/children', search: state?.childrenQuery }}>← All children</Link>
      <h1>
        {child.name}, {child.age} years
      </h1>
      <nav className="tabs">
        <NavLink to={`/children/${childId}`} end state={state}>
          Overview
        </NavLink>
        <NavLink to={`/children/${childId}/sessions`} state={state}>
          Sessions
        </NavLink>
      </nav>
      <Outlet />
    </>
  )
}
