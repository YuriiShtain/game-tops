import {
  ArrowLeft,
  ArrowRight,
  Clapperboard,
  Film,
  Gamepad2,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Tv,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import { GameCard, GameCardSkeleton } from '../components/GameCard'
import { Pagination } from '../components/Pagination'
import { useTitles } from '../hooks/useTitles'
import { CATEGORY_META, CATEGORY_ORDER, type Category } from '../lib/categories'
import { pluralize } from '../lib/format'
import type { PlatformFilter } from '../lib/types'
import { useCatalogStore } from '../store/catalogStore'

const platforms: Array<{ value: PlatformFilter; label: string }> = [
  { value: 'all', label: 'Все' },
  { value: 'pc', label: 'PC' },
  { value: 'playstation', label: 'PlayStation' },
  { value: 'xbox', label: 'Xbox' },
  { value: 'nintendo', label: 'Nintendo' },
]

const categoryIcons: Record<Category, LucideIcon> = {
  game: Gamepad2,
  movie: Film,
  series: Tv,
  anime: Sparkles,
  animation: Clapperboard,
}

const categoryForms: Record<Category, [string, string, string]> = {
  game: ['игра', 'игры', 'игр'],
  movie: ['фильм', 'фильма', 'фильмов'],
  series: ['сериал', 'сериала', 'сериалов'],
  anime: ['аниме', 'аниме', 'аниме'],
  animation: ['мультфильм', 'мультфильма', 'мультфильмов'],
}

const currentYear = new Date().getFullYear()
const years = Array.from({ length: currentYear - 1894 }, (_, index) => currentYear - index)

export function Catalog({ category }: { category: Category }) {
  const meta = CATEGORY_META[category]
  const CategoryIcon = categoryIcons[category]
  const { items, total, loading, error, page, totalPages } = useTitles(category)
  const search = useCatalogStore((state) => state.search)
  const platform = useCatalogStore((state) => state.platform)
  const year = useCatalogStore((state) => state.year)
  const sort = useCatalogStore((state) => state.sort)
  const setSearch = useCatalogStore((state) => state.setSearch)
  const setPlatform = useCatalogStore((state) => state.setPlatform)
  const setYear = useCatalogStore((state) => state.setYear)
  const setSort = useCatalogStore((state) => state.setSort)
  const setPage = useCatalogStore((state) => state.setPage)
  const reset = useCatalogStore((state) => state.reset)

  useEffect(() => {
    reset()
  }, [category, reset])

  const activeFilters =
    (search ? 1 : 0) + (category === 'game' && platform !== 'all' ? 1 : 0) + (year ? 1 : 0)

  function changePage(next: number) {
    setPage(next)
    document.getElementById('catalog-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(700px_350px_at_50%_0%,rgba(139,92,246,0.12),transparent_70%)]" />

      <div className="container-page relative pt-10 pb-8 lg:pt-14">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">
              <CategoryIcon size={13} />
              Библиотека
            </p>
            <h1 className="mt-3 font-display text-4xl font-black tracking-[-0.03em] text-white sm:text-5xl">
              {meta.catalogTitle}
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">{meta.description}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-xl border border-line bg-panel/70 px-4 py-2.5 text-sm">
              <span className="font-display font-bold text-white">{total}</span>{' '}
              <span className="text-muted">{pluralize(total, categoryForms[category])}</span>
            </span>
          </div>
        </div>

        <nav className="mt-7 flex flex-wrap gap-2" aria-label="Разделы каталога">
          {CATEGORY_ORDER.map((item) => {
            const itemMeta = CATEGORY_META[item]
            const Icon = categoryIcons[item]
            return (
              <Link
                key={item}
                to={itemMeta.path}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                  item === category
                    ? 'border-acid bg-acid text-ink'
                    : 'border-line bg-panel/60 text-slate-400 hover:border-slate-500/50 hover:text-white'
                }`}
              >
                <Icon size={13} />
                {itemMeta.label}
              </Link>
            )
          })}
        </nav>

        <div className="panel mt-5 p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-slate-500"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="input h-12 pr-10 pl-11"
                placeholder={`Найти ${meta.singular.toLowerCase()} — например, ${
                  category === 'game' ? 'Elden Ring' : category === 'anime' ? 'Attack on Titan' : 'Interstellar'
                }`}
                aria-label="Поиск по названию"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1.5 text-slate-500 transition hover:text-white"
                  aria-label="Очистить поиск"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 sm:flex">
              <label className="relative">
                <span className="sr-only">Год выхода</span>
                <select
                  value={year ?? ''}
                  onChange={(event) =>
                    setYear(event.target.value ? Number(event.target.value) : null)
                  }
                  className="input h-12 min-w-32 appearance-none pr-9"
                >
                  <option value="">Все годы</option>
                  {years.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                <SlidersHorizontal
                  size={14}
                  className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-slate-500"
                />
              </label>

              <label className="relative">
                <span className="sr-only">Сортировка</span>
                <select
                  value={sort}
                  onChange={(event) =>
                    setSort(event.target.value as 'rating' | 'year' | 'title')
                  }
                  className="input h-12 min-w-40 appearance-none pr-9"
                >
                  <option value="rating">По рейтингу</option>
                  <option value="year">По году</option>
                  <option value="title">По названию</option>
                </select>
                <SlidersHorizontal
                  size={14}
                  className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-slate-500"
                />
              </label>
            </div>
          </div>

          {(category === 'game' || activeFilters > 0) && (
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line-soft pt-4">
              {category === 'game' &&
                platforms.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setPlatform(option.value)}
                    aria-pressed={platform === option.value}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      platform === option.value
                        ? 'border-acid bg-acid text-ink'
                        : 'border-line bg-panel-2 text-slate-400 hover:border-slate-500/50 hover:text-white'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}

              {activeFilters > 0 && (
                <button
                  type="button"
                  onClick={reset}
                  className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-500 transition hover:text-white"
                >
                  <RotateCcw size={13} />
                  Сбросить ({activeFilters})
                </button>
              )}
            </div>
          )}
        </div>

        <div id="catalog-results" className="scroll-mt-24 pt-8">
          {error ? (
            <EmptyState
              title="Не удалось загрузить каталог"
              description={error}
              action={
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => window.location.reload()}
                >
                  Попробовать снова
                </button>
              }
            />
          ) : loading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 xl:gap-4">
              {Array.from({ length: 15 }, (_, index) => (
                <GameCardSkeleton key={index} />
              ))}
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              title="Ничего не нашлось"
              description={`Попробуй изменить запрос или сбросить фильтры — возможно, этот ${meta.singular.toLowerCase()} ещё не попал в каталог.`}
              action={
                <button type="button" onClick={reset} className="btn-primary">
                  <RotateCcw size={15} />
                  Сбросить фильтры
                </button>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 xl:gap-4">
                {items.map((title, index) => (
                  <GameCard key={title.id} game={title} eager={index < 10} />
                ))}
              </div>

              <Pagination page={page} totalPages={totalPages} onChange={changePage} />

              <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-600">
                <button
                  type="button"
                  onClick={() => changePage(page - 1)}
                  disabled={page <= 1}
                  className="inline-flex items-center gap-1 transition hover:text-slate-300 disabled:opacity-30"
                >
                  <ArrowLeft size={12} /> Назад
                </button>
                <span>
                  {page} / {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => changePage(page + 1)}
                  disabled={page >= totalPages}
                  className="inline-flex items-center gap-1 transition hover:text-slate-300 disabled:opacity-30"
                >
                  Вперёд <ArrowRight size={12} />
                </button>
              </div>
            </>
          )}
        </div>

        <p className="mt-10 text-center text-xs text-slate-600">
          Не хватает тайтла?{' '}
          <Link to="/" className="text-slate-400 transition hover:text-acid">
            Расскажи о проекте
          </Link>{' '}
          — каталог растёт.
        </p>
      </div>
    </div>
  )
}
