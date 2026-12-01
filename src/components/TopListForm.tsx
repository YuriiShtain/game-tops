import {
  ArrowDown,
  ArrowUp,
  Check,
  Globe2,
  Lock,
  Plus,
  Search,
  Trash2,
} from 'lucide-react'
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { api } from '../lib/api'
import { CATEGORY_META } from '../lib/categories'
import type { Title, TopListWithItems } from '../lib/types'
import { useToastStore } from '../store/toastStore'
import { InlineLoader } from './PageLoader'
import { Poster } from './Poster'

export function TopListForm({
  userId,
  onCreated,
  onCancel,
}: {
  userId: string
  onCreated: (list: TopListWithItems) => void
  onCancel: () => void
}) {
  const pushToast = useToastStore((state) => state.push)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [isPublic, setIsPublic] = useState(true)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Title[]>([])
  const [selected, setSelected] = useState<Title[]>([])
  const [searching, setSearching] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const selectedIds = useMemo(() => new Set(selected.map((game) => game.id)), [selected])

  useEffect(() => {
    let cancelled = false
    setSearching(true)
    const timer = window.setTimeout(
      () => {
        api
          .getTitleOptions(query, 10)
          .then((titles) => {
            if (!cancelled) setResults(titles)
          })
          .catch(() => {
            if (!cancelled) setResults([])
          })
          .finally(() => {
            if (!cancelled) setSearching(false)
          })
      },
      query ? 250 : 0,
    )
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [query])

  function addGame(game: Title) {
    if (selectedIds.has(game.id) || selected.length >= 10) return
    setSelected((current) => [...current, game])
  }

  function removeGame(id: number) {
    setSelected((current) => current.filter((game) => game.id !== id))
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction
    if (target < 0 || target >= selected.length) return
    setSelected((current) => {
      const next = [...current]
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSaving(true)
    try {
      const list = await api.createTopList({
        userId,
        title: name,
        description,
        isPublic,
        titleIds: selected.map((game) => game.id),
      })
      pushToast('Топ создан и сохранён')
      onCreated(list)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Не удалось создать топ.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="top-name" className="label">
          Название топа
        </label>
        <input
          id="top-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={80}
          className="input"
          placeholder="Например: Тайтлы, к которым я вернусь"
          autoFocus
        />
      </div>

      <div>
        <label htmlFor="top-description" className="label">
          Описание <span className="text-slate-600 normal-case">(необязательно)</span>
        </label>
        <textarea
          id="top-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          maxLength={280}
          rows={2}
          className="input resize-none"
          placeholder="О чём этот список и почему он важен?"
        />
      </div>

      <div className="flex items-center justify-between gap-4 rounded-xl border border-line bg-panel/60 p-4">
        <div className="flex items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-line bg-panel-2 text-slate-400">
            {isPublic ? <Globe2 size={16} /> : <Lock size={16} />}
          </span>
          <div>
            <p className="text-sm font-semibold text-white">
              {isPublic ? 'Публичный топ' : 'Личный топ'}
            </p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
              {isPublic
                ? 'Виден всем на странице топа и в профиле.'
                : 'Виден только тебе. Можно сделать публичным позже.'}
            </p>
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={isPublic}
          aria-label="Публичный топ"
          onClick={() => setIsPublic((value) => !value)}
          className={`relative h-7 w-12 shrink-0 rounded-full border transition ${
            isPublic ? 'border-acid bg-acid' : 'border-line bg-panel-2'
          }`}
        >
          <span
            className={`absolute top-0.5 size-5 rounded-full transition ${
              isPublic ? 'left-6 bg-ink' : 'left-0.5 bg-slate-500'
            }`}
          />
        </button>
      </div>

      <div>
        <div className="flex items-end justify-between gap-3">
          <label htmlFor="top-search" className="label mb-0">
            Добавь тайтлы{' '}
            <span className="text-slate-600 normal-case">
              ({selected.length}/10)
            </span>
          </label>
        </div>
        <div className="relative mt-2">
          <Search
            size={16}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-500"
          />
          <input
            id="top-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="input pl-9"
            placeholder="Поиск тайтла по названию"
          />
        </div>

        <div className="mt-2 max-h-56 overflow-y-auto rounded-xl border border-line bg-ink/40">
          {searching ? (
            <div className="px-4">
              <InlineLoader label="Ищем тайтлы" />
            </div>
          ) : results.length === 0 ? (
            <p className="px-4 py-6 text-center text-xs text-slate-500">
              Ничего не нашлось. Попробуй другой запрос.
            </p>
          ) : (
            results.map((game) => {
              const added = selectedIds.has(game.id)
              return (
                <button
                  key={game.id}
                  type="button"
                  onClick={() => addGame(game)}
                  disabled={added || selected.length >= 10}
                  className="flex w-full items-center gap-3 border-b border-line-soft px-3 py-2 text-left transition last:border-0 hover:bg-white/[0.035] disabled:opacity-45"
                >
                  <Poster
                    src={game.poster_url}
                    title={game.title}
                    className="aspect-[2/3] w-8 shrink-0 rounded"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-semibold text-slate-200">
                      {game.title}
                    </span>
                    <span className="block text-[10px] text-slate-500">
                      {(CATEGORY_META[game.category] ?? CATEGORY_META.game).singular} ·{' '}
                      {game.year ?? '—'}
                    </span>
                  </span>
                  <span
                    className={`grid size-7 shrink-0 place-items-center rounded-md ${
                      added ? 'bg-lime-300/10 text-acid' : 'border border-line text-slate-500'
                    }`}
                  >
                    {added ? <Check size={14} /> : <Plus size={14} />}
                  </span>
                </button>
              )
            })
          )}
        </div>
      </div>

      <div>
        <p className="label">Порядок в топе</p>
        {selected.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line px-4 py-8 text-center">
            <p className="text-xs text-slate-500">Добавь хотя бы один тайтл из поиска выше.</p>
          </div>
        ) : (
          <ol className="space-y-2">
            {selected.map((game, index) => (
              <li
                key={game.id}
                className="flex items-center gap-3 rounded-xl border border-line bg-panel/60 p-2"
              >
                <span className="grid size-7 shrink-0 place-items-center rounded-md bg-acid font-display text-xs font-black text-ink">
                  {index + 1}
                </span>
                <Poster
                  src={game.poster_url}
                  title={game.title}
                  className="aspect-[2/3] w-7 shrink-0 rounded"
                />
                <span className="min-w-0 flex-1 truncate text-xs font-semibold text-slate-200">
                  {game.title}
                </span>
                <div className="flex shrink-0 items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => move(index, -1)}
                    disabled={index === 0}
                    className="grid size-7 place-items-center rounded-md text-slate-500 transition hover:bg-white/5 hover:text-white disabled:opacity-25"
                    aria-label={`Поднять ${game.title}`}
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(index, 1)}
                    disabled={index === selected.length - 1}
                    className="grid size-7 place-items-center rounded-md text-slate-500 transition hover:bg-white/5 hover:text-white disabled:opacity-25"
                    aria-label={`Опустить ${game.title}`}
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeGame(game.id)}
                    className="grid size-7 place-items-center rounded-md text-slate-500 transition hover:bg-red-500/10 hover:text-red-300"
                    aria-label={`Убрать ${game.title}`}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>

      {error && (
        <p className="rounded-xl border border-red-400/20 bg-red-400/[0.07] px-3.5 py-3 text-sm text-red-300">
          {error}
        </p>
      )}

      <div className="flex flex-col-reverse gap-2 border-t border-line pt-4 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancel} className="btn-ghost">
          Отмена
        </button>
        <button
          type="submit"
          disabled={saving || !name.trim() || selected.length === 0}
          className="btn-primary"
        >
          {saving ? 'Сохраняем…' : 'Создать топ'}
        </button>
      </div>
    </form>
  )
}
