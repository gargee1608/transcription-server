import { useState } from 'react'
import { Plus } from 'lucide-react'
import type { AiModel, ComputeType, ModelConfig } from '../data/sampleData.ts'
import { cn, panel } from '../lib/cn.ts'
import { useDemo } from '../state/DemoStore.tsx'
import { useToast } from '../components/ui/Toast.tsx'
import { Button } from '../components/ui/Button.tsx'
import { Modal } from '../components/ui/Modal.tsx'
import { PageHeader } from '../components/ui/PageHeader.tsx'
import { Select } from '../components/ui/Select.tsx'
import { StatusBadge } from '../components/ui/StatusBadge.tsx'
import { TextField } from '../components/ui/TextField.tsx'
import { Toggle } from '../components/ui/Toggle.tsx'

const COMPUTE_OPTIONS: { value: ComputeType; label: string }[] = [
  { value: 'int8', label: 'int8' },
  { value: 'int8_float16', label: 'int8_float16' },
  { value: 'float16', label: 'float16' },
  { value: 'float32', label: 'float32' },
]

const EMPTY_DRAFT = { name: '', version: '', size: '', gpu: '' }

export function ModelsPage() {
  const { models, setDefaultModel, toggleModel, updateModelConfig, addModel } = useDemo()
  const toast = useToast()
  const [configId, setConfigId] = useState<string | null>(null)
  const [configDraft, setConfigDraft] = useState<ModelConfig | null>(null)
  const [addOpen, setAddOpen] = useState(false)
  const [draft, setDraft] = useState(EMPTY_DRAFT)
  const [addError, setAddError] = useState<string | null>(null)

  const configuring = models.find((model) => model.id === configId) ?? null

  function openConfig(model: AiModel) {
    setConfigId(model.id)
    setConfigDraft({ ...model.config })
  }

  function closeConfig() {
    setConfigId(null)
    setConfigDraft(null)
  }

  function saveConfig() {
    if (!configuring || !configDraft) return
    const beam = Number(configDraft.beamSize)
    if (!Number.isInteger(beam) || beam < 1 || beam > 10) {
      toast.error('Beam size', 'Enter a whole number from 1 to 10. This stays in the browser.')
      return
    }
    updateModelConfig(configuring.id, configDraft)
    toast.success('Configuration saved', 'Stored for this session only. No weights were changed.')
    closeConfig()
  }

  function onDefault(model: AiModel) {
    const result = setDefaultModel(model.id)
    if (result === 'disabled') {
      toast.error('Model is disabled', 'Enable it before making it the default.')
      return
    }
    toast.success('Default model updated', `${model.version} will be used for the next preview.`)
  }

  function onToggle(model: AiModel, enabled: boolean) {
    const result = toggleModel(model.id, enabled)
    if (result === 'default') {
      toast.error('Default model stays enabled', 'Choose another default before turning this one off.')
      return
    }
    toast.info(enabled ? 'Model enabled' : 'Model disabled', 'This only changes the sample catalogue.')
  }

  function submitNew() {
    if (!draft.name.trim() || !draft.version.trim()) {
      setAddError('Name and version are required.')
      return
    }
    addModel(draft)
    toast.success('Model card added', 'Staged in this session. Nothing was downloaded.')
    setDraft(EMPTY_DRAFT)
    setAddError(null)
    setAddOpen(false)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Configuration"
        title="AI Models"
        description="Faster-Whisper builds for the interface catalogue. Weights are not downloaded, and nothing is loaded on a GPU."
        actions={
          <Button icon={<Plus className="size-4" />} onClick={() => setAddOpen(true)}>
            Add new model
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        {models.map((model) => (
          <article key={model.id} className={cn(panel, 'flex flex-col', model.isDefault && 'ring-2 ring-brand')}>
            <div className="flex items-start justify-between gap-3 p-5 pb-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-semibold text-ink">{model.name}</h2>
                  {model.isDefault && (
                    <span className="rounded-full bg-brand px-2 py-0.5 text-[11px] font-medium text-white">Default</span>
                  )}
                </div>
                <p className="mt-1 text-xs text-muted">Catalogue card · weights are not installed</p>
              </div>
              <StatusBadge status={model.status} />
            </div>
            <dl className="grid flex-1 grid-cols-2 gap-x-4 gap-y-3 px-5 pb-5">
              <Fact label="Model version" value={model.version} mono />
              <Fact label="Model size" value={model.size} />
              <Fact label="Supported languages" value={model.languages} />
              <Fact label="GPU compatibility" value={model.gpu} />
              <Fact label="VRAM guide" value={model.vram} />
              <Fact label="Accuracy" value={`${model.accuracy} · ${model.speed}`} />
            </dl>
            <footer className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3">
              <Toggle
                checked={model.enabled}
                onChange={(enabled) => onToggle(model, enabled)}
                ariaLabel={`${model.enabled ? 'Disable' : 'Enable'} ${model.name}`}
              />
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" onClick={() => openConfig(model)}>
                  Configure
                </Button>
                <Button size="sm" variant={model.isDefault ? 'secondary' : 'primary'} disabled={model.isDefault} onClick={() => onDefault(model)}>
                  {model.isDefault ? 'Default model' : 'Set as default'}
                </Button>
              </div>
            </footer>
          </article>
        ))}
      </div>

      <Modal
        open={configuring != null && configDraft != null}
        title={configuring ? `Configure ${configuring.version}` : 'Configure model'}
        description="These values are stored in the browser session. They are not sent to an engine."
        onClose={closeConfig}
        footer={
          <>
            <Button variant="secondary" onClick={closeConfig}>
              Cancel
            </Button>
            <Button onClick={saveConfig}>Save configuration</Button>
          </>
        }
      >
        {configDraft && (
          <div className="space-y-4">
            <Select
              label="Compute type"
              value={configDraft.computeType}
              onChange={(value) => setConfigDraft({ ...configDraft, computeType: value as ComputeType })}
              options={COMPUTE_OPTIONS}
            />
            <TextField
              label="Beam size"
              name="beamSize"
              inputMode="numeric"
              value={configDraft.beamSize}
              onChange={(event) => setConfigDraft({ ...configDraft, beamSize: event.target.value })}
              hint="Whole number from 1 to 10."
            />
            <Toggle
              checked={configDraft.vad}
              onChange={(vad) => setConfigDraft({ ...configDraft, vad })}
              label="Voice activity filter"
              description="Preview switch. No audio is analysed."
            />
            <Toggle
              checked={configDraft.conditionOnPrevious}
              onChange={(conditionOnPrevious) => setConfigDraft({ ...configDraft, conditionOnPrevious })}
              label="Condition on previous text"
              description="Preview switch for the configuration layout."
            />
          </div>
        )}
      </Modal>

      <Modal
        open={addOpen}
        title="Add new model"
        description="Adds a staged card to this session. No weights are downloaded."
        onClose={() => setAddOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button onClick={submitNew}>Add model</Button>
          </>
        }
      >
        <div className="space-y-4">
          <TextField label="Display name" name="modelName" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
          <TextField label="Version" name="modelVersion" value={draft.version} onChange={(event) => setDraft({ ...draft, version: event.target.value })} hint="Shown on the card, for example large-v3." />
          <TextField label="Size on disk" name="modelSize" value={draft.size} onChange={(event) => setDraft({ ...draft, size: event.target.value })} placeholder="1.2 GB" />
          <TextField label="GPU compatibility" name="modelGpu" value={draft.gpu} onChange={(event) => setDraft({ ...draft, gpu: event.target.value })} placeholder="CUDA 12 · 8 GB" />
          {addError && <p className="text-xs text-rose-600">{addError}</p>}
        </div>
      </Modal>
    </div>
  )
}

function Fact({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] font-semibold tracking-wide text-muted uppercase">{label}</dt>
      <dd className={cn('mt-1 text-sm text-ink', mono && 'font-mono')}>{value}</dd>
    </div>
  )
}
