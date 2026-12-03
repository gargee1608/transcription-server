import { useEffect, useRef, useState, type DragEvent, type ReactNode } from 'react'
import { Copy, Download, FileAudio, Loader2, Upload } from 'lucide-react'
import { AUDIO_EXTENSIONS, AUDIO_FORMATS } from '../data/sampleData.ts'
import { copyText, downloadText } from '../lib/clipboard.ts'
import { formatBytes } from '../lib/format.ts'
import { cn } from '../lib/cn.ts'
import {
  formatTranscriptDocument,
  runDemoTranscription,
  type TranscriptionResult,
} from '../services/transcriptionService.ts'
import { useDemo } from '../state/DemoStore.tsx'
import { useToast } from '../components/ui/Toast.tsx'
import { Button } from '../components/ui/Button.tsx'
import { EmptyState } from '../components/ui/EmptyState.tsx'
import { PageHeader } from '../components/ui/PageHeader.tsx'
import { SectionCard } from '../components/ui/SectionCard.tsx'
import { Select } from '../components/ui/Select.tsx'
import { StatusBadge } from '../components/ui/StatusBadge.tsx'
import { Toggle } from '../components/ui/Toggle.tsx'

type LocalFile = { name: string; size: number }

const STAGES = [
  { at: 15, label: 'Reading the file name' },
  { at: 45, label: 'Assigning a demo request' },
  { at: 75, label: 'Preparing sample text' },
  { at: 100, label: 'Sample ready' },
]

