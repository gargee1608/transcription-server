import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { CircleAlert, CircleCheck, Info, X } from 'lucide-react'
import { cn } from '../../lib/cn.ts'

type ToastTone = 'success' | 'info' | 'error'

type ToastRecord = {
  id: string
  tone: ToastTone
  title: string
  message?: string
}

type ToastApi = {
  success: (title: string, message?: string) => void
  info: (title: string, message?: string) => void
  error: (title: string, message?: string) => void
  dismiss: (id: string) => void
}

const ToastContext = createContext<ToastApi | null>(null)

let sequence = 0

const tones = {
  success: 'text-emerald-700',
  info: 'text-brand',
  error: 'text-rose-700',
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastRecord[]>([])
  const timers = useRef<number[]>([])

  const dismiss = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const push = useCallback(
    (tone: ToastTone, title: string, message?: string) => {
      const id = `toast-${++sequence}`
      setToasts((current) => [...current, { id, tone, title, message }].slice(-4))
      const timer = window.setTimeout(() => dismiss(id), 4200)
      timers.current.push(timer)
    },
    [dismiss],
  )

  useEffect(() => {
    const pending = timers.current
    return () => {
      pending.forEach((timer) => window.clearTimeout(timer))
    }
  }, [])

  const api: ToastApi = {
    success: (title, message) => push('success', title, message),
    info: (title, message) => push('info', title, message),
    error: (title, message) => push('error', title, message),
    dismiss,
  }

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        className="pointer-events-none fixed right-4 bottom-4 z-[70] flex w-[min(100%-2rem,22rem)] flex-col gap-2"
        aria-live="polite"
      >
        {toasts.map((toast) => {
          const Icon = toast.tone === 'success' ? CircleCheck : toast.tone === 'error' ? CircleAlert : Info
          return (
            <div
              key={toast.id}
              role="status"
              className="toast-in pointer-events-auto flex items-start gap-3 rounded-xl border border-line bg-white px-3 py-3 shadow-lg"
            >
              <Icon className={cn('mt-0.5 size-4 shrink-0', tones[toast.tone])} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-ink">{toast.title}</p>
                {toast.message && <p className="mt-0.5 text-xs leading-5 text-muted">{toast.message}</p>}
              </div>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => dismiss(toast.id)}
                className="cursor-pointer rounded-md p-1 text-muted hover:bg-slate-100 hover:text-ink"
              >
                <X className="size-3.5" />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const api = useContext(ToastContext)
  if (!api) throw new Error('useToast must be used within ToastProvider')
  return api
}
