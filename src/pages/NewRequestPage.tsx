import { useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Cloud, FileAudio, Server, Sparkles, TriangleAlert, Upload, WifiOff } from 'lucide-react'
import { AUDIO_EXTENSIONS, AUDIO_FORMATS } from '../data/sampleData.ts'
import {
  OFFLINE_PROVIDER,
  PRIVACY_STATEMENT,
  choiceLabel,
  choiceParameter,
  providerById,
  resolveProvider,
  type ProviderChoice,
} from '../data/providers.ts'
import type { TranslationRequest } from '../data/providers.ts'
import { formatBytes } from '../lib/format.ts'
import { cn, panel } from '../lib/cn.ts'
import { useDemo } from '../state/DemoStore.tsx'
import { useToast } from '../components/ui/Toast.tsx'
import { Button } from '../components/ui/Button.tsx'
import { PageHeader } from '../components/ui/PageHeader.tsx'
import { Select } from '../components/ui/Select.tsx'
import { StatusBadge } from '../components/ui/StatusBadge.tsx'
import { TextField } from '../components/ui/TextField.tsx'

type LocalFile = { name: string; size: number }

export function NewRequestPage() {
  const { languages, defaultModel, defaultProviderId, submitTranslationRequest } = useDemo()
  const toast = useToast()
  const inputRef = useRef<HTMLInputElement>(null)
  const dragDepth = useRef(0)
  const [file, setFile] = useState<LocalFile | null>(null)
  const [audioUrl, setAudioUrl] = useState('')
  const [dragging, setDragging] = useState(false)
  const [source, setSource] = useState('auto')
  const [target, setTarget] = useState('hi')
  const [choice, setChoice] = useState<ProviderChoice>('automatic')
  const [fileError, setFileError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [outcome, setOutcome] = useState<TranslationRequest | null>(null)

  const configured = providerById(defaultProviderId)
  const preview = resolveProvider(choice, defaultProviderId)
  const parameter = choiceParameter(choice)
  const languageOptions = languages.map((language) => ({
    value: language.code,
    label: language.enabled ? language.name : `${language.name} (disabled)`,
  }))
  const sourceOptions = [{ value: 'auto', label: 'Auto Detect' }, ...languageOptions]
  const externalWarning =
    choice === 'elevenlabs' ||
    choice === 'private_api' ||
    (choice === 'automatic' && configured.external)

  function acceptFile(next: File) {
    if (!AUDIO_EXTENSIONS.test(next.name)) {
      setFileError(`${next.name} is not a supported audio file.`)
      toast.error('Unsupported file', 'Use WAV, MP3, M4A, FLAC, OGG, or WEBM. Nothing was uploaded.')
      return
    }
    setFileError(null)
    setFile({ name: next.name, size: next.size })
    toast.info('File attached locally', 'Only the name and size are kept. Audio is not uploaded.')
  }

  function submit() {
    const url = audioUrl.trim()
    if (!file && !url) {
      toast.error('Add audio', 'Choose a file or enter an audio URL. Nothing is uploaded either way.')
      return
    }
    const sourceLanguage = languages.find((language) => language.code === source)
    const targetLanguage = languages.find((language) => language.code === target)
    if (!targetLanguage) {
      toast.error('Choose a target language', 'The sample catalogue has no matching language.')
      return
    }
    const sourceCode = source === 'auto' ? 'en' : source
    const sourceName = source === 'auto' ? 'Auto Detect' : (sourceLanguage?.name ?? source)
    const audioName = file?.name ?? url
    setSubmitting(true)
    window.setTimeout(() => {
      const request = submitTranslationRequest({
        audioName,
        choice,
        sourceCode,
        sourceLanguage: source === 'auto' ? 'English (auto)' : sourceName,
        targetCode: target,
        targetLanguage: targetLanguage.name,
      })
      setOutcome(request)
      setSubmitting(false)
      if (request.error) {
        toast.error('Provider unavailable', 'The requested provider was not replaced.')
      } else {
        toast.success('Sample ready', 'This is a UI demo. No provider was called.')
      }
    }, preview.error ? 250 : 700)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Operations"
        title="New Translation Request"
        description="Submit audio for a transcription or translation preview. The result is a static sample. No file is uploaded and no provider is called."
        actions={
          <Link to="/requests" className="text-sm font-medium text-brand hover:underline">
            Request history
          </Link>
        }
      />

      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm leading-6 text-ink">{PRIVACY_STATEMENT}</p>
        <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
          <span className="size-1.5 rounded-full bg-slate-500" />
          Temporary processing
        </span>
      </div>

      <section className={cn(panel, 'p-5')}>
        <h2 className="text-sm font-semibold text-ink">Audio</h2>
        <p className="mt-1 text-xs text-muted">Use a file, a URL, or both. The URL is not fetched.</p>
        <div
          className={cn(
            'mt-4 flex min-h-36 flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-6 text-center transition',
            dragging ? 'border-brand bg-brand-50' : 'border-slate-300 bg-canvas',
          )}
          onDragEnter={(event) => {
            event.preventDefault()
            dragDepth.current += 1
            setDragging(true)
          }}
          onDragOver={(event) => event.preventDefault()}
          onDragLeave={(event) => {
            event.preventDefault()
            dragDepth.current -= 1
            if (dragDepth.current <= 0) {
              dragDepth.current = 0
              setDragging(false)
            }
          }}
          onDrop={(event) => {
            event.preventDefault()
            dragDepth.current = 0
            setDragging(false)
            const first = event.dataTransfer.files[0]
            if (first) acceptFile(first)
          }}
        >
          <Upload className="size-5 text-brand" />
          <p className="mt-2 text-sm font-medium text-ink">Drop an audio file</p>
          <Button className="mt-3" variant="secondary" icon={<FileAudio className="size-4" />} onClick={() => inputRef.current?.click()}>
            Browse audio
          </Button>
          <input
            ref={inputRef}
            type="file"
            accept=".wav,.mp3,.m4a,.flac,.ogg,.webm"
            className="sr-only"
            onChange={(event) => {
              const next = event.target.files?.[0]
              if (next) acceptFile(next)
            }}
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {AUDIO_FORMATS.map((format) => (
            <span key={format} className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">
              {format}
            </span>
          ))}
        </div>
        {file && (
          <p className="mt-3 text-sm text-ink">
            <span className="font-medium">{file.name}</span>
            <span className="text-muted"> · {formatBytes(file.size)} · local preview only</span>
          </p>
        )}
        {fileError && <p className="mt-2 text-xs text-rose-600">{fileError}</p>}
        <div className="mt-4">
          <TextField
            label="Audio URL"
            name="audioUrl"
            value={audioUrl}
            placeholder="https://media.example/briefing.wav"
            hint="Shown on the sample request. The address is not opened."
            onChange={(event) => setAudioUrl(event.target.value)}
          />
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className={cn(panel, 'p-5')}>
          <Select
            label="Source language"
            value={source}
            onChange={setSource}
            options={sourceOptions}
            hint="Auto Detect is the default. The sample reports English when detection is left on."
          />
        </div>
        <div className={cn(panel, 'p-5')}>
          <Select label="Target language" value={target} onChange={setTarget} options={languageOptions} />
        </div>
      </section>

      <section className={cn(panel, 'p-5')} aria-labelledby="provider-heading">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="provider-heading" className="text-sm font-semibold text-ink">
              Translation provider
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-5 text-muted">
              An explicit provider is never swapped for another one. If it is unavailable, the request fails.
            </p>
          </div>
        </div>
        {externalWarning && (
          <p className="mt-4 rounded-xl bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-700">
            ElevenLabs and the Private API may process data outside this server. This demo does not send audio, and no keys or tokens are shown.
          </p>
        )}
        <div className="mt-4 grid gap-3 lg:grid-cols-2" role="radiogroup" aria-label="Translation provider">
          <ProviderCard
            selected={choice === 'automatic'}
            onSelect={() => setChoice('automatic')}
            icon={<Sparkles className="size-4" />}
            title="Automatic"
            badge="Default selection"
            tone="active"
            body={`If the request has no provider, the server uses its configured default. That default is ${configured.name} (${configured.serviceInfo}). The server picks it automatically.`}
          />
          <ProviderCard
            selected={choice === 'whisper_local'}
            onSelect={() => setChoice('whisper_local')}
            icon={<Server className="size-4" />}
            title="Whisper Local"
            badge="Local Processing"
            tone="active"
            body={`Processing happens on our own server with the locally hosted Faster-Whisper model. Configured model: ${defaultModel.name}. Weights are not loaded in this demo.`}
          />
          <ProviderCard
            selected={choice === 'elevenlabs'}
            onSelect={() => setChoice('elevenlabs')}
            icon={<Cloud className="size-4" />}
            title="ElevenLabs"
            badge={providerById('elevenlabs').connection}
            tone="active"
            body={`${providerById('elevenlabs').summary} Service: ${providerById('elevenlabs').serviceInfo}. Last connection check: ${providerById('elevenlabs').lastCheck}.`}
          />
          <ProviderCard
            selected={choice === 'private_api'}
            onSelect={() => setChoice('private_api')}
            icon={<Cloud className="size-4" />}
            title="Private API"
            badge={providerById('private_api').connection}
            tone="active"
            body={`${providerById('private_api').summary} ${providerById('private_api').serviceInfo}. Last connection check: ${providerById('private_api').lastCheck}.`}
          />
          <ProviderCard
            selected={choice === 'offline_sample'}
            onSelect={() => setChoice('offline_sample')}
            icon={<WifiOff className="size-4" />}
            title="Offline sample"
            badge="Unavailable"
            tone="inactive"
            body={OFFLINE_PROVIDER.summary}
          />
        </div>
      </section>

      <section className={cn(panel, 'p-5')}>
        <h2 className="text-sm font-semibold text-ink">How this request would be routed</h2>
        <dl className="mt-3 grid gap-3 sm:grid-cols-3">
          <Info label="Request field" value={parameter ? `provider=${parameter}` : 'No provider field'} />
          <Info
            label="Provider used"
            value={preview.actual ? providerById(preview.actual).name : 'None — request refused'}
          />
          <Info label="Fallback" value={preview.error ? 'Not applied' : choice === 'automatic' ? 'Default only' : 'Not needed'} />
        </dl>
        {preview.error && (
          <p className="mt-3 text-sm leading-6 text-rose-700">{preview.error}</p>
        )}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button onClick={submit} disabled={submitting}>
            {submitting ? 'Preparing sample…' : 'Submit request'}
          </Button>
          <p className="text-xs text-muted">Sample output only. The button does not contact a provider.</p>
        </div>
      </section>

      {outcome?.error && (
        <section className="rounded-2xl border border-rose-200 bg-rose-50 p-5" role="alert">
          <div className="flex items-start gap-3">
            <TriangleAlert className="mt-0.5 size-5 shrink-0 text-rose-700" />
            <div>
              <h2 className="text-sm font-semibold text-rose-800">Provider unavailable</h2>
              <p className="mt-1 text-sm leading-6 text-rose-800">{outcome.error}</p>
              <p className="mt-2 text-xs text-rose-700">
                Request {outcome.id} was recorded as Failed. Actual provider used: none.
              </p>
            </div>
          </div>
        </section>
      )}

      {outcome && !outcome.error && (
        <section className={cn(panel, 'p-5')}>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-semibold text-ink">Sample result</h2>
            <StatusBadge status="Sample ready" />
            <StatusBadge status={outcome.status} />
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
              Temporary processing
            </span>
          </div>
          <p className="mt-2 text-xs leading-5 text-muted">
            UI demonstration. This text is a static sample. No audio was transcribed and no provider was called.
          </p>
          <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Info label="Request ID" value={outcome.id} />
            <Info label="Selected" value={choiceLabel(choice)} />
            <Info label="Actual provider used" value={outcome.actualProvider ? providerById(outcome.actualProvider).name : 'None'} />
            <Info label="Processing time" value={outcome.processingTime} />
          </dl>
          <Passage title="Transcription" text={outcome.transcript ?? ''} code={outcome.sourceCode} />
          {outcome.translation && <Passage title="Translation" text={outcome.translation} code={outcome.targetCode} />}
        </section>
      )}
    </div>
  )
}

function badgeClass(badge: string, tone: 'active' | 'inactive') {
  if (tone === 'inactive' || badge === 'Unavailable') return 'bg-slate-200 text-slate-600'
  if (badge === 'Connected' || badge === 'Local Processing') return 'bg-emerald-50 text-emerald-800'
  return 'bg-brand-50 text-brand-700'
}

function ProviderCard({
  selected,
  onSelect,
  icon,
  title,
  badge,
  body,
  tone,
}: {
  selected: boolean
  onSelect: () => void
  icon: ReactNode
  title: string
  badge: string
  body: string
  tone: 'active' | 'inactive'
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        'flex cursor-pointer gap-3 rounded-2xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40',
        tone === 'inactive' ? 'bg-slate-50' : 'bg-white',
        selected ? 'border-brand ring-2 ring-brand/20' : 'border-line hover:border-slate-300',
      )}
    >
      <span
        className={cn(
          'mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl',
          tone === 'inactive' ? 'bg-slate-200 text-slate-500' : 'bg-brand-50 text-brand',
        )}
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-ink">{title}</span>
          <span className={cn('rounded-full px-2 py-0.5 text-[11px] font-medium', badgeClass(badge, tone))}>{badge}</span>
        </span>
        <span className="mt-1 block text-xs leading-5 text-muted">{body}</span>
      </span>
      <span
        className={cn(
          'mt-1 size-4 shrink-0 rounded-full border',
          selected ? 'border-brand bg-brand shadow-[inset_0_0_0_3px_white]' : 'border-slate-300 bg-white',
        )}
        aria-hidden="true"
      />
    </button>
  )
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-canvas px-3 py-2">
      <dt className="text-[11px] font-semibold tracking-wide text-muted uppercase">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-ink">{value}</dd>
    </div>
  )
}

function Passage({ title, text, code }: { title: string; text: string; code: string }) {
  return (
    <div className="mt-4">
      <h3 className="text-[11px] font-semibold tracking-wide text-muted uppercase">{title}</h3>
      <p lang={code === 'zh' ? 'zh-Hans' : code} dir={code === 'ar' ? 'rtl' : 'ltr'} className="mt-2 text-[15px] leading-7 text-ink">
        {text}
      </p>
    </div>
  )
}
