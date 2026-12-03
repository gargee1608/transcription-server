import type { ReactNode } from 'react'
import { cn, panel } from '../../lib/cn.ts'

const tones = {
  blue: 'bg-brand-50 text-brand',
  green: 'bg-emerald-50 text-emerald-700',
  sky: 'bg-sky-50 text-sky-700',
  rose: 'bg-rose-50 text-rose-700',
  indigo: 'bg-indigo-50 text-indigo-700',
  violet: 'bg-violet-50 text-violet-700',
}

type StatCardProps = {
  label: string
  value: string
  hint: string
  icon: ReactNode
  tone?: keyof typeof tones
}

export function StatCard({ label, value, hint, icon, tone = 'blue' }: StatCardProps) {
  return (
    <article className={cn(panel, 'p-4')}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-semibold tracking-[0.14em] text-muted uppercase">{label}</p>
        <span className={cn('flex size-9 items-center justify-center rounded-xl', tones[tone])}>{icon}</span>
      </div>
      <p className="mt-3 text-[1.7rem] leading-none font-semibold tracking-tight text-ink tabular-nums">
        {value}
      </p>
      <p className="mt-2 text-xs text-muted">{hint}</p>
    </article>
  )
}
