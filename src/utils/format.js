export function formatCompact(n) {
  if (n === null || n === undefined || Number.isNaN(n)) return '—'
  const num = Number(n)
  if (Math.abs(num) < 1000) return num.toLocaleString('en-US')
  return new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(num)
}

export function formatFull(n) {
  if (n === null || n === undefined || Number.isNaN(n)) return '—'
  return Number(n).toLocaleString('en-US')
}

export function formatTrend(t) {
  if (t === null || t === undefined || Number.isNaN(t)) return null
  const sign = t > 0 ? '+' : ''
  return `${sign}${t.toFixed(1)}%`
}

export function formatDateShort(d) {
  if (!d) return ''
  const date = new Date(d + (d.length === 10 ? 'T00:00:00' : ''))
  if (Number.isNaN(date.getTime())) return d
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function formatDateLong(d) {
  if (!d) return ''
  const date = new Date(d + (d.length === 10 ? 'T00:00:00' : ''))
  if (Number.isNaN(date.getTime())) return d
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

/** Extract a single "headline trend" figure to represent a platform's overall pulse. */
export function primaryTrend(overview) {
  if (!overview) return 0
  const priority = ['followers', 'engagement', 'reach', 'views', 'subsGained', 'pageViews', 'interactions']
  for (const key of priority) {
    if (overview[key] && typeof overview[key].trend === 'number') return overview[key].trend
  }
  const trends = Object.values(overview)
    .filter((v) => v && typeof v === 'object' && typeof v.trend === 'number')
    .map((v) => v.trend)
  if (trends.length === 0) return 0
  return trends.reduce((a, b) => a + b, 0) / trends.length
}

/** Pick the metric id considered "primary" for a platform's headline card + sparkline. */
export function primaryMetricLabel(overview) {
  if (!overview) return null
  const priority = [
    ['followers', 'Followers'],
    ['engagement', 'Engagement'],
    ['views', 'Views'],
    ['reach', 'Reach'],
    ['pageViews', 'Page Views'],
  ]
  for (const [key, label] of priority) {
    if (overview[key]) return { key, label, ...overview[key] }
  }
  return null
}
