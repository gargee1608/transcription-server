import { useState } from 'react'
import { Copy, RefreshCw } from 'lucide-react'
import { API_DOCS } from '../data/apiDocs.ts'
import { API_ENDPOINT, AUDIO_FORMATS, maskApiKey } from '../data/sampleData.ts'
import type { ApiLimits } from '../data/sampleData.ts'
import { copyText } from '../lib/clipboard.ts'
import { cn } from '../lib/cn.ts'
import { useDemo } from '../state/DemoStore.tsx'
import { useToast } from '../components/ui/Toast.tsx'
import { Button } from '../components/ui/Button.tsx'
import { Modal } from '../components/ui/Modal.tsx'
import { PageHeader } from '../components/ui/PageHeader.tsx'
import { SectionCard } from '../components/ui/SectionCard.tsx'
import { StatusBadge } from '../components/ui/StatusBadge.tsx'
import { Tabs } from '../components/ui/Tabs.tsx'
import { TextField } from '../components/ui/TextField.tsx'

export function ApiPage() {
  const { apiKey, apiLimits, regenerateApiKey, updateApiLimits } = useDemo()
  const toast = useToast()
  const [revealed, setRevealed] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [tab, setTab] = useState(API_DOCS[0]?.id ?? 'transcribe')
  const [limits, setLimits] = useState<ApiLimits>(apiLimits)
  const [limitError, setLimitError] = useState<string | null>(null)
  const doc = API_DOCS.find((item) => item.id === tab) ?? API_DOCS[0]

  async function copy(value: string, title: string) {
    await copyText(value)
    toast.success(title, 'Copied in the browser. No request was sent.')
  }

  function saveLimits() {
    const perMinute = Number(limits.perMinute)
    const concurrent = Number(limits.concurrent)
    const maxUploadMb = Number(limits.maxUploadMb)
    if (!Number.isInteger(perMinute) || perMinute < 1 || perMinute > 10000) {
      setLimitError('Requests per minute must be a whole number from 1 to 10000.')
      return
    }
    if (!Number.isInteger(concurrent) || concurrent < 1 || concurrent > 32) {
      setLimitError('Concurrent requests must be a whole number from 1 to 32.')
      return
    }
    if (!Number.isInteger(maxUploadMb) || maxUploadMb < 1 || maxUploadMb > 2000) {
      setLimitError('Max upload must be a whole number of megabytes from 1 to 2000.')
      return
    }
    setLimitError(null)
    updateApiLimits({
      perMinute: String(perMinute),
      concurrent: String(concurrent),
      maxUploadMb: String(maxUploadMb),
    })
    toast.success('Limits saved', 'Kept for this session. There is no API to enforce them.')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="System"
        title="API management"
        description="The contract below is a sketch. Copying a path or a key does not call a server, and Phase 1 does not expose an endpoint."
      />

      <div className="grid gap-4 xl:grid-cols-2">
        <SectionCard title="Endpoint" description="Planned path for a later service.">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <code className="min-w-0 flex-1 truncate rounded-lg border border-line bg-canvas px-3 py-2 font-mono text-sm text-ink">
              {API_ENDPOINT}
            </code>
            <Button variant="secondary" icon={<Copy className="size-4" />} onClick={() => void copy(API_ENDPOINT, 'Endpoint copied')}>
              Copy
            </Button>
          </div>
          <div className="mt-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-ink">API status</p>
              <p className="text-xs text-muted">Specification only. Nothing is listening on this path.</p>
            </div>
            <StatusBadge status="Not connected" />
          </div>
        </SectionCard>

        <SectionCard title="Authentication" description="Placeholder key generated in the browser. It is not registered anywhere.">
          <p className="font-mono text-sm break-all text-ink">{revealed ? apiKey : maskApiKey(apiKey)}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setRevealed((current) => !current)}>
              {revealed ? 'Hide key' : 'Reveal key'}
            </Button>
            <Button variant="secondary" icon={<Copy className="size-4" />} onClick={() => void copy(apiKey, 'Sample key copied')}>
              Copy key
            </Button>
            <Button variant="secondary" icon={<RefreshCw className="size-4" />} onClick={() => setConfirmOpen(true)}>
              Regenerate
            </Button>
          </div>
        </SectionCard>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <SectionCard title="Request limits" description="Saved in this session only.">
          <div className="grid gap-4 sm:grid-cols-3">
            <TextField
              label="Requests per minute"
              name="perMinute"
              inputMode="numeric"
              value={limits.perMinute}
              onChange={(event) => setLimits({ ...limits, perMinute: event.target.value })}
            />
            <TextField
              label="Concurrent requests"
              name="concurrent"
              inputMode="numeric"
              value={limits.concurrent}
              onChange={(event) => setLimits({ ...limits, concurrent: event.target.value })}
            />
            <TextField
              label="Max upload (MB)"
              name="maxUploadMb"
              inputMode="numeric"
              value={limits.maxUploadMb}
              onChange={(event) => setLimits({ ...limits, maxUploadMb: event.target.value })}
            />
          </div>
          {limitError && <p className="mt-3 text-xs text-rose-600">{limitError}</p>}
          <Button className="mt-4" onClick={saveLimits}>
            Save limits
          </Button>
        </SectionCard>
        <SectionCard title="Supported formats" description="The same set the transcription screen accepts.">
          <div className="flex flex-wrap gap-2">
            {AUDIO_FORMATS.map((format) => (
              <span key={format} className="rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700">
                {format}
              </span>
            ))}
          </div>
          <p className="mt-4 text-sm leading-6 text-muted">
            A future service would reject anything else. This page does not accept uploads.
          </p>
        </SectionCard>
      </div>

      <SectionCard title="API documentation" description="Sample requests and responses. They are not executable here.">
        <Tabs
          label="Documentation sections"
          value={tab}
          onChange={setTab}
          tabs={API_DOCS.map((item) => ({ id: item.id, label: item.label }))}
        />
        {doc && (
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <CodeBlock title="Request" code={doc.request} onCopy={() => void copy(doc.request, 'Request copied')} />
            <CodeBlock title="Response" code={doc.response} onCopy={() => void copy(doc.response, 'Response copied')} />
          </div>
        )}
      </SectionCard>

      <Modal
        open={confirmOpen}
        title="Regenerate sample key"
        description="The previous preview key is replaced in this browser session only. No server is contacted."
        onClose={() => setConfirmOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                regenerateApiKey()
                setRevealed(false)
                setConfirmOpen(false)
                toast.success('Sample key replaced', 'The new key exists only in this page.')
              }}
            >
              Regenerate
            </Button>
          </>
        }
      >
        <p className="text-sm leading-6 text-muted">
          Keys use the prefix <span className="font-mono text-ink">cts_demo_</span> so they stay obviously fake.
        </p>
      </Modal>
    </div>
  )
}

function CodeBlock({ title, code, onCopy }: { title: string; code: string; onCopy: () => void }) {
  return (
    <div className="overflow-hidden rounded-2xl bg-navy-950 text-slate-100">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2">
        <p className="text-xs font-medium tracking-wide text-slate-300 uppercase">{title}</p>
        <button type="button" onClick={onCopy} className={cn('cursor-pointer text-xs font-medium text-sky-300 hover:text-white')}>
          Copy
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-6 whitespace-pre">{code}</pre>
    </div>
  )
}
