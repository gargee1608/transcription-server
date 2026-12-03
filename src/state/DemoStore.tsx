import { createContext, useContext, useState, type ReactNode } from 'react'
import {
  INITIAL_API_KEY,
  INITIAL_API_LIMITS,
  INITIAL_JOBS,
  INITIAL_LANGUAGES,
  INITIAL_MODELS,
  INITIAL_SETTINGS,
} from '../data/sampleData.ts'
import type {
  AiModel,
  ApiLimits,
  LanguageEntry,
  ModelConfig,
  QueueJob,
  ServerSettings,
} from '../data/sampleData.ts'

type DemoStore = {
  settings: ServerSettings
  models: AiModel[]
  languages: LanguageEntry[]
  jobs: QueueJob[]
  apiKey: string
  apiLimits: ApiLimits
  defaultModel: AiModel
  patchSettings: (partial: Partial<ServerSettings>) => void
  commitSettings: (next: ServerSettings) => void
  setDefaultModel: (id: string) => 'ok' | 'missing' | 'disabled'
  toggleModel: (id: string, enabled: boolean) => 'ok' | 'missing' | 'default'
  updateModelConfig: (id: string, config: ModelConfig) => void
  addModel: (input: { name: string; version: string; size: string; gpu: string }) => void
  toggleLanguage: (code: string, enabled: boolean) => void
  retryJob: (id: string) => 'ok' | 'missing' | 'not-failed'
  cancelJob: (id: string) => 'ok' | 'missing' | 'not-active'
  regenerateApiKey: () => string
  updateApiLimits: (next: ApiLimits) => void
}

const DemoContext = createContext<DemoStore | null>(null)

export function DemoProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<ServerSettings>(INITIAL_SETTINGS)
  const [models, setModels] = useState<AiModel[]>(() =>
    INITIAL_MODELS.map((model) => ({ ...model, config: { ...model.config } })),
  )
  const [languages, setLanguages] = useState<LanguageEntry[]>(() =>
    INITIAL_LANGUAGES.map((language) => ({ ...language })),
  )
  const [jobs, setJobs] = useState<QueueJob[]>(() => INITIAL_JOBS.map((job) => ({ ...job })))
  const [apiKey, setApiKey] = useState(INITIAL_API_KEY)
  const [apiLimits, setApiLimits] = useState<ApiLimits>(INITIAL_API_LIMITS)

  const defaultModel = models.find((model) => model.isDefault) ?? models[0]

  const value: DemoStore = {
    settings,
    models,
    languages,
    jobs,
    apiKey,
    apiLimits,
    defaultModel,
    patchSettings(partial) {
      setSettings((current) => ({ ...current, ...partial }))
    },
    commitSettings(next) {
      setSettings(next)
      setModels((current) =>
        current.map((model) => ({ ...model, isDefault: model.id === next.defaultModelId })),
      )
    },
    setDefaultModel(id) {
      const model = models.find((item) => item.id === id)
      if (!model) return 'missing'
      if (!model.enabled) return 'disabled'
      setModels((current) => current.map((item) => ({ ...item, isDefault: item.id === id })))
      setSettings((current) => ({ ...current, defaultModelId: id }))
      return 'ok'
    },
    toggleModel(id, enabled) {
      const model = models.find((item) => item.id === id)
      if (!model) return 'missing'
      if (!enabled && model.isDefault) return 'default'
      setModels((current) =>
        current.map((item) => (item.id === id ? { ...item, enabled } : item)),
      )
      return 'ok'
    },
    updateModelConfig(id, config) {
      setModels((current) =>
        current.map((item) => (item.id === id ? { ...item, config: { ...config } } : item)),
      )
    },
    addModel(input) {
      const slug = input.version
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
      const model: AiModel = {
        id: `custom-${slug || 'model'}-${Math.floor(Math.random() * 900 + 100)}`,
        name: input.name.trim(),
        version: input.version.trim(),
        size: input.size.trim() || 'Unspecified',
        languages: 'Not verified',
        gpu: input.gpu.trim() || 'Unverified',
        vram: 'Unknown',
        status: 'Staged',
        enabled: false,
        isDefault: false,
        accuracy: 'Unrated',
        speed: 'Unrated',
        config: {
          computeType: 'int8',
          beamSize: '5',
          vad: true,
          conditionOnPrevious: true,
        },
      }
      setModels((current) => [...current, model])
    },
    toggleLanguage(code, enabled) {
      setLanguages((current) =>
        current.map((language) => (language.code === code ? { ...language, enabled } : language)),
      )
    },
    retryJob(id) {
      const job = jobs.find((item) => item.id === id)
      if (!job) return 'missing'
      if (job.status !== 'Failed') return 'not-failed'
      setJobs((current) =>
        current.map((item) =>
          item.id === id
            ? {
                ...item,
                status: 'Waiting',
                duration: '—',
                note: 'Requeued in the UI demo. No audio was submitted.',
              }
            : item,
        ),
      )
      return 'ok'
    },
    cancelJob(id) {
      const job = jobs.find((item) => item.id === id)
      if (!job) return 'missing'
      if (job.status !== 'Waiting' && job.status !== 'Processing') return 'not-active'
      setJobs((current) =>
        current.map((item) =>
          item.id === id
            ? {
                ...item,
                status: 'Failed',
                duration: '—',
                note: 'Cancelled in the UI demo. No audio was stored.',
              }
            : item,
        ),
      )
      return 'ok'
    },
    regenerateApiKey() {
      const hex = Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
        byte.toString(16).padStart(2, '0'),
      ).join('')
      const next = `cts_demo_${hex}`
      setApiKey(next)
      return next
    },
    updateApiLimits(next) {
      setApiLimits(next)
    },
  }

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>
}

export function useDemo() {
  const store = useContext(DemoContext)
  if (!store) throw new Error('useDemo must be used within DemoProvider')
  return store
}
