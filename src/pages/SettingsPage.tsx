import { useState } from 'react'
import { Link } from 'react-router-dom'
import { INITIAL_SETTINGS, PREFERENCE_LABELS } from '../data/sampleData.ts'
import type { ProcessingPreference, ServerSettings } from '../data/sampleData.ts'
import { useDemo } from '../state/DemoStore.tsx'
import { useToast } from '../components/ui/Toast.tsx'
import { Button } from '../components/ui/Button.tsx'
import { PageHeader } from '../components/ui/PageHeader.tsx'
import { SectionCard } from '../components/ui/SectionCard.tsx'
import { Select } from '../components/ui/Select.tsx'
import { TextField } from '../components/ui/TextField.tsx'
import { Toggle } from '../components/ui/Toggle.tsx'
import { cn } from '../lib/cn.ts'
import { DefaultProviderSection } from '../components/settings/DefaultProviderSection.tsx'

type FieldErrors = Partial<Record<'serverName' | 'serverAddress' | 'serverPort' | 'maxConcurrent', string>>

function sameSettings(left: ServerSettings, right: ServerSettings) {
  return (Object.keys(left) as (keyof ServerSettings)[]).every((key) => left[key] === right[key])
}

function validate(draft: ServerSettings): FieldErrors {
  const errors: FieldErrors = {}
  if (!draft.serverName.trim()) errors.serverName = 'Enter a server name.'
  if (!draft.serverAddress.trim()) errors.serverAddress = 'Enter a server address.'
  else if (!/^[a-zA-Z0-9.-]+$/.test(draft.serverAddress.trim())) {
    errors.serverAddress = 'Use a hostname without a scheme or path.'
  }
  const port = Number(draft.serverPort)
  if (!Number.isInteger(port) || port < 1 || port > 65535) errors.serverPort = 'Enter a port from 1 to 65535.'
  const concurrent = Number(draft.maxConcurrent)
  if (!Number.isInteger(concurrent) || concurrent < 1 || concurrent > 32) {
    errors.maxConcurrent = 'Enter a whole number from 1 to 32.'
  }
  return errors
}

