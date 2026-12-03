import { PASSAGES, PREFERENCE_LABELS, languageByCode } from '../data/sampleData.ts'
import type { ProcessingPreference } from '../data/sampleData.ts'

/**
 * Phase 2 swap point.
 * The Transcription page calls only this function. Replace the body with a
 * client that posts audio to the Faster-Whisper service and returns the same
 * TranscriptionResult shape. Do not add a transcript history store.
 */

export type TranscriptionInput = {
  fileName: string
  fileBytes: number | null
  autoDetect: boolean
  sourceLanguage: string
  targetLanguage: string
  translate: boolean
  modelName: string
  modelVersion: string
  processingPreference: ProcessingPreference
  preferGpu: boolean
}

export type TranscriptionResult = {
  requestId: string
  fileName: string
  fileBytes: number | null
  detectedLanguageCode: string
  detectedLanguageName: string
  detectionMode: 'Sample detection' | 'Specified'
  targetLanguageCode: string
  targetLanguageName: string
  modelName: string
  modelVersion: string
  status: 'Sample ready'
  durationLabel: string
  original: string
  translation: string | null
  translationNote: string | null
  preferenceLabel: string
  deviceLabel: string
  disclaimer: string
}

const DURATION: Record<string, string> = {
  tiny: '1.6 s',
  base: '2.4 s',
  small: '3.5 s',
  medium: '5.2 s',
  'large-v3': '4.8 s',
}

export const DEMO_DISCLAIMER =
  'UI demonstration. This text is a static sample. No audio was transcribed and no model was loaded.'

export function formatTranscriptDocument(result: TranscriptionResult) {
  const lines = [
    'Canberra Transcription Server',
    'UI demo sample — not a transcription',
    '',
    result.disclaimer,
    '',
    `Request: ${result.requestId}`,
    `File: ${result.fileName}`,
    `Detected language: ${result.detectedLanguageName} (${result.detectedLanguageCode}) · ${result.detectionMode}`,
    `Selected model: ${result.modelName}`,
    `Status: ${result.status}`,
    `Sample duration: ${result.durationLabel}`,
    '',
    'Original',
    result.original,
  ]
  if (result.translation) {
    lines.push('', `Translation (${result.targetLanguageName})`, result.translation)
  } else if (result.translationNote) {
    lines.push('', result.translationNote)
  }
  return lines.join('\n')
}

export function runDemoTranscription(input: TranscriptionInput): Promise<TranscriptionResult> {
  const detectedCode = input.autoDetect ? 'en' : input.sourceLanguage
  const detected = languageByCode(detectedCode)
  const target = languageByCode(input.targetLanguage)
  const sameLanguage = input.targetLanguage === detectedCode
  const translation =
    input.translate && !sameLanguage ? (PASSAGES[input.targetLanguage] ?? null) : null

  const result: TranscriptionResult = {
    requestId: `CTS-${19000 + Math.floor(Math.random() * 700)}`,
    fileName: input.fileName,
    fileBytes: input.fileBytes,
    detectedLanguageCode: detectedCode,
    detectedLanguageName: detected?.name ?? detectedCode,
    detectionMode: input.autoDetect ? 'Sample detection' : 'Specified',
    targetLanguageCode: input.targetLanguage,
    targetLanguageName: target?.name ?? input.targetLanguage,
    modelName: input.modelName,
    modelVersion: input.modelVersion,
    status: 'Sample ready',
    durationLabel: DURATION[input.modelVersion] ?? '4.8 s',
    original: PASSAGES[detectedCode] ?? PASSAGES.en,
    translation,
    translationNote: !input.translate
      ? 'Translation is turned off for this preview.'
      : sameLanguage
        ? 'Source and target match, so the sample has no separate translation.'
        : null,
    preferenceLabel: PREFERENCE_LABELS[input.processingPreference],
    deviceLabel: input.preferGpu ? 'GPU preferred (sample)' : 'CPU only (sample)',
    disclaimer: DEMO_DISCLAIMER,
  }

  return new Promise((resolve) => {
    window.setTimeout(() => resolve(result), 1700)
  })
}
