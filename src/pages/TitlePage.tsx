import {
  ArrowLeft,
  Calendar,
  Check,
  Gamepad2,
  LockKeyhole,
  MessageSquare,
  Send,
  Share2,
  Star,
  ThumbsUp,
  UserRound,
} from 'lucide-react'
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Avatar } from '../components/Avatar'
import { EmptyState } from '../components/EmptyState'
import { PageLoader } from '../components/PageLoader'
import { Poster } from '../components/Poster'
import { useAuth } from '../hooks/useAuth'
import { api } from '../lib/api'
import { CATEGORY_META, categoryPath } from '../lib/categories'
import { formatDate, formatScore, pluralize } from '../lib/format'
import type { Rating, RatingReply, RatingWithProfile, Title } from '../lib/types'
import { useToastStore } from '../store/toastStore'

function scoreTone(score: number): string {
  if (score >= 9) return 'text-acid'
  if (score >= 7.5) return 'text-lime-300'
  if (score >= 6) return 'text-amber-300'
  return 'text-red-400'
}

function scoreLabel(score: number): string {
  if (score >= 9.5) return 'Шедевр'
  if (score >= 8.5) return 'Отлично'
  if (score >= 7) return 'Хорошо'
  if (score >= 5) return 'Средне'
  return 'Слабо'
}

