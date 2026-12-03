import { Link } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'
import { PRIVACY_STATEMENT } from '../data/sampleData.ts'
import { useDemo } from '../state/DemoStore.tsx'
import { useToast } from '../components/ui/Toast.tsx'
import { PageHeader } from '../components/ui/PageHeader.tsx'
import { SectionCard } from '../components/ui/SectionCard.tsx'
import { StatusBadge } from '../components/ui/StatusBadge.tsx'
import { Toggle } from '../components/ui/Toggle.tsx'

export function PrivacyPage() {
  const { settings, patchSettings } = useDemo()
  const toast = useToast()

  function setFlag(
    key: 'audioStorage' | 'transcriptStorage' | 'permanentHistory' | 'tempCleanup' | 'contentLogging',
    value: boolean,
    label: string,
  ) {
    patchSettings({ [key]: value })
    toast.info(`${label} ${value ? 'on' : 'off'}`, 'This switch previews the control only. The demo never writes audio or transcripts.')
  }

  const rows = [
    {
      key: 'audioStorage' as const,
      label: 'Audio storage',
      description: 'Keeps source audio after a job. Left off.',
      checked: settings.audioStorage,
    },
    {
      key: 'transcriptStorage' as const,
      label: 'Transcript storage',
      description: 'Keeps generated text after a job. Left off.',
      checked: settings.transcriptStorage,
    },
    {
      key: 'permanentHistory' as const,
      label: 'Permanent history',
      description: 'A durable log of past jobs. Left off. This app has no history page.',
      checked: settings.permanentHistory,
    },
    {
      key: 'tempCleanup' as const,
      label: 'Temporary file cleanup',
      description: 'Removes scratch files when a job ends. Left on.',
      checked: settings.tempCleanup,
    },
    {
      key: 'contentLogging' as const,
      label: 'Content logging',
      description: 'Writes audio or transcript text into logs. Left off.',
      checked: settings.contentLogging,
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="System"
        title="Privacy and security"
        description="Phase 1 keeps the no-storage policy visible. Switches preview the control layout and do not write audio or text."
      />

      <section className="rounded-2xl border border-brand/20 bg-white p-6 shadow-[0_1px_2px_rgba(16,36,69,0.04)]">
        <div className="flex items-start gap-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand">
            <ShieldCheck className="size-5" />
          </span>
          <div>
            <p className="text-[11px] font-semibold tracking-[0.16em] text-brand uppercase">No permanent storage</p>
            <blockquote className="mt-2 text-lg leading-7 font-medium text-ink">{PRIVACY_STATEMENT}</blockquote>
          </div>
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <SectionCard title="Handled in memory" description="What this preview is allowed to touch.">
          <ul className="space-y-3 text-sm leading-6 text-ink">
            <li>The file name and size you drop on the transcription screen.</li>
            <li>The static sample passage shown after the demo timer.</li>
            <li>Switch positions and form values for this browser session.</li>
          </ul>
        </SectionCard>
        <SectionCard title="Never written" description="What this preview does not keep.">
          <ul className="space-y-3 text-sm leading-6 text-ink">
            <li>Audio bytes. A dropped file is not uploaded and not saved.</li>
            <li>Transcript content. The sample text is bundled with the interface, not produced from audio.</li>
            <li>A job history. There is no page that lists past transcripts.</li>
          </ul>
        </SectionCard>
      </div>

      <SectionCard
        title="Controls"
        description="Turning a switch changes its label. It does not enable storage."
        action={
          <Link to="/settings" className="text-sm font-medium text-brand hover:underline">
            Server preferences
          </Link>
        }
      >
        <div className="divide-y divide-line">
          {rows.map((row) => (
            <div key={row.key} className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-medium text-ink">{row.label}</p>
                  <StatusBadge status={row.checked ? 'Enabled' : 'Disabled'} />
                </div>
                <p className="mt-1 text-xs leading-5 text-muted">{row.description}</p>
              </div>
              <Toggle checked={row.checked} ariaLabel={row.label} onChange={(value) => setFlag(row.key, value, row.label)} />
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  )
}
