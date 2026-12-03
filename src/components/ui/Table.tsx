import type { ReactNode } from 'react'
import { cn } from '../../lib/cn.ts'

export function TableWrap({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] border-collapse text-left text-sm">{children}</table>
    </div>
  )
}

export function THead({ children }: { children: ReactNode }) {
  return <thead className="bg-slate-50 text-[11px] font-semibold tracking-[0.12em] text-muted uppercase">{children}</thead>
}

export function Th({ children, className }: { children: ReactNode; className?: string }) {
  return <th className={cn('px-4 py-3 font-semibold', className)}>{children}</th>
}

export function Tr({ children }: { children: ReactNode }) {
  return <tr className="border-t border-line transition-colors hover:bg-slate-50/80">{children}</tr>
}

export function Td({ children, className }: { children: ReactNode; className?: string }) {
  return <td className={cn('px-4 py-3 align-middle text-ink', className)}>{children}</td>
}
