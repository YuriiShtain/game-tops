import {
  Award,
  CalendarDays,
  Edit3,
  Globe2,
  ListOrdered,
  Lock,
  MessageSquare,
  Pencil,
  Plus,
  Star,
  Trash2,
  Trophy,
} from 'lucide-react'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Avatar } from '../components/Avatar'
import { EmptyState } from '../components/EmptyState'
import { Modal } from '../components/Modal'
import { PageLoader } from '../components/PageLoader'
import { Poster } from '../components/Poster'
import { ProBadge } from '../components/ProBadge'
import { RankBadge } from '../components/RankBadge'
import { UserBadges } from '../components/UserBadges'
import { isSafeHttpUrl } from '../lib/validation'
import { TopListCard } from '../components/TopListCard'
import { TopListForm } from '../components/TopListForm'
import { useAuth } from '../hooks/useAuth'
import { getActiveSeconds } from '../hooks/useActivityTime'
import { getAchievementTitle, getAchievements } from '../lib/achievements'
import { api } from '../lib/api'
import { formatDate, formatScore } from '../lib/format'
import { getNextRank, getRank, getRankProgress } from '../lib/ranks'
import type { RatingWithTitle, TopListWithItems } from '../lib/types'
import { useToastStore } from '../store/toastStore'

type Tab = 'ratings' | 'tops'

