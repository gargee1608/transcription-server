import { cn } from '../../lib/cn.ts'

type Tab = {
  id: string
  label: string
  count?: number
}

type TabsProps = {
  tabs: Tab[]
  value: string
  onChange: (id: string) => void
  label: string
}

export function Tabs({ tabs, value, onChange, label }: TabsProps) {
  return (
    <div role="tablist" aria-label={label} className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1">
      {tabs.map((tab) => {
        const selected = value === tab.id
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(tab.id)}
            className={cn(
              'cursor-pointer rounded-lg px-3 py-1.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40',
              selected ? 'bg-white text-ink shadow-sm' : 'text-muted hover:text-ink',
            )}
          >
            {tab.label}
            {tab.count != null && (
              <span className={cn('ml-1.5 text-xs tabular-nums', selected ? 'text-muted' : 'text-slate-400')}>
                {tab.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
