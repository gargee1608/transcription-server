import { PASSAGES, PREFERENCE_LABELS } from '../data/sampleData.ts'
import { cn } from '../lib/cn.ts'
import { useDemo } from '../state/DemoStore.tsx'
import { PageHeader } from '../components/ui/PageHeader.tsx'
import { SectionCard } from '../components/ui/SectionCard.tsx'
import { Select } from '../components/ui/Select.tsx'
import { Toggle } from '../components/ui/Toggle.tsx'

export function TranslationPage() {
  const { settings, languages, patchSettings } = useDemo()
  const options = languages.map((language) => ({
    value: language.code,
    label: language.enabled ? language.name : `${language.name} (disabled)`,
  }))
  const sourceName = languages.find((language) => language.code === settings.defaultSourceLanguage)?.name ?? 'Source'
  const targetName = languages.find((language) => language.code === settings.defaultTargetLanguage)?.name ?? 'Target'
  const original = PASSAGES[settings.defaultSourceLanguage] ?? PASSAGES.en
  const translated = PASSAGES[settings.defaultTargetLanguage] ?? PASSAGES.en
  const same = settings.defaultSourceLanguage === settings.defaultTargetLanguage
  const showOriginal = settings.showOriginal
  const showTranslation = settings.translationEnabled
  const sideBySide = settings.sideBySide && showOriginal && showTranslation

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Configuration"
        title="Translation settings"
        description="Defaults for the next preview. The passage below is the same static sample in the languages you pick. Nothing is translated by a model."
      />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
        <SectionCard title="Defaults" description="Applied when the transcription screen opens.">
          <div className="space-y-5">
            <Select
              label="Default source language"
              value={settings.defaultSourceLanguage}
              onChange={(defaultSourceLanguage) => patchSettings({ defaultSourceLanguage })}
              options={options}
            />
            <Select
              label="Default target language"
              value={settings.defaultTargetLanguage}
              onChange={(defaultTargetLanguage) => patchSettings({ defaultTargetLanguage })}
              options={options}
            />
            <Toggle
              checked={settings.autoDetect}
              onChange={(autoDetect) => patchSettings({ autoDetect })}
              label="Automatic language detection"
              description="The preview still uses the selected source, because no audio is attached."
            />
            <Toggle
              checked={settings.translationEnabled}
              onChange={(translationEnabled) => patchSettings({ translationEnabled })}
              label="Translation enabled"
              description="Turns the translated pane on or off in the preview."
            />
            <Toggle
              checked={settings.showOriginal}
              onChange={(showOriginal) => patchSettings({ showOriginal })}
              label="Original text display"
              description="Hides the source passage when off."
            />
            <Toggle
              checked={settings.sideBySide}
              onChange={(sideBySide) => patchSettings({ sideBySide })}
              label="Side-by-side translation display"
              description="Off stacks the passages. On places them in two columns."
            />
            <p className="text-xs text-muted">Processing preference in this session: {PREFERENCE_LABELS[settings.processingPreference]}.</p>
          </div>
        </SectionCard>

        <SectionCard title="Sample translation preview" description="Static copy. Changing a language swaps the sample sentence, it does not translate audio.">
          {settings.autoDetect && (
            <p className="mb-4 rounded-xl bg-brand-50 px-3 py-2 text-xs leading-5 text-brand-800">
              Automatic detection is on. This preview still uses the selected defaults because no audio is attached.
            </p>
          )}
          {!showOriginal && !showTranslation && (
            <p className="rounded-xl bg-canvas px-4 py-8 text-center text-sm text-muted">
              Both panes are hidden by the display settings.
            </p>
          )}
          {!showTranslation && showOriginal && (
            <p className="mb-4 text-sm text-muted">Translation is off. Only the original sample is shown.</p>
          )}
          <div className={cn('grid gap-4', sideBySide && 'md:grid-cols-2')}>
            {showOriginal && (
              <Passage label={`Original · ${sourceName}`} text={original} code={settings.defaultSourceLanguage} />
            )}
            {showTranslation && (
              <Passage
                label={`Translated · ${targetName}`}
                text={
                  same
                    ? 'Source and target match, so this preview has no separate translation.'
                    : translated
                }
                code={same ? 'en' : settings.defaultTargetLanguage}
                muted={same}
              />
            )}
          </div>
        </SectionCard>
      </div>
    </div>
  )
}

function Passage({
  label,
  text,
  code,
  muted,
}: {
  label: string
  text: string
  code: string
  muted?: boolean
}) {
  return (
    <div className="rounded-2xl border border-line bg-canvas p-4">
      <h3 className="text-[11px] font-semibold tracking-wide text-muted uppercase">{label}</h3>
      <p
        lang={code === 'zh' ? 'zh-Hans' : code}
        dir={code === 'ar' ? 'rtl' : 'ltr'}
        className={cn('mt-2 text-[15px] leading-7', muted ? 'text-muted' : 'text-ink')}
      >
        {text}
      </p>
    </div>
  )
}
