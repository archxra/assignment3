import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { FilterSelect } from '@/shared/FilterSelect'
import { useQueryFilters } from '@/shared/hooks'
import { LoadStatus } from '@/shared/LoadStatus'
import { RiskBadge } from '@/shared/RiskBadge'
import { SearchInput } from '@/shared/SearchInput'
import { fetchChildren } from './childrenSlice'

export default function ChildrenPage() {
  const dispatch = useAppDispatch()
  const { query, getFilter, setFilter } = useQueryFilters()
  const { data: children, error } = useAppSelector((state) => state.children.list)

  useEffect(() => {
    const request = dispatch(fetchChildren(query))
    return () => request.abort()
  }, [dispatch, query])

  return (
    <>
      <h1>Children</h1>
      <div className="toolbar">
        <SearchInput
          placeholder="Search by name"
          value={getFilter('search')}
          onChange={(value) => setFilter('search', value)}
        />
        <FilterSelect
          label="Risk"
          options={['low', 'medium', 'high']}
          value={getFilter('risk')}
          onChange={(value) => setFilter('risk', value)}
        />
        {children && <span className="muted">{children.length} found</span>}
      </div>
      {!children ? (
        <LoadStatus error={error} onRetry={() => dispatch(fetchChildren(query))} />
      ) : (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Age</th>
              <th>Sessions</th>
              <th>Average index</th>
              <th>Risk</th>
            </tr>
          </thead>
          <tbody>
            {children.map((child) => (
              <tr key={child.id}>
                <td>
                  <Link to={`/children/${child.id}`} state={{ childrenQuery: query }}>
                    {child.name}
                  </Link>
                </td>
                <td>{child.age}</td>
                <td>{child.sessionCount}</td>
                <td>{child.averageIndex}</td>
                <td>
                  <RiskBadge risk={child.risk} />
                </td>
              </tr>
            ))}
            {children.length === 0 && (
              <tr>
                <td colSpan={5}>Nothing found</td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </>
  )
}
