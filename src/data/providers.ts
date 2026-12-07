import { PASSAGES, PRIVACY_STATEMENT } from './sampleData.ts'

export type ConcreteProviderId = 'whisper_local' | 'elevenlabs' | 'private_api'

export type ProviderChoice = 'automatic' | ConcreteProviderId | 'offline_sample'

export type ProviderConnection = 'Connected' | 'Not connected' | 'Unavailable'

export type TranslationRequestStatus = 'Pending' | 'Processing' | 'Completed' | 'Failed'

export type ProviderProfile = {
  id: ConcreteProviderId
  name: string
  available: boolean
  connection: ProviderConnection
  serviceInfo: string
  lastCheck: string
  external: boolean
  summary: string
}

export type TranslationRequest = {
  id: string
  audioName: string
  selectedProvider: ProviderChoice
  actualProvider: ConcreteProviderId | null
  sourceLanguage: string
  targetLanguage: string
  sourceCode: string
  targetCode: string
  status: TranslationRequestStatus
  processingTime: string
  requestedAt: string
  transcript: string | null
  translation: string | null
  error: string | null
}

export const PRIVACY_HISTORY_NOTE =
  'This history is temporary and session-only. Rows and sample text expire when you leave this browser session. Audio is not saved, and these passages are not stored transcripts.'

export { PRIVACY_STATEMENT }

export const PROVIDERS: ProviderProfile[] = [
  {
    id: 'whisper_local',
    name: 'Whisper Local',
    available: true,
    connection: 'Connected',
    serviceInfo: 'Faster-Whisper on this server',
    lastCheck: '7 Dec 2026, 07:40',
    external: false,
    summary: 'Processing stays on our own server. This is the locally hosted Faster-Whisper model.',
  },
  {
    id: 'elevenlabs',
    name: 'ElevenLabs',
    available: true,
    connection: 'Connected',
    serviceInfo: 'Scribe v1 · sample configuration',
    lastCheck: '7 Dec 2026, 07:38',
    external: true,
    summary: 'Processing would go through the ElevenLabs API. No API key is shown.',
  },
  {
    id: 'private_api',
    name: 'Private API',
    available: true,
    connection: 'Connected',
    serviceInfo: 'Endpoint canberra-private-transcribe',
    lastCheck: '7 Dec 2026, 07:36',
    external: true,
    summary: 'A custom private transcription API. Authenticated requests are supported. Credentials are not shown.',
  },
]

export const OFFLINE_PROVIDER = {
  id: 'offline_sample' as const,
  name: 'Offline sample',
  parameter: 'offline_sample',
  available: false,
  connection: 'Unavailable' as const,
  summary:
    'A sample provider that is deliberately offline. Choosing it must not fall back to another provider.',
}

export const INITIAL_DEFAULT_PROVIDER: ConcreteProviderId = 'whisper_local'

export function providerById(id: ConcreteProviderId) {
  const found = PROVIDERS.find((provider) => provider.id === id)
  if (!found) throw new Error(`Unknown provider ${id}`)
  return found
}

export function choiceLabel(choice: ProviderChoice) {
  if (choice === 'automatic') return 'Automatic'
  if (choice === 'offline_sample') return OFFLINE_PROVIDER.name
  return providerById(choice).name
}

export function choiceParameter(choice: ProviderChoice) {
  if (choice === 'automatic') return null
  if (choice === 'offline_sample') return 'offline_sample'
  return choice
}

export function resolveProvider(choice: ProviderChoice, defaultProviderId: ConcreteProviderId) {
  if (choice === 'automatic') {
    const configured = providerById(defaultProviderId)
    if (!configured.available) {
      return {
        actual: null,
        error: `No provider was set on the request, and the configured default (${configured.name}) is unavailable. Another provider was not substituted.`,
      }
    }
    return { actual: defaultProviderId, error: null }
  }

  if (choice === 'offline_sample') {
    return {
      actual: null,
      error: `The requested provider “${OFFLINE_PROVIDER.name}” (provider=${OFFLINE_PROVIDER.parameter}) is unavailable. It was not replaced with Whisper Local, ElevenLabs, or the Private API.`,
    }
  }

  const requested = providerById(choice)
  if (!requested.available) {
    return {
      actual: null,
      error: `The requested provider “${requested.name}” (provider=${choice}) is unavailable. It was not replaced with another provider.`,
    }
  }
  return { actual: choice, error: null }
}

function sampleText(code: string) {
  return PASSAGES[code] ?? PASSAGES.en
}

export const INITIAL_TRANSLATION_REQUESTS: TranslationRequest[] = [
  {
    id: 'CTS-19041',
    audioName: 'southeast-relay-1422.wav',
    selectedProvider: 'automatic',
    actualProvider: 'whisper_local',
    sourceLanguage: 'English',
    targetLanguage: 'Hindi',
    sourceCode: 'en',
    targetCode: 'hi',
    status: 'Completed',
    processingTime: '4.8 s',
    requestedAt: '7 Dec 2026, 07:21',
    transcript: sampleText('en'),
    translation: sampleText('hi'),
    error: null,
  },
  {
    id: 'CTS-19038',
    audioName: 'desk-brief-hindi.m4a',
    selectedProvider: 'elevenlabs',
    actualProvider: 'elevenlabs',
    sourceLanguage: 'Hindi',
    targetLanguage: 'English',
    sourceCode: 'hi',
    targetCode: 'en',
    status: 'Completed',
    processingTime: '3.1 s',
    requestedAt: '7 Dec 2026, 07:14',
    transcript: sampleText('hi'),
    translation: sampleText('en'),
    error: null,
  },
  {
    id: 'CTS-19033',
    audioName: 'gujarati-field-note.wav',
    selectedProvider: 'whisper_local',
    actualProvider: 'whisper_local',
    sourceLanguage: 'Gujarati',
    targetLanguage: 'English',
    sourceCode: 'gu',
    targetCode: 'en',
    status: 'Processing',
    processingTime: '—',
    requestedAt: '7 Dec 2026, 07:11',
    transcript: null,
    translation: null,
    error: null,
  },
  {
    id: 'CTS-19029',
    audioName: 'arabic-bridge.m4a',
    selectedProvider: 'private_api',
    actualProvider: 'private_api',
    sourceLanguage: 'Arabic',
    targetLanguage: 'English',
    sourceCode: 'ar',
    targetCode: 'en',
    status: 'Pending',
    processingTime: '—',
    requestedAt: '7 Dec 2026, 07:08',
    transcript: null,
    translation: null,
    error: null,
  },
  {
    id: 'CTS-19022',
    audioName: 'legacy-feed.wav',
    selectedProvider: 'offline_sample',
    actualProvider: null,
    sourceLanguage: 'English',
    targetLanguage: 'Hindi',
    sourceCode: 'en',
    targetCode: 'hi',
    status: 'Failed',
    processingTime: '0.2 s',
    requestedAt: '7 Dec 2026, 06:58',
    transcript: null,
    translation: null,
    error:
      'The requested provider “Offline sample” (provider=offline_sample) is unavailable. It was not replaced with Whisper Local, ElevenLabs, or the Private API.',
  },
]
