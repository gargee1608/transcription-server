import { useState } from 'react'
import { CURRENT_LOAD, TELEMETRY, type RangeKey } from '../data/sampleData.ts'
import { cn } from '../lib/cn.ts'
import { useDemo } from '../state/DemoStore.tsx'
import { ActiveBarChart, TelemetryLineChart } from '../components/charts/Charts.tsx'
import { Gauge } from '../components/ui/Gauge.tsx'
import { PageHeader } from '../components/ui/PageHeader.tsx'
import { SectionCard } from '../components/ui/SectionCard.tsx'
import { StatusBadge } from '../components/ui/StatusBadge.tsx'

const RANGES: { id: RangeKey; label: string }[] = [
  { id: '1h', label: '1 hour' },
  { id: '6h', label: '6 hours' },
  { id: '24h', label: '24 hours' },
]

export function MonitoringPage() {
  const { jobs, settings } = useDemo()
  const [range, setRange] = useState<RangeKey>('1h')
  const series = TELEMETRY[range]
  const latest = series[series.length - 1] ?? {
    cpu: CURRENT_LOAD.cpu,
    gpu: CURRENT_LOAD.gpu,
    ram: CURRENT_LOAD.ram,
    vram: CURRENT_LOAD.vram,
    label: 'now',
    active: 0,
  }
  const processing = jobs.filter((job) => job.status === 'Processing').length
  const waiting = jobs.filter((job) => job.status === 'Waiting').length
  const peak = (key: 'cpu' | 'gpu' | 'ram' | 'vram') => Math.max(...series.map((point) => point[key]))

  const health = [
    {
      label: 'Sample telemetry',
      state: 'Nominal',
      detail: 'Charts use a fixed sample, not a live host.',
    },
    {
      label: 'Transcription engine',
      state: 'Not connected',
      detail: 'Faster-Whisper is intentionally absent in Phase 1.',
    },
    {
      label: 'Temporary cleanup',
      state: settings.tempCleanup ? 'Enabled' : 'Off',
      detail: 'Would run when an engine exists. Nothing is stored now.',
    },
    {
      label: 'Permanent storage',
      state: settings.audioStorage || settings.transcriptStorage || settings.permanentHistory ? 'Enabled' : 'Off',
      detail: 'Audio and transcripts are not retained by this demo.',
    },
    {
      label: 'GPU (sample)',
      state: 'Nominal',
      detail: `${CURRENT_LOAD.gpuName} · ${CURRENT_LOAD.vramTotalGb} GB · sample reading`,
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="System"
        title="Server monitoring"
        description="Utilisation charts are a scripted sample so the monitoring layout can be reviewed. Switching the window changes the series, not a live host."
      />

      <SectionCard title="Current utilisation" description="Latest point in the selected sample window.">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Gauge value={latest.cpu} label="CPU usage" caption="8 vCPU · sample" />
          <Gauge value={latest.gpu} label="GPU usage" caption={`${CURRENT_LOAD.gpuName} · sample`} />
          <Gauge
            value={latest.ram}
            label="RAM usage"
            caption={`${CURRENT_LOAD.ramUsedGb} / ${CURRENT_LOAD.ramTotalGb} GB`}
          />
          <Gauge
            value={latest.vram}
            label="GPU memory"
            caption={`${CURRENT_LOAD.vramUsedGb} / ${CURRENT_LOAD.vramTotalGb} GB`}
          />
        </div>
      </SectionCard>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Tile label="Active requests" value={String(processing)} hint="Jobs marked processing" />
        <Tile label="Processing queue" value={String(waiting)} hint="Jobs marked waiting" />
        <Tile label="Server uptime" value={CURRENT_LOAD.uptime} hint="Fixed sample clock" />
        <Tile label="System health" value="Nominal" hint="Engine connector not installed" />
      </section>

      <SectionCard
        title="Utilisation over time"
        description={`Peak in this window · CPU ${peak('cpu')}% · GPU ${peak('gpu')}% · RAM ${peak('ram')}% · GPU memory ${peak('vram')}%`}
        action={
          <div className="flex rounded-lg bg-slate-100 p-1" role="group" aria-label="Sample window">
            {RANGES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setRange(item.id)}
                className={cn(
                  'cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40',
                  range === item.id ? 'bg-white text-ink shadow-sm' : 'text-muted hover:text-ink',
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        }
      >
        <TelemetryLineChart data={series} />
      </SectionCard>

      <div className="grid gap-4 xl:grid-cols-5">
        <SectionCard className="xl:col-span-3" title="Active requests" description="Sample depth across the same window. Not the queue table.">
          <ActiveBarChart data={series} />
        </SectionCard>
        <SectionCard className="xl:col-span-2" title="System health" description="Expected state for this UI demo." bodyClassName="p-0">
          <ul className="divide-y divide-line">
            {health.map((item) => (
              <li key={item.label} className="flex items-start justify-between gap-3 px-5 py-3.5">
                <div>
                  <p className="text-sm font-medium text-ink">{item.label}</p>
                  <p className="mt-0.5 text-xs leading-5 text-muted">{item.detail}</p>
                </div>
                <StatusBadge status={item.state} />
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>
    </div>
  )
}

function Tile({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <article className="rounded-2xl border border-line bg-white p-4 shadow-[0_1px_2px_rgba(16,36,69,0.04)]">
      <p className="text-[11px] font-semibold tracking-[0.14em] text-muted uppercase">{label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-ink tabular-nums">{value}</p>
      <p className="mt-1 text-xs text-muted">{hint}</p>
    </article>
  )
}
