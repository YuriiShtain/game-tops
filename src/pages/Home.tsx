import {
  ArrowRight,
  BookmarkPlus,
  Clapperboard,
  Film,
  Gamepad2,
  ListPlus,
  MessageSquare,
  Sparkles,
  Star,
  TrendingUp,
  Trophy,
  Tv,
  Users,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { GameCard } from '../components/GameCard'
import { Poster } from '../components/Poster'
import { RandomUsers } from '../components/RandomUsers'
import { TopListCard } from '../components/TopListCard'
import { useAuth } from '../hooks/useAuth'
import { api } from '../lib/api'
import { CATEGORY_META } from '../lib/categories'
import { formatScore, pluralize } from '../lib/format'
import type { CommunityStats, Title, TopListWithItems } from '../lib/types'

function Counter({ value }: { value: number }) {
  return <>{new Intl.NumberFormat('ru-RU').format(value)}</>
}

export function Home() {
  const { user } = useAuth()
  const [featured, setFeatured] = useState<Title[]>([])
  const [lists, setLists] = useState<TopListWithItems[]>([])
  const [stats, setStats] = useState<CommunityStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    Promise.all([
      api.getFeaturedTitles(8),
      api.getPublicTopLists(3),
      api.getCommunityStats(),
    ])
      .then(([titles, topLists, communityStats]) => {
        if (cancelled) return
        setFeatured(titles)
        setLists(topLists)
        setStats(communityStats)
      })
      .catch((reason: unknown) => {
        if (!cancelled) {
          setError(reason instanceof Error ? reason.message : 'Не удалось загрузить данные.')
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const heroGame = featured[0]
  const sideLeft = featured[1]
  const sideRight = featured[2]
  const hasRatedFeatured = featured.some((game) => game.ratings_count > 0)

  const categoryCards = [
    {
      category: 'game' as const,
      icon: Gamepad2,
      count: stats?.games ?? 0,
      hint: 'От инди до AAA',
    },
    {
      category: 'movie' as const,
      icon: Film,
      count: stats?.movies ?? 0,
      hint: 'Кино, которое обсуждают',
    },
    {
      category: 'series' as const,
      icon: Tv,
      count: stats?.series ?? 0,
      hint: 'Истории длиннее вечера',
    },
    {
      category: 'anime' as const,
      icon: Sparkles,
      count: stats?.anime ?? 0,
      hint: 'Все жанры и эпохи',
    },
    {
      category: 'animation' as const,
      icon: Clapperboard,
      count: stats?.animations ?? 0,
      hint: 'Полнометражная анимация',
    },
  ]

  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_600px_at_70%_0%,rgba(139,92,246,0.2),transparent_65%),radial-gradient(700px_450px_at_10%_30%,rgba(199,244,100,0.07),transparent_60%)]" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] [background-size:64px_64px] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]" />

        <div className="container-page relative grid gap-12 pt-12 pb-16 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:pt-20 lg:pb-24">
          <div className="animate-fade-up">
            <div className="flex flex-wrap items-center gap-2">
              <span className="eyebrow">
                <span className="size-1.5 rounded-full bg-acid shadow-[0_0_10px_#c7f464]" />
                Медиа-социальная сеть
              </span>
              <span className="text-[11px] text-slate-600">/</span>
              <span className="text-[11px] font-medium text-slate-500">без алгоритмов и рекламы</span>
            </div>

            <h1 className="mt-7 font-display text-[52px] leading-[0.9] font-black tracking-[-0.045em] text-white sm:text-6xl lg:text-[76px]">
              СОБИРАЙ.
              <br />
              ОЦЕНИВАЙ.
              <br />
              <span className="text-acid">СПОРЬ.</span>
            </h1>

            <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-slate-400">
              GameTops — это каталог игр, фильмов, сериалов и аниме, где ценятся
              не метакритики, а твой опыт. Ставь оценки, пиши мысли и собирай
              топы, которые говорят о тебе больше, чем аватарка.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/catalog" className="btn-primary px-5 py-3">
                <Gamepad2 size={18} />
                Открыть каталог
                <ArrowRight size={16} />
              </Link>
              <Link
                to={user ? '/profile?tab=tops' : '/login?mode=register'}
                className="btn-secondary px-5 py-3"
              >
                <ListPlus size={18} />
                {user ? 'Собрать топ' : 'Создать профиль'}
              </Link>
            </div>

            <div className="mt-10 grid max-w-xl grid-cols-3 gap-3 border-t border-white/[0.07] pt-6">
              <div>
                <p className="font-display text-2xl font-black text-white">
                  <Counter value={stats?.titles ?? 0} />
                </p>
                <p className="mt-1 text-[11px] tracking-wide text-slate-500 uppercase">
                  тайтлов в базе
                </p>
              </div>
              <div>
                <p className="font-display text-2xl font-black text-white">
                  <Counter value={stats?.ratings ?? 0} />
                </p>
                <p className="mt-1 text-[11px] tracking-wide text-slate-500 uppercase">оценок</p>
              </div>
              <div>
                <p className="font-display text-2xl font-black text-white">
                  <Counter value={stats?.topLists ?? 0} />
                </p>
                <p className="mt-1 text-[11px] tracking-wide text-slate-500 uppercase">
                  {pluralize(stats?.topLists ?? 0, ['топ', 'топа', 'топов'])}
                </p>
              </div>
            </div>
          </div>

          <div className="relative mx-auto h-[370px] w-full max-w-[500px] animate-fade-up [animation-delay:120ms] sm:h-[500px]">
            <div className="absolute top-5 left-1/2 z-20 w-[62%] max-w-[225px] -translate-x-1/2 rotate-[-2deg] transition duration-500 hover:rotate-0 hover:scale-[1.02] sm:top-6 sm:w-[54%] sm:max-w-none">
              <Poster
                src={heroGame?.poster_url ?? '/posters/elden-ring.svg'}
                title={heroGame?.title ?? 'Elden Ring'}
                className="aspect-[2/3] rounded-2xl border border-white/10 shadow-[0_40px_100px_-25px_rgba(0,0,0,0.95)]"
                eager
              />
              <div className="absolute inset-x-0 bottom-0 rounded-b-2xl bg-gradient-to-t from-black/95 via-black/65 to-transparent p-4 pt-14">
                <p className="line-clamp-1 text-sm font-bold text-white">
                  {heroGame?.title ?? 'Elden Ring'}
                </p>
                <div className="mt-1 flex items-center justify-between text-[11px] text-slate-400">
                  <span>{heroGame?.year ?? 2022}</span>
                  <span className="flex items-center gap-1 font-bold text-acid">
                    <Star size={11} className="fill-acid" />
                    {heroGame && heroGame.ratings_count > 0
                      ? formatScore(heroGame.average_score)
                      : 'NEW'}
                  </span>
                </div>
              </div>
            </div>

            <div className="absolute bottom-6 -left-7 z-10 hidden w-[31%] rotate-[-7deg] animate-float transition duration-500 hover:rotate-[-3deg] sm:block">
              <Poster
                src={sideLeft?.poster_url ?? '/posters/witcher-3.svg'}
                title={sideLeft?.title ?? 'The Witcher 3'}
                className="aspect-[2/3] rounded-xl border border-white/10 opacity-90 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)]"
              />
            </div>

            <div className="absolute -right-7 bottom-12 z-10 hidden w-[31%] rotate-[7deg] animate-float transition duration-500 [animation-delay:1.5s] hover:rotate-[3deg] sm:block">
              <Poster
                src={sideRight?.poster_url ?? '/posters/disco-elysium.svg'}
                title={sideRight?.title ?? 'Disco Elysium'}
                className="aspect-[2/3] rounded-xl border border-white/10 opacity-90 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)]"
              />
            </div>

            <div className="absolute top-2 right-0 z-30 flex items-center gap-2 rounded-xl border border-white/10 bg-[#0b1119]/90 px-3 py-2 text-xs shadow-xl backdrop-blur-md sm:top-0">
              <span className="grid size-7 place-items-center rounded-lg bg-acid text-ink">
                <TrendingUp size={14} />
              </span>
              <div>
                <p className="text-[9px] tracking-wide text-slate-500 uppercase">Сейчас в тренде</p>
                <p className="text-[11px] font-semibold text-white">
                  {hasRatedFeatured ? 'Топ оценок недели' : 'Свежее в каталоге'}
                </p>
              </div>
            </div>

            <div className="absolute bottom-0 left-1/2 z-30 hidden -translate-x-1/2 items-center gap-2 rounded-full border border-white/10 bg-[#0b1119]/90 px-4 py-2 text-[11px] whitespace-nowrap text-slate-300 shadow-xl backdrop-blur-md sm:flex">
              <Users size={13} className="text-acid" />
              Сообщество уже выбирает лучшее
            </div>
          </div>
        </div>

        <div className="border-y border-white/[0.06] bg-white/[0.015]">
          <div className="container-page flex flex-wrap items-center gap-x-8 gap-y-3 py-3.5 text-[10px] font-bold tracking-[0.2em] text-slate-600 uppercase">
            <span className="text-acid/70">RPG</span>
            <span>SOULSLIKE</span>
            <span>SHOOTER</span>
            <span>METROIDVANIA</span>
            <span>ROGUELIKE</span>
            <span>HORROR</span>
            <span>PLATFORMER</span>
            <span className="hidden sm:inline">CO-OP</span>
            <span className="ml-auto hidden items-center gap-1.5 text-slate-500 normal-case md:flex">
              <Sparkles size={12} className="text-violet-400" />
              Оценки от живых игроков
            </span>
          </div>
        </div>
      </section>

      <section className="container-page pt-12">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {categoryCards.map((item) => {
            const meta = CATEGORY_META[item.category]
            const Icon = item.icon
            return (
              <Link
                key={item.category}
                to={meta.path}
                className="group relative overflow-hidden rounded-2xl border border-line bg-panel/60 p-5 transition duration-300 hover:-translate-y-1 hover:border-slate-500/50"
              >
                <div className="absolute -top-8 -right-8 size-28 rounded-full bg-white/[0.03] blur-xl transition group-hover:bg-acid/10" />
                <span className="grid size-10 place-items-center rounded-xl border border-line bg-panel-2 text-acid">
                  <Icon size={19} />
                </span>
                <p className="mt-4 font-display text-xl font-bold text-white">{meta.label}</p>
                <p className="mt-1 text-xs text-muted">{item.hint}</p>
                <div className="mt-4 flex items-center justify-between border-t border-line-soft pt-3">
                  <span className="text-[11px] text-slate-500">
                    {item.count} {pluralize(item.count, ['тайтл', 'тайтла', 'тайтлов'])}
                  </span>
                  <ArrowRight size={14} className="text-slate-600 transition group-hover:text-acid" />
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      <RandomUsers />

      <section className="container-page py-16 lg:py-20">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">
              <TrendingUp size={13} />
              Выбор сообщества
            </p>
            <h2 className="mt-3 font-display text-3xl font-black text-white sm:text-4xl">
              Сейчас в тренде
            </h2>
            <p className="mt-2 text-sm text-muted">
              {hasRatedFeatured
                ? 'Тайтлы с самым высоким средним баллом.'
                : 'Новые тайтлы в каталоге.'}
            </p>
          </div>
          <Link
            to="/catalog"
            className="hidden items-center gap-1.5 text-sm font-semibold text-slate-400 transition hover:text-acid sm:flex"
          >
            Весь каталог <ArrowRight size={15} />
          </Link>
        </div>

        {error && (
          <p className="mt-6 rounded-xl border border-red-400/20 bg-red-400/[0.06] px-4 py-3 text-sm text-red-300">
            {error}
          </p>
        )}

        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:gap-4">
          {loading
            ? Array.from({ length: 8 }, (_, index) => (
                <div key={index} className="overflow-hidden rounded-2xl border border-line-soft bg-panel/55">
                  <div className="skeleton aspect-[2/3] rounded-none" />
                  <div className="space-y-2 p-3.5">
                    <div className="skeleton h-3.5 w-4/5" />
                    <div className="skeleton h-3 w-1/2" />
                  </div>
                </div>
              ))
            : featured.map((game, index) => <GameCard key={game.id} game={game} eager={index < 4} />)}
        </div>

        {!loading && !error && featured.length === 0 && (
          <div className="panel mt-8 flex flex-col items-center px-6 py-14 text-center">
            <span className="grid size-12 place-items-center rounded-xl border border-line bg-panel-2 text-slate-500">
              <Gamepad2 size={22} />
            </span>
            <h3 className="mt-4 font-display text-xl font-bold text-white">Каталог пока пуст</h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
              Тайтлы ещё не загружены. Загляни чуть позже — каталог наполняется.
            </p>
          </div>
        )}

        <div className="mt-8 sm:hidden">
          <Link to="/catalog" className="btn-secondary w-full">
            Весь каталог <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      <section className="container-page pb-16 lg:pb-20">
        <div className="relative overflow-hidden rounded-[28px] border border-line bg-panel/60 p-6 sm:p-10">
          <div className="pointer-events-none absolute top-0 right-0 size-96 translate-x-1/3 -translate-y-1/2 rounded-full bg-violet-500/10 blur-3xl" />
          <div className="relative">
            <p className="eyebrow">
              <BookmarkPlus size={13} />
              Как это работает
            </p>
            <div className="mt-3 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
              <h2 className="max-w-xl font-display text-3xl font-black text-white sm:text-4xl">
                Три шага до собственной медиа-полки
              </h2>
              <p className="max-w-sm text-sm leading-relaxed text-muted">
                Никаких сложных настроек. Только игры, фильмы, сериалы, аниме
                и люди, которым интересно то же, что и тебе.
              </p>
            </div>

            <div className="mt-8 grid gap-3 md:grid-cols-3">
              {[
                {
                  icon: Gamepad2,
                  number: '01',
                  title: 'Найди тайтл',
                  text: 'Игры, фильмы, сериалы и аниме — с поиском по названию, году и платформе.',
                },
                {
                  icon: MessageSquare,
                  number: '02',
                  title: 'Оцени и объясни',
                  text: 'Поставь оценку от 1 до 10 и оставь комментарий. Средний балл формирует сообщество.',
                },
                {
                  icon: Trophy,
                  number: '03',
                  title: 'Собери свой топ',
                  text: 'Расставь тайтлы по местам, сделай список публичным — и покажи сообществу свой вкус.',
                },
              ].map((step) => (
                <article
                  key={step.number}
                  className="group relative rounded-2xl border border-line-soft bg-ink/50 p-5 transition hover:border-slate-600/40"
                >
                  <div className="flex items-start justify-between">
                    <span className="grid size-10 place-items-center rounded-xl border border-line bg-panel-2 text-acid">
                      <step.icon size={19} />
                    </span>
                    <span className="font-display text-2xl font-black text-white/[0.08]">
                      {step.number}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-lg font-bold text-white">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{step.text}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container-page pb-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">
              <Trophy size={13} />
              Топы сообщества
            </p>
            <h2 className="mt-3 font-display text-3xl font-black text-white sm:text-4xl">
              Списки, которые стоит открыть
            </h2>
          </div>
          {user && (
            <Link
              to="/profile?tab=tops"
              className="hidden items-center gap-1.5 text-sm font-semibold text-slate-400 transition hover:text-acid sm:flex"
            >
              Мои топы <ArrowRight size={15} />
            </Link>
          )}
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {loading
            ? Array.from({ length: 3 }, (_, index) => (
                <div key={index} className="panel h-[310px] p-5">
                  <div className="skeleton h-8 w-8 rounded-full" />
                  <div className="mt-6 skeleton h-5 w-3/4" />
                  <div className="mt-3 skeleton h-3 w-full" />
                  <div className="mt-8 flex gap-2">
                    <div className="skeleton aspect-[2/3] w-1/5" />
                    <div className="skeleton aspect-[2/3] w-1/5" />
                    <div className="skeleton aspect-[2/3] w-1/5" />
                  </div>
                </div>
              ))
            : lists.map((list) => <TopListCard key={list.id} list={list} />)}
        </div>

        {!loading && lists.length === 0 && (
          <div className="panel mt-8 p-8 text-center text-sm text-muted">
            Публичных топов пока нет. Стань первым, кто соберёт свой.
          </div>
        )}
      </section>

      <section className="container-page py-16">
        <div className="relative overflow-hidden rounded-[28px] bg-acid px-6 py-10 text-ink sm:px-10">
          <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_20%_20%,#000_0.8px,transparent_1px)] [background-size:18px_18px]" />
          <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <p className="text-[11px] font-bold tracking-[0.2em] uppercase opacity-60">
                Бесплатно и без рекламы
              </p>
              <h2 className="mt-2 max-w-2xl font-display text-3xl leading-tight font-black sm:text-4xl">
                Начни собирать библиотеку, которая говорит за тебя.
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to={user ? '/catalog' : '/login?mode=register'}
                className="btn bg-ink px-5 py-3 text-white hover:bg-[#131b26]"
              >
                {user ? 'К каталогу' : 'Создать аккаунт'}
                <ArrowRight size={16} />
              </Link>
              <Link
                to="/catalog"
                className="btn border border-ink/20 bg-transparent px-5 py-3 text-ink hover:bg-ink/10"
              >
                Посмотреть игры
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
