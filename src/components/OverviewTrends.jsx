import TrendChart from './TrendChart'
import { EmptyState } from './States'
import { primaryMetricLabel } from '../utils/format'

const CONFIG = {
  facebook: { label: 'Facebook', color: '#2E7CF6' },
  instagram: { label: 'Instagram', color: '#DD2A7B' },
  youtube: { label: 'YouTube', color: '#FF3B4E' },
}

export default function OverviewTrends({ platformData }) {
  const platforms = Object.keys(CONFIG).filter((p) => platformData?.[p] && platformData[p].success !== false)

  if (platforms.length === 0) return <EmptyState message="No platform data available for this range." />

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {platforms.map((p) => {
        const payload = platformData[p]
        const metric = primaryMetricLabel(payload.overview)
        const series = seriesFor(payload, metric?.key)
        return (
          <div key={p} className="panel p-4">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-display font-medium text-text">{CONFIG[p].label}</span>
              <span className="text-[11px] font-mono text-text-faint">{metric?.label || '—'}</span>
            </div>
            <TrendChart data={series} color={CONFIG[p].color} height={160} />
          </div>
        )
      })}
    </div>
  )
}

function seriesFor(payload, overviewKey) {
  const idGuess = {
    followers: ['page_follows', 'follower_count'],
    engagement: ['page_post_engagements', 'total_interactions'],
    reach: ['reach'],
    views: ['views'],
    pageViews: ['page_views_total'],
    subsGained: ['subscribersGained'],
  }[overviewKey] || []
  const metric = payload.metrics?.find((m) => idGuess.includes(m.id)) || payload.metrics?.[0]
  if (!metric) return []
  return metric.values.map((v) => ({ date: v.date, value: v.value }))
}
