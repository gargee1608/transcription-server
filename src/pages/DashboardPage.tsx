import { Activity, CircleAlert, CircleCheck, Clock, Cpu, HardDrive, Languages, Loader2, Microchip, Radio } from 'lucide-react'
import {
  CURRENT_LOAD,
  LANGUAGE_USAGE,
  OUTCOMES,
  REQUESTS_OVER_TIME,
} from '../data/sampleData.ts'
import { formatNumber } from '../lib/format.ts'
import { useDemo } from '../state/DemoStore.tsx'
import { LanguageBarChart, OutcomeBarChart, RequestsAreaChart } from '../components/charts/Charts.tsx'
import { PageHeader } from '../components/ui/PageHeader.tsx'
import { SectionCard } from '../components/ui/SectionCard.tsx'
import { StatCard } from '../components/ui/StatCard.tsx'
import { StatusBadge } from '../components/ui/StatusBadge.tsx'
import { TableWrap, Td, Th, THead, Tr } from '../components/ui/Table.tsx'

function Meter({ value }: { value: number }) {
  return (
    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
      <div className="h-full rounded-full bg-brand" style={{ width: `${value}%` }} />
    </div>
  )
}

export function DashboardPage() {
  const { jobs, languages, models, defaultModel } = useDemo()
  const processing = jobs.filter((job) => job.status === 'Processing').length
  const enabledLanguages = languages.filter((language) => language.enabled).length
  const enabledModels = models.filter((model) => model.enabled).length

  const rows = [
    {
      label: 'Transcription engine',
      detail: 'The admin shell is up. Faster-Whisper is not running.',
      value: <StatusBadge status="Not connected" />,
      icon: <Radio className="size-4" />,
      meter: null,
    },
    {
      label: 'AI model status',
      detail: `${defaultModel.name} · weights are not loaded`,
      value: <StatusBadge status={defaultModel.status} />,
      icon: <Cpu className="size-4" />,
      meter: null,
    },
    {
      label: 'GPU status',
      detail: `${CURRENT_LOAD.gpuName} · ${CURRENT_LOAD.vramTotalGb} GB · sample reading`,
      value: `${CURRENT_LOAD.gpu}%`,
      icon: <Microchip className="size-4" />,
      meter: CURRENT_LOAD.gpu,
    },
    {
      label: 'CPU usage',
      detail: '8 vCPU · sample reading',
      value: `${CURRENT_LOAD.cpu}%`,
      icon: <Activity className="size-4" />,
      meter: CURRENT_LOAD.cpu,
    },
    {
      label: 'RAM usage',
      detail: `${CURRENT_LOAD.ramUsedGb} / ${CURRENT_LOAD.ramTotalGb} GB`,
      value: `${CURRENT_LOAD.ram}%`,
      icon: <HardDrive className="size-4" />,
      meter: CURRENT_LOAD.ram,
    },
    {
      label: 'Server uptime',
      detail: 'Fixed sample clock for this preview',
      value: CURRENT_LOAD.uptime,
      icon: <Clock className="size-4" />,
      meter: null,
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Overview"
        title="Dashboard"
        description="Lifetime counters are a fixed sample. The queue, languages, and models follow the controls in this browser session. Nothing here is a live transcription."
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Total requests"
          value={formatNumber(CURRENT_LOAD.totalRequests)}
          hint="Sample lifetime"
          tone="blue"
          icon={<Activity className="size-4" />}
        />
        <StatCard
          label="Completed"
          value={formatNumber(CURRENT_LOAD.completedRequests)}
          hint="Sample lifetime"
          tone="green"
          icon={<CircleCheck className="size-4" />}
        />
        <StatCard
          label="Processing"
          value={formatNumber(processing)}
          hint="In the sample queue"
          tone="sky"
          icon={<Loader2 className="size-4" />}
        />
        <StatCard
          label="Failed"
          value={formatNumber(CURRENT_LOAD.failedRequests)}
          hint="Sample lifetime"
          tone="rose"
          icon={<CircleAlert className="size-4" />}
        />
        <StatCard
          label="Available languages"
          value={formatNumber(enabledLanguages)}
          hint="Enabled for selection"
          tone="indigo"
          icon={<Languages className="size-4" />}
        />
        <StatCard
          label="Active models"
          value={formatNumber(enabledModels)}
          hint="Enabled in this session"
          tone="violet"
          icon={<Cpu className="size-4" />}
        />
      </section>

      <div className="grid gap-4 xl:grid-cols-5">
        <SectionCard
          className="xl:col-span-2"
          title="Server status"
          description="Sample host readings. The engine connector is intentionally absent."
          bodyClassName="p-0"
        >
          <ul className="divide-y divide-line">
            {rows.map((row) => (
              <li key={row.label} className="flex items-center gap-3 px-5 py-3.5">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand">
                  {row.icon}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-ink">{row.label}</p>
                  <p className="text-xs text-muted">{row.detail}</p>
                  {row.meter != null && <Meter value={row.meter} />}
                </div>
                <div className="shrink-0 text-right text-sm font-semibold text-ink tabular-nums">{row.value}</div>
              </li>
            ))}
          </ul>
        </SectionCard>
        <SectionCard
          className="xl:col-span-3"
          title="Requests over time"
          description="Sample hourly volume for a single duty day."
        >
          <RequestsAreaChart data={REQUESTS_OVER_TIME} />
        </SectionCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <SectionCard title="Completed vs failed" description="Sample week ending Thursday.">
          <OutcomeBarChart data={OUTCOMES} />
        </SectionCard>
        <SectionCard title="Language usage" description="Top languages in the sample catalogue.">
          <LanguageBarChart data={LANGUAGE_USAGE} />
        </SectionCard>
      </div>

      <SectionCard
        title="Recent processing activity"
        description="The full sample queue. This is not a transcript history — audio and text are not retained."
        bodyClassName="p-0"
      >
        <TableWrap>
          <THead>
            <tr>
              <Th>Request ID</Th>
              <Th>Language</Th>
              <Th>Selected model</Th>
              <Th>Status</Th>
              <Th>Processing duration</Th>
            </tr>
          </THead>
          <tbody>
            {jobs.map((job) => (
              <Tr key={job.id}>
                <Td className="font-mono text-[13px]">{job.id}</Td>
                <Td>{job.sourceLanguage}</Td>
                <Td className="font-mono text-[13px]">{job.model}</Td>
                <Td>
                  <StatusBadge status={job.status} />
                </Td>
                <Td className="tabular-nums">{job.duration}</Td>
              </Tr>
            ))}
          </tbody>
        </TableWrap>
      </SectionCard>
    </div>
  )
}
