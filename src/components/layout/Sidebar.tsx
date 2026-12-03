import { NavLink } from 'react-router-dom'
import { X } from 'lucide-react'
import { NAV } from '../../lib/nav.ts'
import { cn } from '../../lib/cn.ts'

type SidebarProps = {
  open: boolean
  onClose: () => void
}

function Mark() {
  return (
    <svg viewBox="0 0 32 32" className="size-9 shrink-0" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#1563e8" />
      <path
        d="M5 16h4l2.2-5.5L14 22l2.4-8 2 4H27"
        fill="none"
        stroke="#fff"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const sections = [...new Set(NAV.map((item) => item.section))]

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-40 cursor-pointer bg-navy-950/50 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-[268px] flex-col bg-navy-950 text-white transition-transform duration-200 lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex items-center gap-3 px-4 py-5">
          <Mark />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold tracking-tight">Canberra</p>
            <p className="truncate text-[11px] text-slate-400">Transcription Server</p>
          </div>
          <button
            type="button"
            aria-label="Close menu"
            onClick={onClose}
            className="ml-auto cursor-pointer rounded-lg p-1 text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="size-4" />
          </button>
        </div>
        <nav className="sidebar-scroll flex-1 overflow-y-auto px-3 pb-4" aria-label="Primary">
          {sections.map((section) => (
            <div key={section} className="mt-5 first:mt-1">
              <p className="px-3 pb-2 text-[11px] font-semibold tracking-[0.14em] text-slate-500 uppercase">
                {section}
              </p>
              <div className="space-y-1">
                {NAV.filter((item) => item.section === section).map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={onClose}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40',
                        isActive
                          ? 'bg-brand text-white shadow-sm'
                          : 'text-slate-300 hover:bg-white/10 hover:text-white',
                      )
                    }
                  >
                    <item.icon className="size-4 shrink-0" />
                    {item.label}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>
        <div className="border-t border-white/10 p-4">
          <p className="text-xs font-medium text-slate-200">Phase 1 · UI demo</p>
          <p className="mt-1 text-[11px] leading-4 text-slate-400">
            No transcription engine is connected. Faster-Whisper is not running.
          </p>
        </div>
      </aside>
    </>
  )
}
