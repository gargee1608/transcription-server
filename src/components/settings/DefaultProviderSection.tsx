import { useState } from 'react'
import { PROVIDERS, providerById } from '../../data/providers.ts'
import type { ConcreteProviderId } from '../../data/providers.ts'
import { cn } from '../../lib/cn.ts'
import { useDemo } from '../../state/DemoStore.tsx'
import { useToast } from '../ui/Toast.tsx'
import { Button } from '../ui/Button.tsx'
import { SectionCard } from '../ui/SectionCard.tsx'
import { StatusBadge } from '../ui/StatusBadge.tsx'

export function DefaultProviderSection() {
  const { defaultProviderId, defaultModel, saveDefaultProvider } = useDemo()
  const toast = useToast()
  const [draft, setDraft] = useState<ConcreteProviderId>(defaultProviderId)
  const current = providerById(defaultProviderId)

  function save() {
    if (draft === defaultProviderId) {
      toast.info('Already the default', `${current.name} is already the configured default.`)
      return
    }
    const result = saveDefaultProvider(draft)
    if (result === 'unavailable') {
      toast.error('Provider unavailable', 'The default was not changed, and no other provider was substituted.')
      return
    }
    toast.success('Default provider saved', 'Automatic requests in this session now use this provider. Nothing was contacted.')
  }

  return (
    <SectionCard
      title="Default provider configuration"
      description="Automatic mode uses this provider when a request does not name one."
    >
      <div id="default-provider" className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 rounded-xl bg-canvas px-3 py-3">
          <p className="text-sm text-ink">
            Current default: <span className="font-semibold">{current.name}</span>
          </p>
          <StatusBadge status={current.connection} />
          <span className="text-xs text-muted">{current.available ? 'Available' : 'Unavailable'}</span>
        </div>
        <div className="grid gap-3 lg:grid-cols-3" role="radiogroup" aria-label="Default provider">
          {PROVIDERS.map((provider) => {
            const selected = draft === provider.id
            const service =
              provider.id === 'whisper_local'
                ? `Model ${defaultModel?.name ?? 'Faster-Whisper large-v3'}`
                : provider.serviceInfo
            return (
              <button
                key={provider.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setDraft(provider.id)}
                className={cn(
                  'cursor-pointer rounded-2xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40',
                  provider.available ? 'bg-white' : 'bg-slate-50',
                  selected ? 'border-brand ring-2 ring-brand/20' : 'border-line hover:border-slate-300',
                )}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-ink">{provider.name}</span>
                  <StatusBadge status={provider.connection} />
                </span>
                <span className="mt-2 block text-xs leading-5 text-muted">{service}</span>
                <span className="mt-2 block text-xs text-muted">Last connection check: {provider.lastCheck}</span>
                <span className="mt-2 block text-xs leading-5 text-ink">
                  {provider.available ? 'Available for new automatic requests.' : 'Unavailable. It cannot be saved as the default.'}
                </span>
                {provider.external && (
                  <span className="mt-2 block text-xs leading-5 text-slate-600">
                    May process data outside this server. Credentials are not shown.
                  </span>
                )}
              </button>
            )
          })}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={save}>Save default provider</Button>
          <p className="text-xs text-muted">Saved for this browser session only.</p>
        </div>
      </div>
    </SectionCard>
  )
}
