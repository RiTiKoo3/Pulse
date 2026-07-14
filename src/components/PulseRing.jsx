import { primaryTrend } from '../utils/format'

const PLATFORMS = [
  { key: 'facebook', color: '#2E7CF6' },
  { key: 'instagram', color: '#DD2A7B' },
  { key: 'youtube', color: '#FF3B4E' },
]

// Maps a trend percentage to an arc length ratio (0..1), clamped and softened.
function trendToRatio(trend) {
  const clamped = Math.max(-40, Math.min(40, trend || 0))
  return (clamped + 40) / 80 // -40%..+40% -> 0..1
}

export default function PulseRing({ platformData, size = 216 }) {
  const cx = size / 2
  const cy = size / 2
  const strokeWidth = 10
  const gap = 10 // degrees between arcs
  const trackCount = 3
  const baseRadius = size / 2 - strokeWidth * 1.8

  const trends = PLATFORMS.map((p) => ({
    ...p,
    trend: platformData?.[p.key] ? primaryTrend(platformData[p.key].overview) : null,
  }))

  const validTrends = trends.filter((t) => t.trend !== null)
  const composite =
    validTrends.length > 0
      ? validTrends.reduce((s, t) => s + t.trend, 0) / validTrends.length
      : 0

  const arcLen = 360 / trackCount - gap

  function describeArc(radius, startDeg, sweepDeg) {
    const start = polar(radius, startDeg)
    const end = polar(radius, startDeg + sweepDeg)
    const largeArc = sweepDeg > 180 ? 1 : 0
    return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x} ${end.y}`
  }
  function polar(radius, deg) {
    const rad = ((deg - 90) * Math.PI) / 180
    return { x: cx + radius * Math.cos(rad), y: cy + radius * Math.sin(rad) }
  }

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-0">
        {trends.map((t, i) => {
          const radius = baseRadius - i * (strokeWidth + 6)
          const startDeg = i * (arcLen + gap)
          const ratio = t.trend === null ? 0 : trendToRatio(t.trend)
          return (
            <g key={t.key}>
              <path
                d={describeArc(radius, startDeg, arcLen)}
                stroke="#1B1F2A"
                strokeWidth={strokeWidth}
                fill="none"
                strokeLinecap="round"
              />
              {t.trend !== null && (
                <path
                  d={describeArc(radius, startDeg, arcLen * ratio)}
                  stroke={t.color}
                  strokeWidth={strokeWidth}
                  fill="none"
                  strokeLinecap="round"
                  style={{ filter: `drop-shadow(0 0 4px ${t.color}88)` }}
                />
              )}
            </g>
          )
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="eyebrow">Pulse</span>
        <span className="font-display text-4xl font-semibold text-text tabular-nums">
          {composite > 0 ? '+' : ''}
          {composite.toFixed(1)}
          <span className="text-xl text-text-muted">%</span>
        </span>
        <span className="text-[11px] text-text-faint font-mono mt-0.5">3-platform blend</span>
      </div>
    </div>
  )
}
