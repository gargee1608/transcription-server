import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { titleForPath } from '../../lib/nav.ts'
import { useDemo } from '../../state/DemoStore.tsx'
import { Sidebar } from './Sidebar.tsx'
import { TopBar } from './TopBar.tsx'

export function AppShell() {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const { settings } = useDemo()

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const page = titleForPath(location.pathname)
    document.title = `${page} · ${settings.serverName}`
  }, [location.pathname, settings.serverName])

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-[80] focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:shadow"
      >
        Skip to content
      </a>
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <div className="lg:pl-[268px]">
        <TopBar onMenu={() => setOpen(true)} />
        <main id="content" className="px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1440px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