export function TitlePage() {
  const { id } = useParams()
  const titleId = Number(id)
  const { user, profile, refreshProfile } = useAuth()
  const pushToast = useToastStore((state) => state.push)

  const [game, setGame] = useState<Title | null>(null)
  const [ratings, setRatings] = useState<RatingWithProfile[]>([])
  const [replies, setReplies] = useState<RatingReply[]>([])
  const [myRating, setMyRating] = useState<Rating | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [score, setScore] = useState(8)
  const [comment, setComment] = useState('')
  const [saving, setSaving] = useState(false)
  const [replyingTo, setReplyingTo] = useState<number | null>(null)
  const [replyBody, setReplyBody] = useState('')
  const [replySaving, setReplySaving] = useState(false)

  useEffect(() => {
    if (!Number.isFinite(titleId)) {
      setLoading(false)
      setError('Некорректный адрес игры.')
      return
    }
    let cancelled = false
    setLoading(true)
    setError(null)

    const requests: [
      Promise<Title | null>,
      Promise<RatingWithProfile[]>,
      Promise<Rating | null>,
      Promise<RatingReply[]>,
    ] = [
      api.getTitleById(titleId),
      api.getTitleRatings(titleId),
      user ? api.getMyRating(titleId, user.id) : Promise.resolve(null),
      api.getRepliesForTitle(titleId).catch(() => []),
    ]

    Promise.all(requests)
      .then(([title, titleRatings, ownRating, titleReplies]) => {
        if (cancelled) return
        setGame(title)
        setRatings(titleRatings)
        setMyRating(ownRating)
        setReplies(titleReplies)
      })
      .catch((reason: unknown) => {
        if (cancelled) return
        setError(reason instanceof Error ? reason.message : 'Не удалось открыть игру.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [titleId, user])

  useEffect(() => {
    if (!myRating) {
      setScore(8)
      setComment('')
      return
    }
    setScore(myRating.score)
    setComment(myRating.comment ?? '')
  }, [myRating])

  const distribution = useMemo(() => {
    const counts = Array.from({ length: 10 }, (_, index) => {
      const value = 10 - index
      return {
        value,
        count: ratings.filter((rating) => rating.score === value).length,
      }
    })
    const max = Math.max(1, ...counts.map((item) => item.count))
    return { counts, max }
  }, [ratings])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!user) return
    setSaving(true)
    try {
      const saved = await api.saveRating({
        userId: user.id,
        titleId,
        score,
        comment,
      })
      const [freshTitle, freshRatings] = await Promise.all([
        api.getTitleById(titleId),
        api.getTitleRatings(titleId),
      ])
      setMyRating(saved)
      setGame(freshTitle)
      setRatings(freshRatings)
      await refreshProfile()
      pushToast(myRating ? 'Оценка обновлена' : 'Оценка сохранена')
    } catch (reason) {
      pushToast(
        reason instanceof Error ? reason.message : 'Не удалось сохранить оценку.',
        'error',
      )
    } finally {
      setSaving(false)
    }
  }

  const repliesByRating = useMemo(() => {
    const grouped = new Map<number, RatingReply[]>()
    for (const reply of replies) {
      const current = grouped.get(reply.rating_id) ?? []
      current.push(reply)
      grouped.set(reply.rating_id, current)
    }
    return grouped
  }, [replies])

  async function handleReply(ratingId: number) {
    if (!user) return
    setReplySaving(true)
    try {
      const reply = await api.addReply(ratingId, replyBody)
      setReplies((current) => [...current, reply])
      setReplyBody('')
      setReplyingTo(null)
      pushToast('Ответ добавлен')
    } catch (reason) {
      pushToast(reason instanceof Error ? reason.message : 'Не удалось ответить.', 'error')
    } finally {
      setReplySaving(false)
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      pushToast('Ссылка на игру скопирована', 'info')
    } catch {
      pushToast('Не удалось скопировать ссылку', 'error')
    }
  }

  if (loading) return <PageLoader label="Открываем игру" />

  if (error || !game) {
    return (
      <div className="container-page py-16">
        <EmptyState
          title="Тайтл не найден"
          description={error ?? 'Возможно, он ещё не попал в каталог или ссылка устарела.'}
          action={
            <Link to="/catalog" className="btn-primary">
              <ArrowLeft size={15} />
              Вернуться в каталог
            </Link>
          }
        />
      </div>
    )
  }

  const platforms = (game.platform ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
  const genres = (game.genres ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
  const category = CATEGORY_META[game.category] ?? CATEGORY_META.game
  const hasRatings = game.ratings_count > 0
  const averageTone = hasRatings ? scoreTone(game.average_score) : 'text-slate-500'
  const verdict = hasRatings ? scoreLabel(game.average_score) : 'Пока без оценок'

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[560px] overflow-hidden">
        <div className="absolute inset-0 opacity-[0.16] blur-3xl">
          <Poster src={game.poster_url} title={game.title} className="size-full scale-110" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-ink/20 via-ink/80 to-ink" />
      </div>

      <div className="container-page relative pt-8 lg:pt-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to={categoryPath(game.category)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-white"
          >
            <ArrowLeft size={14} />
            {category.label}
          </Link>
          <button type="button" onClick={copyLink} className="btn-ghost px-3 py-1.5 text-xs">
            <Share2 size={14} />
            Поделиться
          </button>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[300px_1fr] xl:grid-cols-[330px_1fr]">
          <aside className="mx-auto w-full max-w-[330px] lg:sticky lg:top-24 lg:mx-0 lg:self-start">
            <Poster
              src={game.poster_url}
              title={game.title}
              eager
              className="aspect-[2/3] w-full rounded-2xl border border-white/10 shadow-[0_40px_100px_-30px_rgba(0,0,0,0.95)]"
            />

            <div className="mt-4 grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-line bg-panel/70 p-3.5 text-center">
                <div className="flex items-center justify-center gap-1.5 font-display text-2xl font-black text-white">
                  <Star size={16} className="fill-acid text-acid" />
                  {formatScore(hasRatings ? game.average_score : null)}
                </div>
                <p className="mt-1 text-[10px] tracking-wide text-slate-500 uppercase">
                  средний балл
                </p>
              </div>
              <div className="rounded-xl border border-line bg-panel/70 p-3.5 text-center">
                <div className="font-display text-2xl font-black text-white">
                  {game.ratings_count}
                </div>
                <p className="mt-1 text-[10px] tracking-wide text-slate-500 uppercase">
                  {pluralize(game.ratings_count, ['оценка', 'оценки', 'оценок'])}
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-line bg-panel/70 p-4">
              <p className="text-[10px] font-bold tracking-[0.16em] text-slate-500 uppercase">
                {game.category === 'game' ? 'Платформы' : 'Жанры'}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {(game.category === 'game' ? platforms : genres).length > 0 ? (
                  (game.category === 'game' ? platforms : genres).map((item) => (
                    <span key={item} className="chip">
                      <Gamepad2 size={11} className="text-acid" />
                      {item}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-500">Не указаны</span>
                )}
              </div>
            </div>
          </aside>

          <div className="min-w-0">
            <p className="eyebrow">
              <Calendar size={13} />
              {category.singular} · {game.year ?? 'год неизвестен'} · {verdict}
            </p>
            <h1 className="mt-4 font-display text-4xl leading-[0.95] font-black tracking-[-0.035em] text-white sm:text-5xl xl:text-6xl">
              {game.title}
            </h1>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <div className={`flex items-baseline gap-1.5 ${averageTone}`}>
                <span className="font-display text-3xl font-black">
                  {formatScore(hasRatings ? game.average_score : null)}
                </span>
                <span className="text-xs text-slate-500">/ 10</span>
              </div>
              <span className="h-4 w-px bg-line" />
              <span className="text-sm text-slate-400">
                {game.ratings_count}{' '}
                {pluralize(game.ratings_count, ['оценка', 'оценки', 'оценок'])} от сообщества
              </span>
              {myRating && (
                <span className="inline-flex items-center gap-1 rounded-full border border-lime-300/20 bg-lime-300/[0.07] px-2.5 py-1 text-[11px] font-semibold text-lime-200">
                  <Check size={12} />
                  Ты оценил на {myRating.score}
                </span>
              )}
            </div>

            <p className="mt-6 max-w-3xl text-[15px] leading-relaxed text-slate-300/90">
              {game.description ||
                'Описание пока не добавлено. Ты можешь стать первым, кто оценит игру и объяснит, почему она стоит внимания.'}
            </p>

            <div className="mt-10 grid gap-8 xl:grid-cols-[1fr_360px]">
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-2xl font-black text-white">
                    Оценки и рецензии
                  </h2>
                  <span className="text-xs text-slate-500">
                    {ratings.length} {pluralize(ratings.length, ['запись', 'записи', 'записей'])}
                  </span>
                </div>

                <div className="mt-5 space-y-3">
                  {ratings.length === 0 ? (
                    <div className="panel px-5 py-10 text-center">
                      <MessageSquare size={24} className="mx-auto text-slate-600" />
                      <p className="mt-3 text-sm font-semibold text-white">Пока тихо</p>
                      <p className="mt-1 text-xs text-muted">
                        Стань первым, кто оценит эту игру.
                      </p>
                    </div>
                  ) : (
                    ratings.map((rating) => (
                      <article
                        key={rating.id}
                        className={`panel p-4 sm:p-5 ${
                          rating.user_id === user?.id ? 'border-lime-300/20' : ''
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <Avatar
                            name={rating.profile?.username ?? 'Игрок'}
                            src={rating.profile?.avatar_url}
                            rankPoints={rating.profile?.rank_points}
                            size="md"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-sm font-semibold text-white">
                                {rating.profile?.username ?? 'Игрок'}
                              </p>
                              {rating.user_id === user?.id && (
                                <span className="rounded-full bg-lime-300/10 px-2 py-0.5 text-[9px] font-bold tracking-wide text-lime-200 uppercase">
                                  это ты
                                </span>
                              )}
                              <span className="text-[11px] text-slate-600">
                                {formatDate(rating.created_at)}
                              </span>
                            </div>
                            {rating.comment ? (
                              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                                {rating.comment}
                              </p>
                            ) : (
                              <p className="mt-2 text-xs text-slate-600">Без комментария</p>
                            )}

                            {(repliesByRating.get(rating.id)?.length ?? 0) > 0 && (
                              <div className="mt-3 space-y-2 border-l-2 border-violet-400/20 pl-3">
                                {repliesByRating.get(rating.id)?.map((reply) => (
                                  <div key={reply.id} className="flex items-start gap-2">
                                    <Avatar
                                      name={reply.profile?.username ?? 'Игрок'}
                                      src={reply.profile?.avatar_url}
                                      rankPoints={reply.profile?.rank_points}
                                      size="sm"
                                    />
                                    <div className="min-w-0 flex-1">
                                      <p className="text-[11px] font-semibold text-slate-300">
                                        {reply.profile?.username ?? 'Игрок'}
                                        <span className="ml-2 font-normal text-slate-600">
                                          {formatDate(reply.created_at)}
                                        </span>
                                      </p>
                                      <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
                                        {reply.body}
                                      </p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}

                            {user && rating.user_id !== user.id && !profile?.is_blocked && (
                              <div className="mt-2">
                                {replyingTo === rating.id ? (
                                  <div className="rounded-xl border border-violet-400/20 bg-violet-500/[0.04] p-2.5">
                                    <textarea
                                      value={replyBody}
                                      onChange={(event) => setReplyBody(event.target.value)}
                                      maxLength={600}
                                      rows={2}
                                      autoFocus
                                      className="input resize-none border-0 bg-transparent px-1 py-1 text-xs"
                                      placeholder="Ответь на отзыв…"
                                    />
                                    <div className="mt-1 flex items-center justify-between">
                                      <span className="text-[10px] text-slate-600">
                                        {replyBody.length}/600
                                      </span>
                                      <div className="flex gap-2">
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setReplyingTo(null)
                                            setReplyBody('')
                                          }}
                                          className="text-[11px] text-slate-500 hover:text-white"
                                        >
                                          Отмена
                                        </button>
                                        <button
                                          type="button"
                                          disabled={replySaving || !replyBody.trim()}
                                          onClick={() => void handleReply(rating.id)}
                                          className="inline-flex items-center gap-1 rounded-lg bg-violet-500 px-2.5 py-1.5 text-[11px] font-semibold text-white disabled:opacity-40"
                                        >
                                          <Send size={11} />
                                          {replySaving ? 'Отправка…' : 'Отправить'}
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setReplyingTo(rating.id)
                                      setReplyBody('')
                                    }}
                                    className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 transition hover:text-violet-300"
                                  >
                                    <MessageSquare size={12} />
                                    Ответить
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                          <div
                            className={`grid size-11 shrink-0 place-items-center rounded-xl border border-line bg-ink/60 font-display text-lg font-black ${scoreTone(rating.score)}`}
                          >
                            {rating.score}
                          </div>
                        </div>
                      </article>
                    ))
                  )}
                </div>
              </div>

              <div className="space-y-4 xl:sticky xl:top-24 xl:self-start">
                {user && profile?.is_blocked ? (
                  <div className="panel border-red-400/20 p-5">
                    <span className="grid size-10 place-items-center rounded-xl border border-red-400/20 bg-red-400/10 text-red-300">
                      <LockKeyhole size={18} />
                    </span>
                    <h3 className="mt-4 font-display text-lg font-bold text-white">
                      Аккаунт заблокирован
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      Оценки и комментарии временно недоступны. Если это ошибка,
                      свяжись с администратором сообщества.
                    </p>
                  </div>
                ) : user ? (
                  <form onSubmit={handleSubmit} className="panel p-5">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-lg font-bold text-white">
                        {myRating ? 'Твоя оценка' : `Оцени ${category.singular.toLowerCase()}`}
                      </h3>
                      <span className="rounded-md border border-line bg-panel-2 px-2 py-1 text-[10px] font-semibold text-slate-400">
                        {profile?.username}
                      </span>
                    </div>

                    <div className="mt-6 text-center">
                      <span
                        className={`font-display text-6xl font-black ${scoreTone(score)}`}
                      >
                        {score}
                      </span>
                      <span className="text-sm text-slate-500"> / 10</span>
                      <p className="mt-1 text-xs font-semibold text-slate-400">{scoreLabel(score)}</p>
                    </div>

                    <input
                      type="range"
                      min={1}
                      max={10}
                      step={1}
                      value={score}
                      onChange={(event) => setScore(Number(event.target.value))}
                      className="score-range mt-5"
                      aria-label="Оценка от 1 до 10"
                    />
                    <div className="mt-1.5 flex justify-between text-[9px] text-slate-600">
                      <span>1</span>
                      <span>5</span>
                      <span>10</span>
                    </div>

                    <label htmlFor="comment" className="label mt-5">
                      Комментарий <span className="text-slate-600 normal-case">(необязательно)</span>
                    </label>
                    <textarea
                      id="comment"
                      value={comment}
                      onChange={(event) => setComment(event.target.value)}
                      maxLength={600}
                      rows={4}
                      className="input resize-none"
                      placeholder="Что понравилось или не зашло? Пара честных предложений."
                    />
                    <div className="mt-1 text-right text-[10px] text-slate-600">
                      {comment.length}/600
                    </div>

                    <button type="submit" disabled={saving} className="btn-primary mt-4 w-full">
                      {saving ? 'Сохраняем…' : myRating ? 'Обновить оценку' : 'Сохранить оценку'}
                    </button>
                    {myRating && (
                      <p className="mt-3 text-center text-[11px] text-slate-500">
                        Оценка уже в профиле. Можно изменить в любой момент.
                      </p>
                    )}
                  </form>
                ) : (
                  <div className="panel p-5">
                    <span className="grid size-10 place-items-center rounded-xl border border-line bg-panel-2 text-slate-500">
                      <LockKeyhole size={18} />
                    </span>
                    <h3 className="mt-4 font-display text-lg font-bold text-white">
                      Хочешь поставить оценку?
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      Войди в аккаунт, чтобы сохранить оценку, комментарий и ранг.
                    </p>
                    <Link
                      to="/login"
                      state={{ from: `/titles/${game.id}` }}
                      className="btn-primary mt-4 w-full"
                    >
                      <UserRound size={16} />
                      Войти
                    </Link>
                  </div>
                )}

                <div className="panel p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-bold text-white">
                      Распределение
                    </h3>
                    <span className="flex items-center gap-1 text-[11px] text-slate-500">
                      <ThumbsUp size={11} />
                      {ratings.length}
                    </span>
                  </div>
                  <div className="mt-4 space-y-1.5">
                    {distribution.counts.map((item) => (
                      <div key={item.value} className="flex items-center gap-2 text-[10px]">
                        <span className="w-3 text-right text-slate-500">{item.value}</span>
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line-soft">
                          <div
                            className="h-full rounded-full bg-acid/70"
                            style={{ width: `${(item.count / distribution.max) * 100}%` }}
                          />
                        </div>
                        <span className="w-4 text-slate-600">{item.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
