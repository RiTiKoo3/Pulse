import { ArrowUpRight, ArrowDownRight, Facebook, Instagram, Youtube, AlertTriangle } from 'lucide-react'
import Sparkline from './Sparkline'
import { formatCompact, formatTrend, primaryMetricLabel } from '../utils/format'

const CONFIG = {
  facebook: { label: 'Facebook', Icon: Facebook, color: '#2E7CF6' },
  instagram: { label: 'Instagram', Icon: Instagram, color: '#DD2A7B' },
  youtube: { label: 'YouTube', Icon: Youtube, color: '#FF3B4E' },
}

export default function PlatformCard({ platform, payload, onSelect, active }) {
  const cfg = CONFIG[platform]
  const isError = !payload || payload.success === false
  const overview = payload?.overview
  const metric = primaryMetricLabel(overview)
  const trend = metric?.trend ?? 0
  const isUp = trend >= 0

  const sparkData =
    payload?.timeseries && metric?.key && payload?.metrics
      ? findSeriesForOverviewKey(payload, metric.key)
      : []

  return (
    <button
      onClick={() => onSelect(platform)}
      className={`text-left panel p-5 flex flex-col gap-4 transition-all hover:border-hairline2 group relative overflow-hidden ${
        active ? 'ring-1 ring-amber/50 border-amber/40' : ''
      }`}
      style={{ borderTopColor: cfg.color, borderTopWidth: 2 }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <cfg.Icon className="w-4 h-4" style={{ color: cfg.color }} strokeWidth={2} />
          <span className="text-sm font-display font-medium text-text">{cfg.label}</span>
        </div>
        {isError ? (
          <AlertTriangle className="w-4 h-4 text-bad" strokeWidth={2} />
        ) : (
          <div className={`flex items-center gap-0.5 text-xs font-mono ${isUp ? 'text-good' : 'text-bad'}`}>
            {isUp ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
            {formatTrend(trend)}
          </div>
        )}
      </div>

      {isError ? (
        <div className="py-3">
          <p className="text-xs text-text-faint font-mono leading-relaxed">
            {payload?.error?.message?.slice(0, 90) || 'Unable to load this platform right now.'}
          </p>
        </div>
      ) : (
        <>
          <div>
            <p className="font-display text-3xl font-semibold text-text tabular-nums">
              {metric ? formatCompact(metric.total) : '—'}
            </p>
            <p className="text-xs text-text-muted mt-0.5">{metric?.label || 'No primary metric'}</p>
          </div>
          <Sparkline data={sparkData} color={cfg.color} height={44} />
        </>
      )}
    </button>
  )
}

function findSeriesForOverviewKey(payload, overviewKey) {
  const idGuess = {
    followers: ['page_follows', 'follower_count'],
    engagement: ['page_post_engagements', 'total_interactions'],
    reach: ['reach'],
    views: ['views'],
    pageViews: ['page_views_total'],
  }[overviewKey] || []

  const metric = payload.metrics?.find((m) => idGuess.includes(m.id))
  if (!metric) return []
  return metric.values.map((v) => ({ date: v.date, value: v.value }))
}
