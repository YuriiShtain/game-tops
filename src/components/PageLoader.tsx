import { LoaderCircle } from 'lucide-react'

export function PageLoader({ label = 'Загружаем страницу' }: { label?: string }) {
  return (
    <div className="grid min-h-[55vh] place-items-center">
      <div className="flex flex-col items-center gap-3 text-sm text-muted">
        <LoaderCircle size={28} className="animate-spin text-acid" />
        {label}
      </div>
    </div>
  )
}

export function InlineLoader({ label = 'Загрузка' }: { label?: string }) {
  return (
    <div className="flex items-center gap-2 py-8 text-sm text-muted">
      <LoaderCircle size={17} className="animate-spin text-acid" />
      {label}
    </div>
  )
}
