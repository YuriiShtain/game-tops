import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Clapperboard,
  Crown,
  ExternalLink,
  Film,
  Gamepad2,
  LayoutDashboard,
  ListOrdered,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  Tv,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { Avatar } from '../components/Avatar'
import { EmptyState } from '../components/EmptyState'
import { Modal } from '../components/Modal'
import { PageLoader } from '../components/PageLoader'
import { Poster } from '../components/Poster'
import { useAuth } from '../hooks/useAuth'
import {
  deleteRating,
  deleteTitle,
  deleteTopListAsAdmin,
  getAdminStats,
  getProPageAdmin,
  listAuditLog,
  listRatingsForAdmin,
  listTitlesForAdmin,
  listTopListsForAdmin,
  listUsers,
  saveProPage,
  saveTitle,
  setTopListVisibility,
  setUserBlocked,
  setUserPro,
  setUserRole,
  type AdminAuditLog,
  type AdminRating,
  type AdminStats,
  type AdminTitleInput,
} from '../lib/adminApi'
import type { ProPageContent } from '../lib/types'
import { CATEGORY_META, CATEGORY_ORDER, type Category } from '../lib/categories'
import { formatDate, formatScore, pluralize } from '../lib/format'
import type { Profile, Title, TopListWithItems } from '../lib/types'
import { useToastStore } from '../store/toastStore'

type Tab = 'overview' | 'users' | 'content' | 'ratings' | 'tops' | 'pro'

const categoryIcons: Record<Category, LucideIcon> = {
  game: Gamepad2,
  movie: Film,
  series: Tv,
  anime: Sparkles,
  animation: Clapperboard,
}

const emptyTitleForm: AdminTitleInput = {
  category: 'game',
  title: '',
  year: null,
  platform: '',
  poster_url: '',
  description: '',
  genres: '',
}

const tabs: Array<{ id: Tab; label: string; icon: LucideIcon }> = [
  { id: 'overview', label: 'Обзор', icon: LayoutDashboard },
  { id: 'users', label: 'Пользователи', icon: Users },
  { id: 'content', label: 'Контент', icon: Film },
  { id: 'ratings', label: 'Оценки', icon: Star },
  { id: 'tops', label: 'Топы', icon: ListOrdered },
  { id: 'pro', label: 'PRO', icon: Crown },
]

export function AdminPage() {
  const { isDemo } = useAuth()
  if (isDemo) {
    return (
      <div className="container-page py-16">
        <EmptyState
          title="Админ-панель работает на Supabase"
          description="В демо-режиме управление пользователями и контентом недоступно. Подключи Supabase через .env.local — панель откроется автоматически."
          icon={<ShieldCheck size={24} />}
        />
      </div>
    )
  }
  return <AdminPageInner />
}

