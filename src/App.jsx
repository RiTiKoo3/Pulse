import { useEffect, useMemo, useState } from 'react'
import { RadioTower } from 'lucide-react'
import { useAnalytics } from './hooks/useAnalytics'
import SignalStrip from './components/SignalStrip'
import DateRangeControl from './components/DateRangeControl'
import PulseRing from './components/PulseRing'
import PlatformCard from './components/PlatformCard'
import PlatformTabs from './components/PlatformTabs'
import OverviewTrends from './components/OverviewTrends'
import MetricsGrid from './components/MetricsGrid'
import TrendChart from './components/TrendChart'
import DrilldownTable from './components/DrilldownTable'
import ChannelHeader from './components/ChannelHeader'
import { LoadingState, ErrorState } from './components/States'
import { formatDateLong } from './utils/format'

const PLATFORM_COLOR = { facebook: '#2E7CF6', instagram: '#DD2A7B', youtube: '#FF3B4E' }

export default function App() {
  const [range, setRange] = useState({ preset: 'last_30d' })
  const [tab, setTab] = useState('overview')
  const [selectedMetricId, setSelectedMetricId] = useState(null)

  const { combined, health, loading, refreshing, error, lastUpdated, refetch } = useAnalytics(range)
  const platformData = combined?.data

  useEffect(() => {
    setSelectedMetricId(null)
  }, [tab, range])

  const activePlatformPayload = tab !== 'overview' ? platformData?.[tab] : null
  const activeMetrics = activePlatformPayload?.metrics || []
  const activeMetric = useMemo(() => {
    if (!activeMetrics.length) return null
    return activeMetrics.find((m) => m.id === selectedMetricId) || activeMetrics[0]
  }, [activeMetrics, selectedMetricId])

  return (
    <div className="min-h-screen bg-ink">
      <SignalStrip health={health} lastUpdated={lastUpdated} onRefresh={refetch} refreshing={refreshing} />

      <header className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 pb-6">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <RadioTower className="w-4 h-4 text-amber" strokeWidth={2} />
              <span className="eyebrow">social pulse</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-text tracking-tight">
              Cross-platform command center
            </h1>
            <p className="text-sm text-text-muted mt-1.5 max-w-lg">
              Facebook, Instagram and YouTube, fused into one live read on how your audience is responding.
            </p>
          </div>
          <DateRangeControl range={range} onChange={setRange} />
        </div>
        {combined?.data && (
          <p className="text-[11px] font-mono text-text-faint mt-4">
            Showing {rangeLabel(range, platformData)}
          </p>
        )}
      </header>

      <main className="max-w-7xl mx-auto px-5 sm:px-8 pb-24 flex flex-col gap-8">
        {loading && <LoadingState />}

        {!loading && error && !combined && <ErrorState message={error} onRetry={refetch} />}

        {!loading && combined && (
          <>
            {/* Pulse + platform summary row */}
            <section className="grid grid-cols-1 lg:grid-cols-[auto_1fr] gap-5 items-stretch">
              <div className="panel flex items-center justify-center p-6">
                <PulseRing platformData={platformData} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {['facebook', 'instagram', 'youtube'].map((p) => (
                  <PlatformCard
                    key={p}
                    platform={p}
                    payload={platformData?.[p]}
                    active={tab === p}
                    onSelect={setTab}
                  />
                ))}
              </div>
            </section>

            {/* Tabs */}
            <section className="flex flex-col gap-5">
              <PlatformTabs active={tab} onChange={setTab} />

              {tab === 'overview' && <OverviewTrends platformData={platformData} />}

              {tab !== 'overview' && activePlatformPayload && activePlatformPayload.success === false && (
                <ErrorState
                  message={activePlatformPayload.error?.message || 'This platform could not be reached.'}
                  onRetry={refetch}
                />
              )}

              {tab !== 'overview' && activePlatformPayload && activePlatformPayload.success !== false && (
                <div className="flex flex-col gap-5">
                  {tab === 'youtube' && activePlatformPayload.overview?.channel && (
                    <ChannelHeader
                      channel={activePlatformPayload.overview.channel}
                      notice={activePlatformPayload.notice}
                    />
                  )}

                  <MetricsGrid
                    metrics={activeMetrics}
                    color={PLATFORM_COLOR[tab]}
                    selectedId={activeMetric?.id}
                    onSelect={setSelectedMetricId}
                  />

                  {activeMetric && (
                    <div className="panel p-5">
                      <TrendChart
                        data={activeMetric.values.map((v) => ({ date: v.date, value: v.value }))}
                        color={PLATFORM_COLOR[tab]}
                        label={activeMetric.label}
                      />
                    </div>
                  )}

                  <DrilldownTable metrics={activeMetrics} />
                </div>
              )}
            </section>
          </>
        )}
      </main>

      <footer className="max-w-7xl mx-auto px-5 sm:px-8 pb-10">
        <div className="flex flex-wrap items-center justify-between gap-3 pt-6 border-t border-hairline text-[11px] font-mono text-text-faint">
          <span>Social Pulse · unified analytics desk</span>
          <span>Data via Meta &amp; YouTube Analytics API</span>
        </div>
      </footer>
    </div>
  )
}

function rangeLabel(range, platformData) {
  const anyMeta = platformData?.facebook?.meta || platformData?.instagram?.meta || platformData?.youtube?.meta
  const dr = anyMeta?.dateRange
  if (dr?.from && dr?.to) return `${formatDateLong(dr.from)} — ${formatDateLong(dr.to)}`
  if (range.since) return `${formatDateLong(range.since)} — ${formatDateLong(range.until)}`
  return range.preset?.replace('_', ' ')
}
