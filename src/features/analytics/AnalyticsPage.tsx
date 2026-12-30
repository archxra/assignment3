import { useEffect } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { LoadStatus } from '@/shared/LoadStatus'
import type { AnalyticsItem } from '@/shared/types'
import { fetchAnalytics } from './analyticsSlice'

function IndexChart({ title, data }: { title: string; data: AnalyticsItem[] }) {
  return (
    <section className="card">
      <h2>{title}</h2>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data} margin={{ left: -20 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="index" fill="#4f6bed" isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </section>
  )
}

export default function AnalyticsPage() {
  const dispatch = useAppDispatch()
  const { data, error } = useAppSelector((state) => state.analytics)

  useEffect(() => {
    const request = dispatch(fetchAnalytics())
    return () => request.abort()
  }, [dispatch])

  if (!data) return <LoadStatus error={error} onRetry={() => dispatch(fetchAnalytics())} />

  return (
    <>
      <h1>Analytics</h1>
      <div className="charts">
        <IndexChart title="Average negative index by genre" data={data.byGenre} />
        <IndexChart title="Average negative index by age" data={data.byAge} />
      </div>
    </>
  )
}
