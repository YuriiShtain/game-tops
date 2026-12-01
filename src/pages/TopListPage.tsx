import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Globe2,
  ListOrdered,
  Lock,
  Share2,
  Star,
  UserRound,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Avatar } from '../components/Avatar'
import { EmptyState } from '../components/EmptyState'
import { PageLoader } from '../components/PageLoader'
import { Poster } from '../components/Poster'
import { useAuth } from '../hooks/useAuth'
import { api } from '../lib/api'
import { CATEGORY_META } from '../lib/categories'
import { formatDate, formatScore, pluralize } from '../lib/format'
import type { TopListWithItems } from '../lib/types'
import { useToastStore } from '../store/toastStore'

export function TopListPage() {
  const { id } = useParams()
  const listId = Number(id)
  const { user } = useAuth()
  const pushToast = useToastStore((state) => state.push)
  const [list, setList] = useState<TopListWithItems | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!Number.isFinite(listId)) {
      setLoading(false)
      return
    }
    let cancelled = false
    setLoading(true)
    api
      .getTopList(listId, user?.id)
      .then((data) => {
        if (cancelled) return
        setList(data)
      })
      .catch((reason: unknown) => {
        if (!cancelled) {
          setError(reason instanceof Error ? reason.message : 'Не удалось загрузить топ.')
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [listId, user?.id])

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      pushToast('Ссылка на топ скопирована', 'info')
    } catch {
      pushToast('Не удалось скопировать ссылку', 'error')
    }
  }

  if (loading) return <PageLoader label="Загружаем топ" />

  if (error || !list) {
    return (
      <div className="container-page py-16">
        <EmptyState
          title="Топ недоступен"
          description={
            error ??
            'Возможно, список удалён или он приватный. Если это твой топ, войди в аккаунт и открой его из профиля.'
          }
          icon={<Lock size={24} />}
          action={
            <Link to="/" className="btn-primary">
              <ArrowLeft size={15} />
              На главную
            </Link>
          }
        />
      </div>
    )
  }

  const isOwner = list.user_id === user?.id

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(700px_360px_at_50%_0%,rgba(139,92,246,0.16),transparent_70%)]" />

      <div className="container-page relative pt-8 lg:pt-10">
        <div className="flex items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-white"
          >
            <ArrowLeft size={14} />
            На главную
          </Link>
          <button type="button" onClick={copyLink} className="btn-ghost px-3 py-1.5 text-xs">
            <Share2 size={14} />
            Поделиться
          </button>
        </div>

        <header className="mt-8 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="eyebrow">
              <ListOrdered size={13} />
              Топ пользователя
            </span>
            <span className="chip">
              {list.is_public ? <Globe2 size={11} /> : <Lock size={11} />}
              {list.is_public ? 'Публичный' : 'Личный'}
            </span>
            {isOwner && <span className="chip border-lime-300/20 text-lime-200">это твой топ</span>}
          </div>

          <h1 className="mt-4 font-display text-4xl leading-[0.95] font-black tracking-[-0.035em] text-white sm:text-5xl">
            {list.title}
          </h1>
          {list.description && (
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-400">
              {list.description}
            </p>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-slate-500">
            {list.profile &&
              (isOwner ? (
                <Link
                  to="/profile"
                  className="flex items-center gap-2 text-slate-300 transition hover:text-white"
                >
                  <Avatar
                    name={list.profile.username}
                    src={list.profile.avatar_url}
                    rankPoints={list.profile.rank_points}
                    size="sm"
                  />
                  <span className="font-semibold">{list.profile.username}</span>
                </Link>
              ) : (
                <span className="flex items-center gap-2 text-slate-300">
                  <Avatar
                    name={list.profile.username}
                    src={list.profile.avatar_url}
                    rankPoints={list.profile.rank_points}
                    size="sm"
                  />
                  <span className="font-semibold">{list.profile.username}</span>
                </span>
              ))}
            <span className="flex items-center gap-1.5">
              <CalendarDays size={12} />
              {formatDate(list.created_at)}
            </span>
            <span className="flex items-center gap-1.5">
              <ListOrdered size={12} />
              {list.items.length} {pluralize(list.items.length, ['тайтл', 'тайтла', 'тайтлов'])}
            </span>
          </div>
        </header>

        <div className="mt-10 max-w-4xl">
          {list.items.length === 0 ? (
            <EmptyState
              title="В топе пока пусто"
              description="Автор ещё не добавил тайтлы. Загляни в каталог и собери собственный список."
              icon={<ListOrdered size={24} />}
              action={
                <Link to="/catalog" className="btn-primary">
                  В каталог
                </Link>
              }
            />
          ) : (
            <ol className="space-y-3">
              {list.items.map((item) => (
                <li key={item.id}>
                  {item.title ? (
                    <Link
                      to={`/titles/${item.title.id}`}
                      className="group flex items-center gap-4 rounded-2xl border border-line bg-panel/55 p-3 transition hover:border-slate-500/50 hover:bg-panel-2/70 sm:gap-5 sm:p-4"
                    >
                      <span className="w-7 shrink-0 text-center font-display text-2xl font-black text-slate-600 transition group-hover:text-acid sm:w-10 sm:text-3xl">
                        {item.position}
                      </span>
                      <Poster
                        src={item.title.poster_url}
                        title={item.title.title}
                        className="aspect-[2/3] w-16 shrink-0 rounded-lg border border-white/5 sm:w-20"
                      />
                      <div className="min-w-0 flex-1">
                        <h2 className="line-clamp-2 font-display text-base leading-tight font-bold text-white transition group-hover:text-acid sm:text-lg">
                          {item.title.title}
                        </h2>
                        <p className="mt-1.5 text-[11px] text-slate-500">
                          {(CATEGORY_META[item.title.category] ?? CATEGORY_META.game).singular} ·{' '}
                          {item.title.year ?? '—'}
                        </p>
                        <div className="mt-2 flex items-center gap-2 text-[11px]">
                          <span className="flex items-center gap-1 font-bold text-acid">
                            <Star size={11} className="fill-acid" />
                            {formatScore(item.title.average_score)}
                          </span>
                          <span className="text-slate-600">
                            {item.title.ratings_count}{' '}
                            {pluralize(item.title.ratings_count, ['оценка', 'оценки', 'оценок'])}
                          </span>
                        </div>
                      </div>
                      <ArrowUpRight
                        size={18}
                        className="shrink-0 text-slate-600 transition group-hover:text-acid"
                      />
                    </Link>
                  ) : (
                    <div className="flex items-center gap-4 rounded-2xl border border-line bg-panel/40 p-4 text-sm text-slate-500">
                      <span className="w-7 text-center font-display text-2xl font-black text-slate-700">
                        {item.position}
                      </span>
                      Тайтл был удалён из каталога
                    </div>
                  )}
                </li>
              ))}
            </ol>
          )}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-panel/50 p-5">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-panel-2 text-slate-500">
              <UserRound size={18} />
            </span>
            <div>
              <p className="text-sm font-semibold text-white">Хочешь свой список?</p>
              <p className="text-xs text-muted">Собери топ из любимых тайтлов за пару минут.</p>
            </div>
          </div>
          <Link
            to={user ? '/profile?tab=tops' : '/login?mode=register'}
            className="btn-primary"
          >
            {user ? 'Создать топ' : 'Создать аккаунт'}
          </Link>
        </div>
      </div>
    </div>
  )
}
