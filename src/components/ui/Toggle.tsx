import { cn } from '../../lib/cn.ts'

type ToggleProps = {
  checked: boolean
  onChange: (next: boolean) => void
  label?: string
  description?: string
  disabled?: boolean
  id?: string
  ariaLabel?: string
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
  disabled,
  id,
  ariaLabel,
}: ToggleProps) {
  const labelId = id && label ? `${id}-label` : undefined
  return (
    <div className={cn('flex gap-4', label || description ? 'items-start justify-between' : '')}>
      {(label || description) && (
        <div className="min-w-0">
          {label && (
            <div id={labelId} className="text-sm font-medium text-ink">
              {label}
            </div>
          )}
          {description && <p className="mt-0.5 text-xs leading-5 text-muted">{description}</p>}
        </div>
      )}
      <button
        type="button"
        role="switch"
        id={id}
        aria-checked={checked}
        aria-label={ariaLabel}
        aria-labelledby={labelId}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative mt-0.5 h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
          checked ? 'bg-brand' : 'bg-slate-300',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform',
            checked && 'translate-x-5',
          )}
        />
      </button>
    </div>
  )
}
