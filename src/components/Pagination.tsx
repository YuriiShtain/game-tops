import { ChevronLeft, ChevronRight } from 'lucide-react'

function pagesAround(current: number, total: number): Array<number | '…'> {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1)
  const pages = new Set<number>([1, total, current - 1, current, current + 1])
  if (current <= 3) [2, 3, 4].forEach((page) => pages.add(page))
  if (current >= total - 2) [total - 3, total - 2, total - 1].forEach((page) => pages.add(page))
  const sorted = [...pages].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b)
  const result: Array<number | '…'> = []
  sorted.forEach((page, index) => {
    if (index > 0 && page - sorted[index - 1] > 1) result.push('…')
    result.push(page)
  })
  return result
}

export function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number
  totalPages: number
  onChange: (page: number) => void
}) {
  if (totalPages <= 1) return null
  const items = pagesAround(page, totalPages)

  return (
    <nav className="mt-10 flex flex-wrap items-center justify-center gap-2" aria-label="Пагинация">
      <button
        type="button"
        className="btn-secondary size-10 p-0"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        aria-label="Предыдущая страница"
      >
        <ChevronLeft size={17} />
      </button>

      {items.map((item, index) =>
        item === '…' ? (
          <span key={`gap-${index}`} className="px-1 text-sm text-slate-600">
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => onChange(item)}
            aria-current={item === page ? 'page' : undefined}
            className={`grid size-10 place-items-center rounded-xl border text-sm font-semibold transition ${
              item === page
                ? 'border-acid bg-acid text-ink'
                : 'border-line bg-panel-2 text-slate-300 hover:border-slate-500/60 hover:text-white'
            }`}
          >
            {item}
          </button>
        ),
      )}

      <button
        type="button"
        className="btn-secondary size-10 p-0"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        aria-label="Следующая страница"
      >
        <ChevronRight size={17} />
      </button>
    </nav>
  )
}