export function Profile() {
  const { user, profile, loading, saveProfile } = useAuth()
  const pushToast = useToastStore((state) => state.push)
  const [searchParams, setSearchParams] = useSearchParams()
  const tab: Tab = searchParams.get('tab') === 'tops' ? 'tops' : 'ratings'

  const [ratings, setRatings] = useState<RatingWithTitle[]>([])
  const [topLists, setTopLists] = useState<TopListWithItems[]>([])
  const [dataLoading, setDataLoading] = useState(true)
  const [dataError, setDataError] = useState<string | null>(null)

  const [editOpen, setEditOpen] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [username, setUsername] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [bannerUrl, setBannerUrl] = useState('')
  const [selectedBadges, setSelectedBadges] = useState<string[]>([])
  const [replyStats, setReplyStats] = useState({ total: 0, maxPerReview: 0 })
  const [activeSeconds, setActiveSeconds] = useState(0)
  const [profileSaving, setProfileSaving] = useState(false)
  const [profileError, setProfileError] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    if (!user) return
    setDataLoading(true)
    setDataError(null)
    try {
      const [ownRatings, ownLists, replies] = await Promise.all([
        api.getMyRatings(user.id),
        api.getMyTopLists(user.id),
        api.getReplyStats(user.id).catch(() => ({ total: 0, maxPerReview: 0 })),
      ])
      setRatings(ownRatings)
      setTopLists(ownLists)
      setReplyStats(replies)
    } catch (reason) {
      setDataError(reason instanceof Error ? reason.message : 'Не удалось загрузить профиль.')
    } finally {
      setDataLoading(false)
    }
  }, [user])

  useEffect(() => {
    void loadData()
  }, [loadData])

  useEffect(() => {
    if (!profile) return
    const update = () => setActiveSeconds(getActiveSeconds(profile.id))
    update()
    const timer = window.setInterval(update, 30_000)
    return () => window.clearInterval(timer)
  }, [profile])

  useEffect(() => {
    if (!profile) return
    setUsername(profile.username)
    setAvatarUrl(profile.avatar_url ?? '')
    setBannerUrl(profile.banner_url ?? '')
    setSelectedBadges(profile.badge_ids ?? [])
  }, [profile])

  if (loading || (!profile && user)) return <PageLoader label="Загружаем профиль" />

  if (!profile) {
    return (
      <div className="container-page py-16">
        <EmptyState
          title="Профиль недоступен"
          description="Сессия не найдена. Войди в аккаунт ещё раз."
          action={
            <Link to="/login" className="btn-primary">
              Войти
            </Link>
          }
        />
      </div>
    )
  }

  const rank = getRank(profile.rank_points)
  const nextRank = getNextRank(profile.rank_points)
  const progress = getRankProgress(profile.rank_points)
  const comments = ratings.filter((rating) => rating.comment?.trim()).length
  const achievements = getAchievements({
    ratings,
    topLists,
    replyCount: replyStats.total,
    maxReviewReplies: replyStats.maxPerReview,
    activeSeconds,
    isPro: profile.is_pro,
  })
  const average =
    ratings.length > 0
      ? ratings.reduce((sum, rating) => sum + rating.score, 0) / ratings.length
      : 0
  const customBanner =
    profile.banner_url && isSafeHttpUrl(profile.banner_url) ? profile.banner_url : null

  function switchTab(next: Tab) {
    setSearchParams(next === 'tops' ? { tab: 'tops' } : {}, { replace: true })
  }

  function openEditProfile() {
    if (!profile) return
    setUsername(profile.username)
    setAvatarUrl(profile.avatar_url ?? '')
    setBannerUrl(profile.banner_url ?? '')
    setSelectedBadges(profile.badge_ids ?? [])
    setProfileError(null)
    setEditOpen(true)
  }

  async function handleSaveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setProfileSaving(true)
    setProfileError(null)
    const result = await saveProfile(username, avatarUrl, bannerUrl, selectedBadges)
    if (result.error) {
      setProfileError(result.error)
    } else {
      setEditOpen(false)
      pushToast('Профиль обновлён')
    }
    setProfileSaving(false)
  }

  function toggleBadge(id: string) {
    setSelectedBadges((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id)
      if (current.length >= 3) return current
      return [...current, id]
    })
  }

  async function handleDelete(list: TopListWithItems) {
    if (!profile) return
    if (!window.confirm(`Удалить топ «${list.title}»? Это действие нельзя отменить.`)) return
    try {
      await api.deleteTopList(list.id, profile.id)
      setTopLists((current) => current.filter((item) => item.id !== list.id))
      pushToast('Топ удалён', 'info')
    } catch (reason) {
      pushToast(reason instanceof Error ? reason.message : 'Не удалось удалить топ.', 'error')
    }
  }

  return (
    <div className="container-page py-10 lg:py-14">
      <section className="relative overflow-hidden rounded-[28px] border border-line bg-panel/60">
        <div className="relative h-32 overflow-hidden sm:h-44">
          <div className="absolute inset-0 bg-[radial-gradient(600px_300px_at_12%_0%,rgba(199,244,100,0.13),transparent_65%),radial-gradient(600px_320px_at_90%_20%,rgba(139,92,246,0.18),transparent_65%)]" />
          <div className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] [background-size:40px_40px] [mask-image:linear-gradient(to_bottom,black,transparent)]" />
          {customBanner && (
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url("${customBanner}")` }}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-panel via-panel/20 to-transparent" />
        </div>

        <div className="relative -mt-10 flex flex-col gap-6 p-6 sm:-mt-14 sm:p-8 lg:flex-row lg:items-center">
          <Avatar
            name={profile.username}
            src={profile.avatar_url}
            rankPoints={profile.rank_points}
            size="xl"
            className="ring-4 ring-ink/70"
          />
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold tracking-[0.18em] text-slate-500 uppercase">
              @{profile.username.toLowerCase()}
            </p>
            <h1 className="mt-1 flex flex-wrap items-center gap-2 font-display text-3xl font-black tracking-[-0.03em] text-white sm:text-4xl">
              {profile.username}
              <UserBadges ids={profile.badge_ids} />
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              <RankBadge points={profile.rank_points} showPoints />
              {profile.is_pro && <ProBadge label="PRO активен" />}
              {profile.role === 'admin' && (
                <span className="rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1 text-[10px] font-bold tracking-wide text-emerald-300">
                  Администратор
                </span>
              )}
              {profile.is_blocked && (
                <span className="rounded-full border border-red-400/25 bg-red-400/10 px-2.5 py-1 text-[10px] font-bold tracking-wide text-red-300">
                  Заблокирован
                </span>
              )}
              <span className="flex items-center gap-1.5 text-[11px] text-slate-500">
                <CalendarDays size={12} />
                с {formatDate(profile.created_at)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={openEditProfile}
              disabled={profile.is_blocked}
              className="btn-secondary"
            >
              <Pencil size={15} />
              Редактировать
            </button>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              disabled={profile.is_blocked}
              className="btn-primary"
            >
              <Plus size={16} />
              Новый топ
            </button>
          </div>
        </div>

        <div className="relative grid grid-cols-2 divide-x divide-line border-t border-line sm:grid-cols-4">
          {[
            { label: 'Оценок', value: ratings.length, icon: Star },
            { label: 'Комментариев', value: comments, icon: MessageSquare },
            { label: 'Топов', value: topLists.length, icon: ListOrdered },
            { label: 'Средний балл', value: formatScore(average), icon: Trophy },
          ].map((stat) => (
            <div key={stat.label} className="px-5 py-4">
              <div className="flex items-center gap-1.5 text-slate-500">
                <stat.icon size={13} />
                <span className="text-[10px] font-semibold tracking-[0.12em] uppercase">
                  {stat.label}
                </span>
              </div>
              <p className="mt-1 font-display text-2xl font-black text-white">{stat.value}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[290px_1fr]">
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="panel p-5">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-bold tracking-[0.16em] text-slate-500 uppercase">
                Ранг
              </p>
              <Award size={15} style={{ color: rank.color }} />
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-2">
              <p className="font-display text-2xl font-black text-white">{rank.name}</p>
              <p className="text-sm font-bold text-slate-300">{profile.rank_points}</p>
            </div>
            <p className="mt-1 text-[11px] text-muted">{rank.tagline}</p>

            <div className="mt-4 h-2 overflow-hidden rounded-full bg-line-soft">
              <div
                className={`h-full rounded-full bg-gradient-to-r ${rank.bar}`}
                style={{ width: `${nextRank ? progress : 100}%` }}
              />
            </div>
            <p className="mt-2 text-[10px] text-slate-500">
              {nextRank
                ? `До «${nextRank.name}» — ${Math.max(0, nextRank.min - profile.rank_points)} очков`
                : 'Максимальный ранг достигнут'}
            </p>
            <p className="mt-3 border-t border-line-soft pt-3 text-[10px] leading-relaxed text-slate-600">
              +2 очка за оценку, +1 за комментарий. Ранг пересчитывается автоматически.
            </p>
          </div>

          <div className="panel p-5">
            <p className="text-[10px] font-bold tracking-[0.16em] text-slate-500 uppercase">
              Достижения
            </p>
            <div className="mt-3 space-y-2">
              {achievements.map((achievement) => {
                const meta = getAchievementTitle(achievement, profile.is_pro)
                const Icon = achievement.icon
                return (
                  <div
                    key={achievement.id}
                    title={`${meta.title} — ${meta.description}`}
                    className={`flex items-start gap-2 rounded-lg border px-2.5 py-2 text-[11px] ${
                      achievement.unlocked
                        ? 'border-lime-300/15 bg-lime-300/[0.05] text-slate-300'
                        : 'border-line-soft text-slate-600'
                    }`}
                  >
                    <span
                      className={`grid size-5 shrink-0 place-items-center rounded-full text-[9px] font-black ${
                        achievement.unlocked
                          ? achievement.tone
                          : 'bg-line text-slate-600'
                      }`}
                    >
                      {achievement.unlocked ? (
                        Icon ? (
                          <Icon size={11} />
                        ) : (
                          '18+'
                        )
                      ) : (
                        <Lock size={10} />
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="block leading-tight">{meta.title}</span>
                      {achievement.unlocked && (
                        <span className="mt-0.5 block text-[9px] leading-tight text-slate-600">
                          {meta.description}
                        </span>
                      )}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </aside>

        <section className="min-w-0">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="flex gap-1 rounded-xl border border-line bg-panel/60 p-1">
              <button
                type="button"
                onClick={() => switchTab('ratings')}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                  tab === 'ratings' ? 'bg-white/[0.08] text-white' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                Оценки <span className="ml-1 opacity-60">{ratings.length}</span>
              </button>
              <button
                type="button"
                onClick={() => switchTab('tops')}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                  tab === 'tops' ? 'bg-white/[0.08] text-white' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                Топы <span className="ml-1 opacity-60">{topLists.length}</span>
              </button>
            </div>
            {tab === 'tops' && (
              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                disabled={profile.is_blocked}
                className="btn-secondary"
              >
                <Plus size={15} />
                Создать топ
              </button>
            )}
          </div>

          {dataError && (
            <p className="mt-4 rounded-xl border border-red-400/20 bg-red-400/[0.06] px-4 py-3 text-sm text-red-300">
              {dataError}
            </p>
          )}

          {dataLoading ? (
            <div className="mt-4 space-y-3">
              {Array.from({ length: 4 }, (_, index) => (
                <div key={index} className="panel h-[122px] p-4">
                  <div className="flex gap-4">
                    <div className="skeleton aspect-[2/3] w-14" />
                    <div className="flex-1 space-y-2">
                      <div className="skeleton h-4 w-1/2" />
                      <div className="skeleton h-3 w-4/5" />
                      <div className="skeleton h-3 w-1/3" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : tab === 'ratings' ? (
            <div className="mt-4 space-y-3">
              {ratings.length === 0 ? (
                <EmptyState
                  title="Оценок пока нет"
                  description="Открой каталог, найди тайтл по вкусу и поставь первую оценку. Это первый шаг к рангу."
                  icon={<Star size={24} />}
                  action={
                    <Link to="/catalog" className="btn-primary">
                      <GamepadIcon />
                      В каталог
                    </Link>
                  }
                />
              ) : (
                ratings.map((rating) => (
                  <article key={rating.id} className="panel flex gap-4 p-4">
                    <Link to={`/titles/${rating.title_id}`} className="w-14 shrink-0 sm:w-16">
                      <Poster
                        src={rating.title?.poster_url}
                        title={rating.title?.title ?? 'Тайтл'}
                        className="aspect-[2/3] w-full rounded-lg border border-white/5"
                      />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <Link
                            to={`/titles/${rating.title_id}`}
                            className="line-clamp-1 text-sm font-semibold text-white transition hover:text-acid"
                          >
                            {rating.title?.title ?? 'Тайтл удалён'}
                          </Link>
                          <p className="mt-0.5 text-[11px] text-slate-500">
                            {rating.title?.year ?? '—'} · {formatDate(rating.created_at)}
                          </p>
                        </div>
                        <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-line bg-ink/60 font-display text-base font-black text-acid">
                          {rating.score}
                        </span>
                      </div>
                      {rating.comment ? (
                        <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-400">
                          {rating.comment}
                        </p>
                      ) : (
                        <p className="mt-2 text-[11px] text-slate-600">Без комментария</p>
                      )}
                      {rating.comment && rating.comment.length > 180 && (
                        <Link
                          to={`/titles/${rating.title_id}`}
                          className="mt-1 inline-block text-[10px] font-semibold text-slate-500 hover:text-acid"
                        >
                          Читать полностью
                        </Link>
                      )}
                    </div>
                  </article>
                ))
              )}
            </div>
          ) : (
            <div className="mt-4">
              {topLists.length === 0 ? (
                <EmptyState
                  title="Топов пока нет"
                  description="Собери список из любимых тайтлов: расставь их по местам и покажи сообществу."
                  icon={<ListOrdered size={24} />}
                  action={
                    <button
                      type="button"
                      onClick={() => setCreateOpen(true)}
                      disabled={profile.is_blocked}
                      className="btn-primary"
                    >
                      <Plus size={15} />
                      Создать первый топ
                    </button>
                  }
                />
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {topLists.map((list) => (
                    <div key={list.id} className="group relative">
                      <TopListCard list={list} showAuthor={false} />
                      <button
                        type="button"
                        onClick={() => void handleDelete(list)}
                        className="absolute top-3 right-3 z-10 grid size-8 place-items-center rounded-lg border border-line bg-ink/80 text-slate-500 opacity-100 backdrop-blur transition hover:border-red-400/30 hover:text-red-300 focus:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
                        aria-label={`Удалить топ ${list.title}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-4 flex items-center gap-2 rounded-xl border border-line bg-panel/40 px-4 py-3 text-[11px] text-slate-500">
                {topLists.some((list) => !list.is_public) ? (
                  <Lock size={13} className="text-slate-600" />
                ) : (
                  <Globe2 size={13} className="text-slate-600" />
                )}
                Личные топы видны только тебе. Публичные открываются по ссылке для всех.
              </div>
            </div>
          )}
        </section>
      </div>

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Настройки профиля"
        description="Никнейм виден другим игрокам. Аватар можно загрузить по ссылке."
      >
        <form onSubmit={handleSaveProfile} className="space-y-5">
          <div className="flex items-center gap-4">
            <Avatar
              name={username || profile.username}
              src={avatarUrl || null}
              rankPoints={profile.rank_points}
              size="lg"
            />
            <div className="text-xs text-slate-500">
              <p className="font-semibold text-slate-300">Предпросмотр</p>
              <p className="mt-0.5">Так тебя увидят в оценках и топах.</p>
            </div>
          </div>

          <div>
            <label htmlFor="edit-username" className="label">
              Никнейм
            </label>
            <input
              id="edit-username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              minLength={2}
              maxLength={15}
              required
              className="input"
            />
          </div>

          <div>
            <label htmlFor="edit-avatar" className="label">
              Ссылка на аватар <span className="text-slate-600 normal-case">(необязательно)</span>
            </label>
            <input
              id="edit-avatar"
              type="url"
              value={avatarUrl}
              onChange={(event) => setAvatarUrl(event.target.value)}
              className="input"
              placeholder="https://example.com/avatar.jpg"
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="edit-banner" className="label">
                Шапка профиля
              </label>
              <span className="rounded-md border border-violet-400/25 bg-violet-500/10 px-1.5 py-0.5 text-[9px] font-bold tracking-wide text-violet-300">
                PRO
              </span>
            </div>
            {profile.is_pro ? (
              <>
                <input
                  id="edit-banner"
                  type="url"
                  value={bannerUrl}
                  onChange={(event) => setBannerUrl(event.target.value)}
                  className="input mt-1.5"
                  placeholder="https://example.com/banner.jpg"
                />
                <p className="mt-1 text-[10px] text-slate-600">
                  Широкая картинка, например 1600×400. Оставь пустым для стандартной шапки.
                </p>
              </>
            ) : (
              <div className="mt-1.5 rounded-xl border border-line-soft bg-ink/40 px-3.5 py-3 text-xs text-slate-500">
                {profile.banner_url ? (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span>У тебя осталась шапка, оформленная в PRO.</span>
                    <button
                      type="button"
                      onClick={() => setBannerUrl('')}
                      className="font-semibold text-violet-300 transition hover:text-violet-200"
                    >
                      Вернуть стандартную
                    </button>
                  </div>
                ) : (
                  'Своя шапка доступна с PRO. Текущая стандартная шапка уже применена.'
                )}
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between gap-3">
              <label className="label">Значки у никнейма</label>
              <span className="text-[10px] text-slate-600">{selectedBadges.length}/3</span>
            </div>
            {achievements.some((achievement) => achievement.unlocked) ? (
              <div className="mt-1.5 grid gap-1.5 sm:grid-cols-2">
                {achievements
                  .filter((achievement) => achievement.unlocked)
                  .map((achievement) => {
                    const meta = getAchievementTitle(achievement, profile.is_pro)
                    const Icon = achievement.icon
                    const selected = selectedBadges.includes(achievement.id)
                    return (
                      <button
                        key={achievement.id}
                        type="button"
                        onClick={() => toggleBadge(achievement.id)}
                        className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-[11px] transition ${
                          selected
                            ? 'border-violet-400/40 bg-violet-500/10 text-white'
                            : 'border-line-soft text-slate-400 hover:border-slate-500/40'
                        }`}
                      >
                        <span
                          className={`grid size-5 shrink-0 place-items-center rounded-full text-[8px] font-black ${achievement.tone}`}
                        >
                          {Icon ? <Icon size={11} /> : '18+'}
                        </span>
                        <span className="truncate">{meta.title}</span>
                      </button>
                    )
                  })}
              </div>
            ) : (
              <p className="mt-1.5 text-[11px] text-slate-600">
                Пока нет достижений. Они появятся здесь после первых действий.
              </p>
            )}
          </div>

          {profileError && (
            <p className="rounded-xl border border-red-400/20 bg-red-400/[0.07] px-3.5 py-3 text-sm text-red-300">
              {profileError}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 border-t border-line pt-4 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setEditOpen(false)} className="btn-ghost">
              Отмена
            </button>
            <button type="submit" disabled={profileSaving} className="btn-primary">
              <Edit3 size={15} />
              {profileSaving ? 'Сохраняем…' : 'Сохранить'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Новый топ"
        description="Выбери тайтлы и расставь их по порядку. Позиции можно менять стрелками."
        size="lg"
      >
        <TopListForm
          userId={profile.id}
          onCancel={() => setCreateOpen(false)}
          onCreated={(list) => {
            setTopLists((current) => [list, ...current])
            setCreateOpen(false)
            switchTab('tops')
          }}
        />
      </Modal>
    </div>
  )
}

function GamepadIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M6 11h4M8 9v4M15 12h.01M18 10h.01" />
      <path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5Z" />
    </svg>
  )
}
