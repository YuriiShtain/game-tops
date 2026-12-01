import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import { useToastStore } from '../store/toastStore'

const tones = {
  success: {
    icon: CheckCircle2,
    className: 'border-lime-300/25 bg-[#17210f] text-lime-100',
    iconClass: 'text-acid',
  },
  error: {
    icon: AlertCircle,
    className: 'border-red-400/25 bg-[#241012] text-red-100',
    iconClass: 'text-red-400',
  },
  info: {
    icon: Info,
    className: 'border-sky-400/25 bg-[#0d1c2a] text-sky-100',
    iconClass: 'text-sky-400',
  },
}

export function Toaster() {
  const toasts = useToastStore((state) => state.toasts)
  const dismiss = useToastStore((state) => state.dismiss)

  return (
    <div
      className="pointer-events-none fixed inset-x-4 bottom-4 z-[100] flex flex-col items-center gap-2 sm:right-6 sm:left-auto sm:items-end"
      aria-live="polite"
      aria-atomic="true"
    >
      {toasts.map((toast) => {
        const tone = tones[toast.tone]
        const Icon = tone.icon
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-2xl backdrop-blur-md ${tone.className}`}
          >
            <Icon size={18} className={`mt-0.5 shrink-0 ${tone.iconClass}`} />
            <p className="flex-1 leading-snug">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              className="rounded-md p-0.5 opacity-50 transition hover:opacity-100"
              aria-label="Закрыть уведомление"
            >
              <X size={15} />
            </button>
          </div>
        )
      })}
    </div>
  )
}