export function TranscriptionPage() {
  const { settings, languages, defaultModel } = useDemo()
  const toast = useToast()
  const inputRef = useRef<HTMLInputElement>(null)
  const dragDepth = useRef(0)
  const timer = useRef<number | null>(null)
  const mounted = useRef(true)

  const [file, setFile] = useState<LocalFile | null>(null)
  const [fileError, setFileError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const [source, setSource] = useState(settings.defaultSourceLanguage)
  const [target, setTarget] = useState(settings.defaultTargetLanguage)
  const [autoDetect, setAutoDetect] = useState(settings.autoDetect)
  const [translate, setTranslate] = useState(settings.translationEnabled)
  const [phase, setPhase] = useState<'idle' | 'running' | 'done'>('idle')
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState<TranscriptionResult | null>(null)

  const enabled = languages.filter((language) => language.enabled)
  const options = enabled.map((language) => ({ value: language.code, label: language.name }))

  useEffect(() => {
    mounted.current = true
    const prevent = (event: Event) => event.preventDefault()
    window.addEventListener('dragover', prevent)
    window.addEventListener('drop', prevent)
    return () => {
      mounted.current = false
      if (timer.current) window.clearInterval(timer.current)
      window.removeEventListener('dragover', prevent)
      window.removeEventListener('drop', prevent)
    }
  }, [])

  useEffect(() => {
    const codes = languages.filter((language) => language.enabled).map((language) => language.code)
    if (codes.length === 0) return
    if (!codes.includes(source)) setSource(codes[0] ?? source)
    if (!codes.includes(target)) setTarget(codes[0] ?? target)
  }, [languages, source, target])

  function acceptFile(next: File) {
    if (!AUDIO_EXTENSIONS.test(next.name)) {
      setFileError(`${next.name} is not a supported audio file.`)
      toast.error('Unsupported file', 'Use WAV, MP3, M4A, FLAC, OGG, or WEBM. Nothing was uploaded.')
      return
    }
    setFileError(null)
    setFile({ name: next.name, size: next.size })
    toast.info('File attached locally', 'The browser is only showing the name and size. Audio is not uploaded.')
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    dragDepth.current = 0
    setDragging(false)
    const dropped = event.dataTransfer.files
    if (dropped.length > 1) toast.info('First file only', 'Additional files were ignored.')
    const first = dropped[0]
    if (first) acceptFile(first)
  }

  async function start() {
    if (phase === 'running') return
    if (enabled.length === 0) {
      toast.error('No languages enabled', 'Turn a language on under Language Management.')
      return
    }
    const fileName = file?.name ?? 'sample-briefing.wav'
    if (!file) {
      toast.info('Built-in sample name', 'No file was attached. The preview uses sample-briefing.wav.')
    }
    setPhase('running')
    setResult(null)
    setProgress(8)
    if (timer.current) window.clearInterval(timer.current)
    timer.current = window.setInterval(() => {
      setProgress((current) => (current >= 90 ? current : Math.min(90, current + 6)))
    }, 220)
    try {
      const next = await runDemoTranscription({
        fileName,
        fileBytes: file?.size ?? null,
        autoDetect,
        sourceLanguage: source,
        targetLanguage: target,
        translate,
        modelName: defaultModel.name,
        modelVersion: defaultModel.version,
        processingPreference: settings.processingPreference,
        preferGpu: settings.preferGpu,
      })
      if (!mounted.current) return
      setProgress(100)
      setResult(next)
      setPhase('done')
      toast.success('Sample ready', 'This is a UI demo. Nothing was transcribed.')
    } finally {
      if (timer.current) window.clearInterval(timer.current)
    }
  }

  async function copyResult() {
    if (!result) return
    await copyText(formatTranscriptDocument(result))
    toast.success('Sample copied', 'The text on the clipboard is a UI demo, not a transcription.')
  }

  function downloadResult() {
    if (!result) return
    downloadText(`${result.requestId}-sample-transcript.txt`, formatTranscriptDocument(result))
    toast.success('Sample downloaded', 'The .txt file is labelled as a UI demo.')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Operations"
        title="Transcription"
        description="Attach a file to preview its name and size. Start runs a short demo timer, then shows a static sample. No audio leaves the browser and no model runs."
      />

      <div className="grid gap-4 xl:grid-cols-2">
        <SectionCard title="Audio and languages" description="Controls for this preview only.">
          <div className="space-y-5">
            <div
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
              onDrop={onDrop}
              className={cn(
                'flex min-h-48 flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-8 text-center transition',
                dragging ? 'border-brand bg-brand-50' : 'border-slate-300 bg-canvas hover:border-brand',
              )}
            >
              <span className="mb-3 flex size-11 items-center justify-center rounded-2xl bg-white text-brand shadow-sm">
                <Upload className="size-5" />
              </span>
              <p className="text-sm font-medium text-ink">Drop an audio file here</p>
              <p className="mt-1 text-xs text-muted">Nothing is uploaded. The name and size stay in this page.</p>
              <Button className="mt-4" variant="secondary" icon={<FileAudio className="size-4" />} onClick={() => inputRef.current?.click()}>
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

            <div className="flex flex-wrap gap-2">
              {AUDIO_FORMATS.map((format) => (
                <span key={format} className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium tracking-wide text-slate-600">
                  {format}
                </span>
              ))}
            </div>

            {file && (
              <div className="flex items-center gap-3 rounded-xl border border-line bg-canvas px-3 py-3">
                <FileAudio className="size-4 shrink-0 text-brand" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">{file.name}</p>
                  <p className="text-xs text-muted">{formatBytes(file.size)} · held in the browser only</p>
                </div>
                <button
                  type="button"
                  className="cursor-pointer text-xs font-medium text-muted hover:text-ink"
                  onClick={() => {
                    setFile(null)
                    if (inputRef.current) inputRef.current.value = ''
                  }}
                >
                  Remove
                </button>
              </div>
            )}
            {!file && <p className="text-xs text-muted">No audio selected. Start still runs, using the built-in name sample-briefing.wav.</p>}
            {fileError && <p className="text-xs text-rose-600">{fileError}</p>}

            <Select
              label="Source language"
              value={source}
              onChange={setSource}
              options={options}
              disabled={autoDetect || options.length === 0}
              hint={autoDetect ? 'Automatic detection is on. The sample result will report a detected language.' : undefined}
            />
            <Toggle
              id="auto-detect"
              checked={autoDetect}
              onChange={setAutoDetect}
              label="Automatic language detection"
              description="Preview only. Detection is not performed."
            />
            <Select label="Target language" value={target} onChange={setTarget} options={options} disabled={options.length === 0} />
            <Toggle
              id="translate"
              checked={translate}
              onChange={setTranslate}
              label="Translation"
              description="When this is on, the sample includes a second passage in the target language."
            />

            <Button
              className="w-full"
              onClick={() => void start()}
              disabled={phase === 'running'}
              icon={phase === 'running' ? <Loader2 className="size-4 animate-spin" /> : undefined}
            >
              {phase === 'running' ? 'Running demo…' : 'Start transcription'}
            </Button>
            <p className="text-center text-[11px] text-muted">
              Default model for this preview: {defaultModel.version}. Change it under AI Models.
            </p>
          </div>
        </SectionCard>

        <SectionCard title="Results" description="Shown only after the demo timer finishes." bodyClassName="p-0">
          {phase === 'idle' && (
            <EmptyState
              icon={<FileAudio className="size-5" />}
              title="No sample yet"
              body="Choose a file if you want its name on the result, then start the demo. The text that appears is written in advance."
            />
          )}
          {phase === 'running' && (
            <div className="space-y-4 p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-ink">Running the UI demo</p>
                <p className="font-mono text-sm text-brand tabular-nums">{Math.round(progress)}%</p>
              </div>
              <div
                className="h-2 overflow-hidden rounded-full bg-slate-100"
                role="progressbar"
                aria-valuenow={Math.round(progress)}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div className="h-full rounded-full bg-brand transition-[width] duration-200" style={{ width: `${progress}%` }} />
              </div>
              <ol className="space-y-2">
                {STAGES.map((stage) => (
                  <li key={stage.label} className={cn('flex items-center gap-2 text-sm', progress >= stage.at ? 'text-ink' : 'text-muted')}>
                    <span className={cn('size-1.5 rounded-full', progress >= stage.at ? 'bg-brand' : 'bg-slate-300')} />
                    {stage.label}
                  </li>
                ))}
              </ol>
              <p className="text-xs text-muted">No audio is uploaded and no model is running.</p>
            </div>
          )}
          {phase === 'done' && result && (
            <div className="space-y-5 p-5">
              <div className="rounded-xl border border-brand/20 bg-brand-50 px-4 py-3 text-sm leading-6 text-brand-800">
                UI demonstration. The passages below are a static sample. No audio was transcribed and no model was loaded.
              </div>
              <dl className="grid grid-cols-2 gap-3">
                <Meta label="Detected language" value={`${result.detectedLanguageName} · ${result.detectionMode}`} />
                <Meta label="Selected model" value={result.modelVersion} />
                <Meta label="Processing status" value={<StatusBadge status={result.status} />} />
                <Meta label="Sample duration" value={result.durationLabel} />
              </dl>
              <p className="text-xs text-muted">
                {result.fileName}
                {result.fileBytes != null ? ` · ${formatBytes(result.fileBytes)}` : ' · built-in sample name'} · {result.requestId} · {result.preferenceLabel} · {result.deviceLabel}
              </p>
              <Passage title="Original transcription" text={result.original} code={result.detectedLanguageCode} />
              {result.translation ? (
                <Passage title="Translated text" text={result.translation} code={result.targetLanguageCode} />
              ) : (
                <p className="rounded-xl bg-canvas px-4 py-3 text-sm text-muted">{result.translationNote}</p>
              )}
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" icon={<Copy className="size-4" />} onClick={() => void copyResult()}>
                  Copy text
                </Button>
                <Button variant="secondary" icon={<Download className="size-4" />} onClick={downloadResult}>
                  Download text
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setPhase('idle')
                    setResult(null)
                    setProgress(0)
                  }}
                >
                  Clear sample
                </Button>
              </div>
            </div>
          )}
        </SectionCard>
      </div>
    </div>
  )
}

function Meta({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="rounded-xl bg-canvas px-3 py-2">
      <dt className="text-[11px] font-semibold tracking-wide text-muted uppercase">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-ink">{value}</dd>
    </div>
  )
}

function Passage({ title, text, code }: { title: string; text: string; code: string }) {
  return (
    <div>
      <h3 className="text-xs font-semibold tracking-wide text-muted uppercase">{title}</h3>
      <p lang={code === 'zh' ? 'zh-Hans' : code} dir={code === 'ar' ? 'rtl' : 'ltr'} className="mt-2 text-[15px] leading-7 font-normal text-ink">
        {text}
      </p>
    </div>
  )
}
