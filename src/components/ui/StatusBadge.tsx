import { cn } from '../../lib/cn.ts'

const tones: Record<string, string> = {
  Completed: 'bg-emerald-50 text-emerald-800 ring-emerald-600/15',
  Processing: 'bg-blue-50 text-blue-800 ring-blue-600/15',
  Waiting: 'bg-amber-50 text-amber-800 ring-amber-600/20',
  Pending: 'bg-amber-50 text-amber-800 ring-amber-600/20',
  Failed: 'bg-rose-50 text-rose-800 ring-rose-600/15',
  Connected: 'bg-emerald-50 text-emerald-800 ring-emerald-600/15',
  Unavailable: 'bg-slate-100 text-slate-600 ring-slate-500/15',
  Online: 'bg-emerald-50 text-emerald-800 ring-emerald-600/15',
  Ready: 'bg-emerald-50 text-emerald-800 ring-emerald-600/15',
  Standby: 'bg-slate-100 text-slate-700 ring-slate-500/15',
  Staged: 'bg-violet-50 text-violet-800 ring-violet-600/15',
  Available: 'bg-emerald-50 text-emerald-800 ring-emerald-600/15',
  Limited: 'bg-amber-50 text-amber-800 ring-amber-600/20',
  Enabled: 'bg-blue-50 text-blue-800 ring-blue-600/15',
  Disabled: 'bg-slate-100 text-slate-600 ring-slate-500/15',
  Nominal: 'bg-emerald-50 text-emerald-800 ring-emerald-600/15',
  Off: 'bg-slate-100 text-slate-700 ring-slate-500/15',
  'Not connected': 'bg-slate-100 text-slate-700 ring-slate-500/15',
  'Sample ready': 'bg-brand-50 text-brand-700 ring-brand/20',
  Demo: 'bg-brand-50 text-brand-700 ring-brand/20',
}

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset',
        tones[status] ?? 'bg-slate-100 text-slate-700 ring-slate-500/10',
      )}
    >
      <span className="size-1.5 rounded-full bg-current opacity-80" />
      {status}
    </span>
  )
}