export function SettingsPage() {
  const { settings, models, languages, commitSettings } = useDemo()
  const toast = useToast()
  const [draft, setDraft] = useState<ServerSettings>(settings)
  const [errors, setErrors] = useState<FieldErrors>({})
  const dirty = !sameSettings(draft, settings)

  const modelOptions = models.map((model) => ({
    value: model.id,
    label: model.enabled ? `${model.version} · ${model.name}` : `${model.version} · disabled`,
  }))
  const languageOptions = languages.map((language) => ({
    value: language.code,
    label: language.enabled ? language.name : `${language.name} (disabled)`,
  }))

  function patch<K extends keyof ServerSettings>(key: K, value: ServerSettings[K]) {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  function save() {
    const nextErrors = validate(draft)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      toast.error('Check the form', 'A few fields need a valid value.')
      return
    }
    const model = models.find((item) => item.id === draft.defaultModelId)
    if (!model?.enabled) {
      toast.error('Model is disabled', 'Enable it on AI Models before making it the default.')
      return
    }
    const next: ServerSettings = {
      ...draft,
      serverName: draft.serverName.trim(),
      serverAddress: draft.serverAddress.trim(),
      serverPort: String(Number(draft.serverPort)),
      maxConcurrent: String(Number(draft.maxConcurrent)),
    }
    commitSettings(next)
    setDraft(next)
    toast.success('Settings saved', 'Stored for this browser session only. Nothing was sent to a server.')
  }

  function reset() {
    if (!dirty) {
      toast.info('No unsaved changes', 'The form already matches the saved session.')
      return
    }
    setDraft(settings)
    setErrors({})
    toast.info('Draft reset', 'Restored the last saved session values.')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="System"
        title="Settings"
        description="Identity, defaults, and capacity for the demo shell. Save keeps values in this browser session."
        actions={
          <>
            <Button variant="secondary" onClick={reset}>
              Reset
            </Button>
            <Button onClick={save}>Save changes</Button>
          </>
        }
      />

      <DefaultProviderSection />

      <div className="grid gap-4 xl:grid-cols-2">
        <SectionCard title="Server identity" description="Shown in the top bar after you save.">
          <div className="grid gap-4">
            <TextField
              label="Server name"
              name="serverName"
              value={draft.serverName}
              error={errors.serverName}
              onChange={(event) => patch('serverName', event.target.value)}
            />
            <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_140px]">
              <TextField
                label="Server address"
                name="serverAddress"
                value={draft.serverAddress}
                error={errors.serverAddress}
                hint="Hostname only, for example cts.canberra.internal."
                onChange={(event) => patch('serverAddress', event.target.value)}
              />
              <TextField
                label="Server port"
                name="serverPort"
                inputMode="numeric"
                value={draft.serverPort}
                error={errors.serverPort}
                onChange={(event) => patch('serverPort', event.target.value)}
              />
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Defaults" description="Used the next time the transcription screen opens.">
          <div className="grid gap-4">
            <Select
              label="Default AI model"
              value={draft.defaultModelId}
              onChange={(defaultModelId) => patch('defaultModelId', defaultModelId)}
              options={modelOptions}
              hint="A disabled model cannot be saved as the default."
            />
            <Select
              label="Default language"
              value={draft.defaultSourceLanguage}
              onChange={(defaultSourceLanguage) => patch('defaultSourceLanguage', defaultSourceLanguage)}
              options={languageOptions}
            />
          </div>
        </SectionCard>

        <SectionCard title="Processing" description="Preferences for a future engine. They do not run a model.">
          <div className="space-y-4">
            <Select
              label="Processing preference"
              value={draft.processingPreference}
              onChange={(value) => patch('processingPreference', value as ProcessingPreference)}
              options={(Object.keys(PREFERENCE_LABELS) as ProcessingPreference[]).map((key) => ({
                value: key,
                label: PREFERENCE_LABELS[key],
              }))}
              hint={
                draft.processingPreference === 'latency'
                  ? 'Shorter beams when an engine is connected.'
                  : draft.processingPreference === 'accuracy'
                    ? 'Larger beams when an engine is connected.'
                    : 'General duty desk.'
              }
            />
            <div>
              <p className="mb-2 text-sm font-medium text-ink">GPU / CPU preference</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <Choice
                  title="Prefer GPU"
                  body="Use the sample GPU path when a device exists."
                  checked={draft.preferGpu}
                  onClick={() => patch('preferGpu', true)}
                />
                <Choice
                  title="CPU only"
                  body="Stay on CPU even if a GPU is listed."
                  checked={!draft.preferGpu}
                  onClick={() => patch('preferGpu', false)}
                />
              </div>
            </div>
            <TextField
              label="Maximum concurrent requests"
              name="maxConcurrent"
              inputMode="numeric"
              value={draft.maxConcurrent}
              error={errors.maxConcurrent}
              hint="Whole number from 1 to 32."
              onChange={(event) => patch('maxConcurrent', event.target.value)}
            />
          </div>
        </SectionCard>

        <SectionCard
          title="Privacy preferences"
          description="Saved with this form. The same switches on Privacy & Security apply immediately."
          action={
            <Link to="/privacy" className="text-sm font-medium text-brand hover:underline">
              Open privacy
            </Link>
          }
        >
          <div className="space-y-4">
            <Toggle checked={draft.audioStorage} onChange={(audioStorage) => patch('audioStorage', audioStorage)} label="Audio storage" description="Off in the sample policy." />
            <Toggle checked={draft.transcriptStorage} onChange={(transcriptStorage) => patch('transcriptStorage', transcriptStorage)} label="Transcript storage" description="Off in the sample policy." />
            <Toggle checked={draft.permanentHistory} onChange={(permanentHistory) => patch('permanentHistory', permanentHistory)} label="Permanent history" description="Off. Request history in this session is temporary and is not kept." />
            <Toggle checked={draft.tempCleanup} onChange={(tempCleanup) => patch('tempCleanup', tempCleanup)} label="Temporary file cleanup" description="On in the sample policy." />
            <Toggle checked={draft.contentLogging} onChange={(contentLogging) => patch('contentLogging', contentLogging)} label="Content logging" description="Off in the sample policy." />
          </div>
          <button
            type="button"
            className="mt-4 cursor-pointer text-xs font-medium text-muted hover:text-ink"
            onClick={() => {
              setDraft((current) => ({
                ...current,
                audioStorage: INITIAL_SETTINGS.audioStorage,
                transcriptStorage: INITIAL_SETTINGS.transcriptStorage,
                permanentHistory: INITIAL_SETTINGS.permanentHistory,
                tempCleanup: INITIAL_SETTINGS.tempCleanup,
                contentLogging: INITIAL_SETTINGS.contentLogging,
              }))
              toast.info('Privacy draft restored', 'Save to keep the sample policy.')
            }}
          >
            Restore sample privacy values
          </button>
        </SectionCard>
      </div>

      <div className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3">
        <p className="text-xs text-muted">{dirty ? 'Unsaved changes in this form.' : 'The form matches the saved session.'}</p>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={reset}>
            Reset
          </Button>
          <Button onClick={save}>Save changes</Button>
        </div>
      </div>
    </div>
  )
}

function Choice({
  title,
  body,
  checked,
  onClick,
}: {
  title: string
  body: string
  checked: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      aria-pressed={checked}
      onClick={onClick}
      className={cn(
        'cursor-pointer rounded-xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40',
        checked ? 'border-brand bg-brand-50 ring-2 ring-brand/20' : 'border-line hover:bg-slate-50',
      )}
    >
      <span className="block text-sm font-semibold text-ink">{title}</span>
      <span className="mt-1 block text-xs leading-5 text-muted">{body}</span>
    </button>
  )
}