function AdminPageInner() {
  const { profile } = useAuth()
  const pushToast = useToastStore((state) => state.push)
  const [tab, setTab] = useState<Tab>('overview')
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [users, setUsers] = useState<Profile[]>([])
  const [titles, setTitles] = useState<Title[]>([])
  const [ratings, setRatings] = useState<AdminRating[]>([])
  const [tops, setTops] = useState<TopListWithItems[]>([])
  const [audit, setAudit] = useState<AdminAuditLog[]>([])
  const [proPage, setProPage] = useState<ProPageContent | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [userQuery, setUserQuery] = useState('')
  const [contentQuery, setContentQuery] = useState('')
  const [contentCategory, setContentCategory] = useState<Category | 'all'>('all')
  const [editor, setEditor] = useState<AdminTitleInput | null>(null)
  const [proForm, setProForm] = useState({
    title: '',
    subtitle: '',
    description: '',
    benefits: '',
    price: '',
    paymentUrl: '',
    isActive: true,
  })
  const [proSaving, setProSaving] = useState(false)

  useEffect(() => {
    if (!proPage) return
    setProForm({
      title: proPage.title,
      subtitle: proPage.subtitle,
      description: proPage.description,
      benefits: proPage.benefits,
      price: proPage.price,
      paymentUrl: proPage.payment_url ?? '',
      isActive: proPage.is_active,
    })
  }, [proPage])

  const loadAll = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [nextStats, nextUsers, nextTitles, nextRatings, nextTops, nextAudit, nextPro] =
        await Promise.all([
          getAdminStats(),
          listUsers(),
          listTitlesForAdmin('all'),
          listRatingsForAdmin(),
          listTopListsForAdmin(),
          // The audit table is optional until the security migration is applied.
          listAuditLog().catch(() => [] as AdminAuditLog[]),
          getProPageAdmin().catch(() => null),
        ])
      setStats(nextStats)
      setUsers(nextUsers)
      setTitles(nextTitles)
      setRatings(nextRatings)
      setTops(nextTops)
      setAudit(nextAudit)
      setProPage(nextPro)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Не удалось загрузить админ-панель.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadAll()
  }, [loadAll])

  const filteredUsers = useMemo(() => {
    const query = userQuery.trim().toLowerCase()
    if (!query) return users
    return users.filter((item) => item.username.toLowerCase().includes(query))
  }, [users, userQuery])

  const filteredTitles = useMemo(() => {
    const query = contentQuery.trim().toLowerCase()
    return titles.filter((item) => {
      if (contentCategory !== 'all' && item.category !== contentCategory) return false
      if (query && !item.title.toLowerCase().includes(query)) return false
      return true
    })
  }, [titles, contentQuery, contentCategory])

  async function handleBlock(user: Profile) {
    try {
      await setUserBlocked(user.id, !user.is_blocked)
      pushToast(user.is_blocked ? 'Пользователь разблокирован' : 'Пользователь заблокирован', 'info')
      await loadAll()
    } catch (reason) {
      pushToast(reason instanceof Error ? reason.message : 'Не удалось изменить блокировку.', 'error')
    }
  }

  async function handleRole(user: Profile, role: 'user' | 'admin') {
    try {
      await setUserRole(user.id, role)
      pushToast('Роль обновлена')
      await loadAll()
    } catch (reason) {
      pushToast(reason instanceof Error ? reason.message : 'Не удалось изменить роль.', 'error')
    }
  }

  async function handleDeleteTitle(title: Title) {
    if (!window.confirm(`Удалить «${title.title}» и все её оценки?`)) return
    try {
      await deleteTitle(title.id)
      pushToast('Тайтл удалён', 'info')
      await loadAll()
    } catch (reason) {
      pushToast(reason instanceof Error ? reason.message : 'Не удалось удалить тайтл.', 'error')
    }
  }

  async function handleDeleteRating(rating: AdminRating) {
    if (!window.confirm('Удалить эту оценку и комментарий?')) return
    try {
      await deleteRating(rating.id)
      pushToast('Оценка удалена', 'info')
      await loadAll()
    } catch (reason) {
      pushToast(reason instanceof Error ? reason.message : 'Не удалось удалить оценку.', 'error')
    }
  }

  async function handleDeleteTop(top: TopListWithItems) {
    if (!window.confirm(`Удалить топ «${top.title}»?`)) return
    try {
      await deleteTopListAsAdmin(top.id)
      pushToast('Топ удалён', 'info')
      await loadAll()
    } catch (reason) {
      pushToast(reason instanceof Error ? reason.message : 'Не удалось удалить топ.', 'error')
    }
  }

  async function handleVisibility(top: TopListWithItems) {
    try {
      await setTopListVisibility(top.id, !top.is_public)
      pushToast(top.is_public ? 'Топ скрыт' : 'Топ опубликован', 'info')
      await loadAll()
    } catch (reason) {
      pushToast(reason instanceof Error ? reason.message : 'Не удалось изменить видимость.', 'error')
    }
  }

  function auditDescription(entry: AdminAuditLog): string {
    const details = entry.details as {
      title?: string
      blocked?: boolean
      new_role?: string
      old_role?: string
      score?: number
    }
    if (entry.action === 'user.block') return `заблокировал ${entry.target_id?.slice(0, 8)}…`
    if (entry.action === 'user.unblock') return `разблокировал ${entry.target_id?.slice(0, 8)}…`
    if (entry.action === 'user.role') {
      return `сменил роль на «${details.new_role ?? '—'}»`
    }
    if (entry.action.endsWith('.title')) {
      return `${entry.action.startsWith('delete') ? 'удалил' : 'изменил'} «${details.title ?? 'тайтл'}»`
    }
    if (entry.action.endsWith('.rating')) {
      return `${entry.action.startsWith('delete') ? 'удалил' : 'изменил'} оценку ${details.score ?? ''}`
    }
    if (entry.action.endsWith('.top_list')) {
      return `${entry.action.startsWith('delete') ? 'удалил' : 'изменил'} топ «${details.title ?? ''}»`
    }
    return entry.action
  }

  async function handleTogglePro(user: Profile) {
    try {
      await setUserPro(user.id, !user.is_pro)
      pushToast(user.is_pro ? 'PRO снят' : 'PRO выдан')
      await loadAll()
    } catch (reason) {
      pushToast(reason instanceof Error ? reason.message : 'Не удалось изменить PRO.', 'error')
    }
  }

  async function handleSavePro(event: FormEvent) {
    event.preventDefault()
    setProSaving(true)
    try {
      await saveProPage(proForm)
      pushToast('Страница PRO сохранена')
      await loadAll()
    } catch (reason) {
      pushToast(reason instanceof Error ? reason.message : 'Не удалось сохранить PRO.', 'error')
    } finally {
      setProSaving(false)
    }
  }

  async function handleSaveTitle(input: AdminTitleInput) {
    try {
      await saveTitle(input)
      pushToast(input.id ? 'Тайтл обновлён' : 'Тайтл добавлен')
      setEditor(null)
      await loadAll()
    } catch (reason) {
      pushToast(reason instanceof Error ? reason.message : 'Не удалось сохранить тайтл.', 'error')
    }
  }

  if (loading && !stats) return <PageLoader label="Загружаем админ-панель" />

  return (
    <div className="container-page py-8 lg:py-12">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">
            <ShieldCheck size={13} />
            Администрирование
          </p>
          <h1 className="mt-3 font-display text-4xl font-black text-white">Панель управления</h1>
          <p className="mt-2 text-sm text-muted">
            Контент, пользователи, оценки и топы. Все действия применяются сразу.
          </p>
        </div>
        <button type="button" onClick={() => void loadAll()} className="btn-secondary">
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          Обновить
        </button>
      </div>

      {error && (
        <div className="mt-6 flex gap-2 rounded-xl border border-red-400/20 bg-red-400/[0.07] px-4 py-3 text-sm text-red-300">
          <AlertTriangle size={17} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      <div className="mt-7 flex gap-1 overflow-x-auto rounded-xl border border-line bg-panel/60 p-1">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`flex shrink-0 items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              tab === item.id ? 'bg-white/[0.08] text-white' : 'text-slate-500 hover:text-slate-200'
            }`}
          >
            <item.icon size={14} />
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="mt-6 space-y-6">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            {[
              { label: 'Пользователи', value: stats?.users ?? 0, icon: Users },
              { label: 'Заблокированы', value: stats?.blocked ?? 0, icon: Ban },
              { label: 'Тайтлы', value: stats?.titles ?? 0, icon: Film },
              { label: 'Оценки', value: stats?.ratings ?? 0, icon: Star },
              { label: 'Топы', value: stats?.topLists ?? 0, icon: ListOrdered },
            ].map((item) => (
              <div key={item.label} className="panel p-4">
                <span className="grid size-9 place-items-center rounded-lg border border-line bg-panel-2 text-acid">
                  <item.icon size={16} />
                </span>
                <p className="mt-3 font-display text-2xl font-black text-white">{item.value}</p>
                <p className="text-[10px] tracking-wide text-slate-500 uppercase">{item.label}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="panel p-5">
              <h2 className="font-display text-lg font-bold text-white">Контент по категориям</h2>
              <div className="mt-4 space-y-3">
                {CATEGORY_ORDER.map((category) => {
                  const Icon = categoryIcons[category]
                  const counts: Record<Category, number | undefined> = {
                    game: stats?.games,
                    movie: stats?.movies,
                    series: stats?.series,
                    anime: stats?.anime,
                    animation: stats?.animations,
                  }
                  const value = counts[category]
                  const total = stats?.titles || 1
                  return (
                    <div key={category}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-2 text-slate-300">
                          <Icon size={14} className="text-acid" />
                          {CATEGORY_META[category].label}
                        </span>
                        <span className="text-slate-500">{value ?? 0}</span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line-soft">
                        <div
                          className="h-full rounded-full bg-acid/70"
                          style={{ width: `${Math.min(100, ((value ?? 0) / total) * 100)}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="panel p-5">
              <h2 className="font-display text-lg font-bold text-white">Быстрые действия</h2>
              <div className="mt-4 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditor({ ...emptyTitleForm })
                    setTab('content')
                  }}
                  className="flex w-full items-center gap-3 rounded-xl border border-line bg-panel-2/60 px-3 py-3 text-left text-sm text-slate-300 transition hover:border-slate-500/50 hover:text-white"
                >
                  <Plus size={16} className="text-acid" />
                  Добавить тайтл
                </button>
                <button
                  type="button"
                  onClick={() => setTab('users')}
                  className="flex w-full items-center gap-3 rounded-xl border border-line bg-panel-2/60 px-3 py-3 text-left text-sm text-slate-300 transition hover:border-slate-500/50 hover:text-white"
                >
                  <Users size={16} className="text-acid" />
                  Управлять пользователями
                </button>
                <button
                  type="button"
                  onClick={() => setTab('ratings')}
                  className="flex w-full items-center gap-3 rounded-xl border border-line bg-panel-2/60 px-3 py-3 text-left text-sm text-slate-300 transition hover:border-slate-500/50 hover:text-white"
                >
                  <Star size={16} className="text-acid" />
                  Модерировать оценки
                </button>
              </div>
            </div>
          </div>

          <div className="panel mt-4 p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-white">Журнал безопасности</h2>
                <p className="mt-1 text-xs text-muted">
                  Последние действия администраторов. Записи нельзя удалить из панели.
                </p>
              </div>
              <ShieldCheck size={18} className="text-acid" />
            </div>
            <div className="mt-4 space-y-2">
              {audit.length === 0 ? (
                <p className="rounded-xl border border-dashed border-line px-4 py-6 text-center text-xs text-slate-500">
                  Действий пока нет. Здесь появятся блокировки, роли и модерация.
                </p>
              ) : (
                audit.slice(0, 8).map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center gap-3 rounded-xl border border-line-soft bg-ink/40 px-3 py-2.5"
                  >
                    <Avatar
                      name={entry.actor?.username ?? 'Система'}
                      src={entry.actor?.avatar_url}
                      rankPoints={entry.actor?.rank_points}
                      size="sm"
                    />
                    <p className="min-w-0 flex-1 text-xs text-slate-400">
                      <span className="font-semibold text-slate-200">
                        {entry.actor?.username ?? 'Система'}
                      </span>{' '}
                      {auditDescription(entry)}
                    </p>
                    <span className="shrink-0 text-[10px] text-slate-600">
                      {formatDate(entry.created_at)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <section className="mt-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-xl font-bold text-white">Пользователи</h2>
              <p className="text-xs text-muted">{users.length} аккаунтов · блокировка и роли</p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search size={15} className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-500" />
              <input
                value={userQuery}
                onChange={(event) => setUserQuery(event.target.value)}
                className="input h-10 pl-9"
                placeholder="Поиск по нику"
              />
            </div>
          </div>

          <div className="panel mt-4 overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-line text-[10px] tracking-wide text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">Пользователь</th>
                  <th className="px-4 py-3">Ранг</th>
                  <th className="px-4 py-3">Регистрация</th>
                  <th className="px-4 py-3">Роль</th>
                  <th className="px-4 py-3 text-right">Действия</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {filteredUsers.map((item) => (
                  <tr key={item.id} className="transition hover:bg-white/[0.02]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar
                          name={item.username}
                          src={item.avatar_url}
                          rankPoints={item.rank_points}
                          size="md"
                        />
                        <div>
                          <p className="flex items-center gap-2 font-semibold text-white">
                            {item.username}
                            {item.is_pro && (
                              <span className="rounded bg-violet-500/15 px-1.5 py-0.5 text-[9px] font-bold tracking-wide text-violet-300">
                                PRO
                              </span>
                            )}
                          </p>
                          <p className="text-[10px] text-slate-600">
                            {item.id.slice(0, 8)}… {item.is_blocked && '· заблокирован'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      {item.rank_points} очков
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {formatDate(item.created_at)}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={item.role}
                        disabled={item.id === profile?.id}
                        onChange={(event) =>
                          void handleRole(item, event.target.value as 'user' | 'admin')
                        }
                        className="rounded-lg border border-line bg-ink/60 px-2 py-1.5 text-xs text-slate-200 disabled:opacity-40"
                      >
                        <option value="user">Пользователь</option>
                        <option value="admin">Администратор</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => void handleTogglePro(item)}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                            item.is_pro
                              ? 'border-violet-400/30 bg-violet-400/10 text-violet-200'
                              : 'border-line bg-white/[0.03] text-slate-400 hover:text-violet-200'
                          }`}
                        >
                          <Crown size={13} />
                          {item.is_pro ? 'Снять PRO' : 'Выдать PRO'}
                        </button>
                        <button
                          type="button"
                          disabled={item.id === profile?.id}
                          onClick={() => void handleBlock(item)}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition disabled:opacity-30 ${
                            item.is_blocked
                              ? 'border-emerald-400/25 bg-emerald-400/10 text-emerald-300'
                              : 'border-red-400/20 bg-red-400/[0.06] text-red-300'
                          }`}
                        >
                          {item.is_blocked ? <CheckCircle2 size={13} /> : <Ban size={13} />}
                          {item.is_blocked ? 'Разблокировать' : 'Заблокировать'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredUsers.length === 0 && (
              <p className="px-4 py-10 text-center text-sm text-slate-500">Пользователи не найдены.</p>
            )}
          </div>
        </section>
      )}

      {tab === 'content' && (
        <section className="mt-6">
          <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
            <div>
              <h2 className="font-display text-xl font-bold text-white">Контент</h2>
              <p className="text-xs text-muted">{titles.length} тайтлов в выборке</p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative">
                <Search size={15} className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-500" />
                <input
                  value={contentQuery}
                  onChange={(event) => setContentQuery(event.target.value)}
                  className="input h-10 pl-9"
                  placeholder="Поиск тайтла"
                />
              </div>
              <select
                value={contentCategory}
                onChange={(event) => setContentCategory(event.target.value as Category | 'all')}
                className="input h-10 min-w-36"
              >
                <option value="all">Все категории</option>
                {CATEGORY_ORDER.map((category) => (
                  <option key={category} value={category}>
                    {CATEGORY_META[category].label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setEditor({ ...emptyTitleForm, category: contentCategory === 'all' ? 'game' : contentCategory })}
                className="btn-primary h-10"
              >
                <Plus size={15} />
                Добавить
              </button>
            </div>
          </div>

          <div className="panel mt-4 overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-line text-[10px] tracking-wide text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">Тайтл</th>
                  <th className="px-4 py-3">Категория</th>
                  <th className="px-4 py-3">Год</th>
                  <th className="px-4 py-3">Рейтинг</th>
                  <th className="px-4 py-3 text-right">Действия</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {filteredTitles.map((title) => (
                  <tr key={title.id} className="transition hover:bg-white/[0.02]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Poster
                          src={title.poster_url}
                          title={title.title}
                          className="aspect-[2/3] w-9 shrink-0 rounded"
                        />
                        <div className="min-w-0">
                          <p className="max-w-xs truncate font-semibold text-white">{title.title}</p>
                          <p className="text-[10px] text-slate-600">ID {title.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-400">
                      {CATEGORY_META[title.category].label}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-400">{title.year ?? '—'}</td>
                    <td className="px-4 py-3 text-xs text-slate-300">
                      {title.ratings_count > 0 ? formatScore(title.average_score) : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            setEditor({
                              id: title.id,
                              category: title.category,
                              title: title.title,
                              year: title.year,
                              platform: title.platform ?? '',
                              poster_url: title.poster_url ?? '',
                              description: title.description ?? '',
                              genres: title.genres ?? '',
                            })
                          }
                          className="grid size-8 place-items-center rounded-lg text-slate-400 transition hover:bg-white/5 hover:text-white"
                          aria-label={`Редактировать ${title.title}`}
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteTitle(title)}
                          className="grid size-8 place-items-center rounded-lg text-slate-500 transition hover:bg-red-500/10 hover:text-red-300"
                          aria-label={`Удалить ${title.title}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredTitles.length === 0 && (
              <p className="px-4 py-10 text-center text-sm text-slate-500">Ничего не найдено.</p>
            )}
          </div>
        </section>
      )}

      {tab === 'ratings' && (
        <section className="mt-6">
          <div>
            <h2 className="font-display text-xl font-bold text-white">Последние оценки</h2>
            <p className="text-xs text-muted">{ratings.length} записей · удаление модерирует контент</p>
          </div>
          <div className="mt-4 space-y-2">
            {ratings.map((rating) => (
              <div key={rating.id} className="panel flex items-start gap-3 p-3.5">
                <Avatar
                  name={rating.profile?.username ?? 'Игрок'}
                  src={rating.profile?.avatar_url}
                  rankPoints={rating.profile?.rank_points}
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-slate-400">
                    <span className="font-semibold text-white">{rating.profile?.username}</span>{' '}
                    · {rating.title?.title ?? 'удалённый тайтл'} · {formatDate(rating.created_at)}
                  </p>
                  {rating.comment && <p className="mt-1 text-xs text-slate-400">{rating.comment}</p>}
                </div>
                <span className="font-display text-lg font-black text-acid">{rating.score}</span>
                <button
                  type="button"
                  onClick={() => void handleDeleteRating(rating)}
                  className="grid size-8 place-items-center rounded-lg text-slate-500 transition hover:bg-red-500/10 hover:text-red-300"
                  aria-label="Удалить оценку"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
            {ratings.length === 0 && (
              <div className="panel p-8 text-center text-sm text-slate-500">Оценок пока нет.</div>
            )}
          </div>
        </section>
      )}

      {tab === 'pro' && (
        <section className="mt-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="flex items-center gap-2 font-display text-xl font-bold text-white">
                <Crown size={20} className="text-violet-300" />
                Страница PRO
              </h2>
              <p className="text-xs text-muted">
                Всё, что здесь написано, увидят посетители на странице /pro.
              </p>
            </div>
            <a
              href="/pro"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-violet-400/25 bg-violet-400/10 px-4 py-2 text-xs font-semibold text-violet-200 transition hover:bg-violet-400/15"
            >
              Открыть страницу <ExternalLink size={14} />
            </a>
          </div>

          <form onSubmit={(event) => void handleSavePro(event)} className="panel mt-4 p-5">
            <div className="grid gap-4 lg:grid-cols-2">
              <label className="block">
                <span className="label">Заголовок</span>
                <input
                  value={proForm.title}
                  onChange={(event) => setProForm({ ...proForm, title: event.target.value })}
                  className="input mt-1.5"
                  required
                />
              </label>
              <label className="block">
                <span className="label">Подзаголовок</span>
                <input
                  value={proForm.subtitle}
                  onChange={(event) => setProForm({ ...proForm, subtitle: event.target.value })}
                  className="input mt-1.5"
                />
              </label>
            </div>

            <label className="mt-4 block">
              <span className="label">Описание</span>
              <textarea
                value={proForm.description}
                onChange={(event) => setProForm({ ...proForm, description: event.target.value })}
                className="input mt-1.5 min-h-24 resize-y"
              />
            </label>

            <label className="mt-4 block">
              <span className="label">Что входит в PRO — по одному пункту на строку</span>
              <textarea
                value={proForm.benefits}
                onChange={(event) => setProForm({ ...proForm, benefits: event.target.value })}
                className="input mt-1.5 min-h-36 resize-y font-mono text-xs"
                placeholder={'• Значок PRO в профиле\n• Доступ к новым разделам'}
              />
            </label>

            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <label className="block">
                <span className="label">Цена / условия</span>
                <input
                  value={proForm.price}
                  onChange={(event) => setProForm({ ...proForm, price: event.target.value })}
                  className="input mt-1.5"
                  placeholder="Например: 299 ₽ / месяц"
                />
              </label>
              <label className="block">
                <span className="label">Ссылка на оплату</span>
                <input
                  type="url"
                  value={proForm.paymentUrl}
                  onChange={(event) => setProForm({ ...proForm, paymentUrl: event.target.value })}
                  className="input mt-1.5"
                  placeholder="https://boosty.to/..."
                />
              </label>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
              <label className="flex items-center gap-2 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={proForm.isActive}
                  onChange={(event) => setProForm({ ...proForm, isActive: event.target.checked })}
                  className="size-4 accent-violet-400"
                />
                Страница активна
              </label>
              <button
                type="submit"
                disabled={proSaving}
                className="inline-flex items-center gap-2 rounded-xl bg-violet-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-400 disabled:opacity-50"
              >
                {proSaving ? 'Сохранение…' : 'Сохранить PRO'}
              </button>
            </div>
          </form>
        </section>
      )}

      {tab === 'tops' && (
        <section className="mt-6">
          <div>
            <h2 className="font-display text-xl font-bold text-white">Топы</h2>
            <p className="text-xs text-muted">{tops.length} списков · видимость и удаление</p>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {tops.map((top) => (
              <div key={top.id} className="panel p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-white">{top.title}</p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      {top.profile?.username} · {top.items.length}{' '}
                      {pluralize(top.items.length, ['тайтл', 'тайтла', 'тайтлов'])}
                    </p>
                  </div>
                  <span className="chip">{top.is_public ? 'Публичный' : 'Личный'}</span>
                </div>
                <div className="mt-3 flex gap-2 border-t border-line-soft pt-3">
                  <button
                    type="button"
                    onClick={() => void handleVisibility(top)}
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    {top.is_public ? 'Скрыть' : 'Опубликовать'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDeleteTop(top)}
                    className="btn-ghost px-2 py-1.5 text-xs text-red-300"
                  >
                    <Trash2 size={13} />
                    Удалить
                  </button>
                </div>
              </div>
            ))}
            {tops.length === 0 && (
              <div className="panel p-8 text-center text-sm text-slate-500 md:col-span-2">
                Топов пока нет.
              </div>
            )}
          </div>
        </section>
      )}

      {editor && (
        <Modal
          open
          onClose={() => setEditor(null)}
          title={editor.id ? 'Редактировать тайтл' : 'Добавить тайтл'}
          description="Данные сразу появятся в каталоге."
          size="lg"
        >
          <TitleEditor
            key={editor.id ?? 'new'}
            initial={editor}
            onCancel={() => setEditor(null)}
            onSave={handleSaveTitle}
          />
        </Modal>
      )}
    </div>
  )
}

function TitleEditor({
  initial,
  onCancel,
  onSave,
}: {
  initial: AdminTitleInput
  onCancel: () => void
  onSave: (input: AdminTitleInput) => Promise<void>
}) {
  const [form, setForm] = useState(initial)
  const [saving, setSaving] = useState(false)

  function update<K extends keyof AdminTitleInput>(key: K, value: AdminTitleInput[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    await onSave(form)
    setSaving(false)
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="admin-category">
            Категория
          </label>
          <select
            id="admin-category"
            value={form.category}
            onChange={(event) => update('category', event.target.value as Category)}
            className="input"
          >
            {CATEGORY_ORDER.map((category) => (
              <option key={category} value={category}>
                {CATEGORY_META[category].label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="admin-year">
            Год
          </label>
          <input
            id="admin-year"
            type="number"
            min={1890}
            max={2100}
            value={form.year ?? ''}
            onChange={(event) =>
              update('year', event.target.value ? Number(event.target.value) : null)
            }
            className="input"
            placeholder="2024"
          />
        </div>
      </div>

      <div>
        <label className="label" htmlFor="admin-title">
          Название
        </label>
        <input
          id="admin-title"
          required
          value={form.title}
          onChange={(event) => update('title', event.target.value)}
          className="input"
        />
      </div>

      <div>
        <label className="label" htmlFor="admin-poster">
          Ссылка на постер
        </label>
        <input
          id="admin-poster"
          type="url"
          value={form.poster_url}
          onChange={(event) => update('poster_url', event.target.value)}
          className="input"
          placeholder="https://..."
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="admin-platform">
            Платформа / источник
          </label>
          <input
            id="admin-platform"
            value={form.platform}
            onChange={(event) => update('platform', event.target.value)}
            className="input"
            placeholder="PC, Netflix, Кинотеатр"
          />
        </div>
        <div>
          <label className="label" htmlFor="admin-genres">
            Жанры
          </label>
          <input
            id="admin-genres"
            value={form.genres}
            onChange={(event) => update('genres', event.target.value)}
            className="input"
            placeholder="RPG, Драма, Фантастика"
          />
        </div>
      </div>

      <div>
        <label className="label" htmlFor="admin-description">
          Описание
        </label>
        <textarea
          id="admin-description"
          rows={4}
          value={form.description}
          onChange={(event) => update('description', event.target.value)}
          className="input resize-none"
        />
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-line pt-4 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancel} className="btn-ghost">
          Отмена
        </button>
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? 'Сохраняем…' : 'Сохранить'}
        </button>
      </div>
    </form>
  )
}
