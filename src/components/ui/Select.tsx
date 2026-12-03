import { useEffect, useId, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { cn } from '../../lib/cn.ts'

export type SelectOption = {
  value: string
  label: string
}

type SelectProps = {
  label?: string
  value: string
  onChange: (value: string) => void
  options: SelectOption[]
  disabled?: boolean
  hint?: string
  id?: string
}

export function Select({ label, value, onChange, options, disabled, hint, id }: SelectProps) {
  const generatedId = useId()
  const selectId = id ?? generatedId
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const selected = options.find((option) => option.value === value)

  useEffect(() => {
    if (!open) return
    const onPointer = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="block" ref={ref}>
      {label && (
        <label htmlFor={selectId} className="mb-1.5 block text-sm font-medium text-ink">
          {label}
        </label>
      )}
      <div className="relative">
        <button
          id={selectId}
          type="button"
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => setOpen((current) => !current)}
          className={cn(
            'flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-line bg-white px-3 text-left text-sm text-ink shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-muted',
            open && 'border-brand ring-2 ring-brand/20',
          )}
        >
          <span className="truncate">{selected?.label ?? 'Select'}</span>
          <ChevronDown className={cn('size-4 shrink-0 text-muted transition', open && 'rotate-180')} />
        </button>
        {open && (
          <ul
            role="listbox"
            aria-labelledby={selectId}
            className="absolute z-30 mt-1 max-h-64 w-full overflow-auto rounded-xl border border-line bg-white p-1 shadow-lg"
          >
            {options.map((option) => {
              const active = option.value === value
              return (
                <li key={option.value} role="option" aria-selected={active}>
                  <button
                    type="button"
                    className={cn(
                      'flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-brand-50 focus-visible:outline-none focus-visible:bg-brand-50',
                      active ? 'font-medium text-brand' : 'text-ink',
                    )}
                    onClick={() => {
                      onChange(option.value)
                      setOpen(false)
                    }}
                  >
                    <span className="truncate">{option.label}</span>
                    {active && <Check className="size-4 shrink-0" />}
                  </button>
                </li>
              )
            })}
            {options.length === 0 && (
              <li className="px-3 py-2 text-sm text-muted">Nothing to choose</li>
            )}
          </ul>
        )}
      </div>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  )
}
