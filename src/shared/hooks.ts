import { useEffect, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'

export function useDebounce<T>(value: T, delay = 400) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return debounced
}

export function useQueryFilters() {
  const [params, setParams] = useSearchParams()
  const { state } = useLocation()

  const setFilter = (name: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(name, value)
    else next.delete(name)
    setParams(next, { replace: true, state })
  }

  return {
    query: params.toString(),
    getFilter: (name: string) => params.get(name) ?? '',
    setFilter,
  }
}
