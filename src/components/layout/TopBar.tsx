import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, Menu, Search, UserRound } from 'lucide-react'
import { NAV } from '../../lib/nav.ts'
import { cn } from '../../lib/cn.ts'
import { useClickOutside } from '../../lib/useClickOutside.ts'
import { useDemo } from '../../state/DemoStore.tsx'
import { useToast } from '../ui/Toast.tsx'

type Note = {
  id: string
  title: string
  body: string
  time: string
  unread: boolean
}

const STARTER_NOTES: Note[] = [
  {
    id: 'n1',
    title: 'Queue window',
    body: 'Three sample jobs are marked processing.',
    time: '6 min ago',
    unread: true,
  },
  {
    id: 'n2',
    title: 'Default model',
    body: 'Faster-Whisper large-v3 is the default for new previews.',
    time: '1 hour ago',
    unread: true,
  },
  {
    id: 'n3',
    title: 'Temporary cleanup',
    body: 'Cleanup is enabled. Audio and transcripts are not retained.',
    time: '3 hours ago',
    unread: false,
  },
]

type TopBarProps = {
  onMenu: () => void
}

export function TopBar({ onMenu }: TopBarProps) {
  const { settings } = useDemo()
  const toast = useToast()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [mobileSearch, setMobileSearch] = useState(false)
  const [notesOpen, setNotesOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [notes, setNotes] = useState(STARTER_NOTES)
  const notesRef = useRef<HTMLDivElement>(null)
  const profileRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLDivElement>(null)

  const closeNotes = () => setNotesOpen(false)
  const closeProfile = () => setProfileOpen(false)
  const closeSearch = () => setQuery('')

  useClickOutside(notesRef, closeNotes, notesOpen)
  useClickOutside(profileRef, closeProfile, profileOpen)
  useClickOutside(searchRef, closeSearch, query.trim().length > 0)

  const matches = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return []
    return NAV.filter((item) => `${item.label} ${item.keywords}`.toLowerCase().includes(needle))
  }, [query])

  const unread = notes.some((note) => note.unread)

  function go(to: string) {
    navigate(to)
    setQuery('')
    setMobileSearch(false)
  }

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
        <button
          type="button"
          aria-label="Open menu"
          onClick={onMenu}
          className="cursor-pointer rounded-lg p-2 text-ink hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 lg:hidden"
        >
          <Menu className="size-5" />
        </button>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="max-w-[10rem] truncate text-sm font-semibold text-ink sm:max-w-xs">
              {settings.serverName}
            </p>
            <span
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-emerald-600/15"
              title="The demo shell is running. The transcription engine is not connected."
            >
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 motion-reduce:animate-none opacity-70" />
                <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
              </span>
              Online
            </span>
          </div>
          <p className="hidden text-[11px] text-muted sm:block">Transcription service · UI demo</p>
        </div>

        <div ref={searchRef} className="relative mx-auto hidden w-full max-w-md md:block">
          <PageFinder
            query={query}
            matches={matches}
            onQuery={setQuery}
            onGo={go}
          />
        </div>

        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            aria-label="Search pages"
            onClick={() => setMobileSearch((current) => !current)}
            className="cursor-pointer rounded-lg p-2 text-ink hover:bg-slate-100 md:hidden"
          >
            <Search className="size-5" />
          </button>
          <div className="relative" ref={notesRef}>
            <button
              type="button"
              aria-label="Notifications"
              aria-expanded={notesOpen}
              onClick={() => {
                setNotesOpen((current) => !current)
                setProfileOpen(false)
              }}
              className="relative cursor-pointer rounded-lg p-2 text-ink hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
            >
              <Bell className="size-5" />
              {unread && <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-brand" />}
            </button>
            {notesOpen && (
              <div className="absolute right-0 z-40 mt-2 w-[min(100vw-2rem,22rem)] rounded-2xl border border-line bg-white shadow-xl">
                <div className="flex items-center justify-between border-b border-line px-4 py-3">
                  <p className="text-sm font-semibold">Notifications</p>
                  <button
                    type="button"
                    className="cursor-pointer text-xs font-medium text-brand hover:underline"
                    onClick={() => setNotes((current) => current.map((note) => ({ ...note, unread: false })))}
                  >
                    Mark all read
                  </button>
                </div>
                <ul>
                  {notes.map((note) => (
                    <li key={note.id} className="border-b border-line last:border-b-0">
                      <button
                        type="button"
                        className="flex w-full cursor-pointer gap-3 px-4 py-3 text-left hover:bg-slate-50"
                        onClick={() => {
                          setNotes((current) =>
                            current.map((item) => (item.id === note.id ? { ...item, unread: false } : item)),
                          )
                          toast.info(note.title, note.body)
                        }}
                      >
                        <span className={cn('mt-1.5 size-1.5 shrink-0 rounded-full', note.unread ? 'bg-brand' : 'bg-transparent')} />
                        <span>
                          <span className="block text-sm font-medium text-ink">{note.title}</span>
                          <span className="mt-0.5 block text-xs leading-5 text-muted">{note.body}</span>
                          <span className="mt-1 block text-[11px] text-slate-400">{note.time}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              aria-label="Account"
              aria-expanded={profileOpen}
              onClick={() => {
                setProfileOpen((current) => !current)
                setNotesOpen(false)
              }}
              className="flex cursor-pointer items-center gap-2 rounded-lg p-1.5 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
            >
              <span className="flex size-8 items-center justify-center rounded-full bg-brand-50 text-brand">
                <UserRound className="size-4" />
              </span>
              <span className="hidden text-left sm:block">
                <span className="block text-xs font-medium text-ink">Duty operator</span>
                <span className="block text-[11px] text-muted">Canberra desk</span>
              </span>
            </button>
            {profileOpen && (
              <div className="absolute right-0 z-40 mt-2 w-60 rounded-2xl border border-line bg-white p-2 shadow-xl">
                <div className="px-3 py-2">
                  <p className="text-sm font-semibold text-ink">Duty operator</p>
                  <p className="text-xs text-muted">Canberra desk · UI demo session</p>
                </div>
                <button
                  type="button"
                  className="mt-1 w-full cursor-pointer rounded-lg px-3 py-2 text-left text-sm text-ink hover:bg-slate-50"
                  onClick={() => {
                    setProfileOpen(false)
                    toast.info('Sign-out is not available', 'This preview has no accounts or sessions to close.')
                  }}
                >
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      {mobileSearch && (
        <div className="px-4 pb-3 md:hidden" ref={searchRef}>
          <PageFinder query={query} matches={matches} onQuery={setQuery} onGo={go} />
        </div>
      )}
    </header>
  )
}

function PageFinder({
  query,
  matches,
  onQuery,
  onGo,
}: {
  query: string
  matches: typeof NAV
  onQuery: (value: string) => void
  onGo: (to: string) => void
}) {
  return (
    <div className="relative">
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
      <input
        value={query}
        onChange={(event) => onQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && matches[0]) onGo(matches[0].to)
          if (event.key === 'Escape') onQuery('')
        }}
        placeholder="Search pages"
        aria-label="Search pages"
        className="h-10 w-full rounded-lg border border-line bg-canvas pr-3 pl-9 text-sm text-ink outline-none transition placeholder:text-slate-400 focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/20"
      />
      {query.trim() && (
        <ul className="absolute z-40 mt-1 w-full overflow-hidden rounded-xl border border-line bg-white py-1 shadow-lg">
          {matches.length === 0 && <li className="px-3 py-2 text-sm text-muted">No pages match</li>}
          {matches.map((item) => (
            <li key={item.to}>
              <button
                type="button"
                className="flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left text-sm text-ink hover:bg-brand-50"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => onGo(item.to)}
              >
                <item.icon className="size-4 text-brand" />
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
