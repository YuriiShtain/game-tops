import {
  Award,
  Eye,
  Film,
  Flame,
  Gamepad2,
  HandFist,
  Rabbit,
  Watch,
  type LucideIcon,
} from 'lucide-react'

interface BadgeMeta {
  title: string
  icon: LucideIcon | null
  tone: string
}

const BADGES: Record<string, BadgeMeta> = {
  'first-rating': { title: 'Первая оценка', icon: Award, tone: 'bg-acid text-ink' },
  'first-comment': { title: 'Есть что сказать', icon: Award, tone: 'bg-acid text-ink' },
  collector: { title: 'Коллекционер', icon: Award, tone: 'bg-acid text-ink' },
  'top-author': { title: 'Автор топов', icon: Award, tone: 'bg-acid text-ink' },
  critic: { title: 'Критик', icon: Watch, tone: 'bg-slate-200 text-ink' },
  'real-critic': {
    title: 'Реальный критик',
    icon: Watch,
    tone: 'bg-black text-amber-300 ring-1 ring-amber-300/70',
  },
  noticed: { title: 'Вас заметили', icon: Eye, tone: 'bg-black text-white' },
  appraiser: { title: 'Ценитель', icon: HandFist, tone: 'bg-slate-300 text-ink' },
  'honorary-appraiser': {
    title: 'Почётный ценитель',
    icon: HandFist,
    tone: 'bg-black text-amber-300 ring-1 ring-amber-300/70',
  },
  'noticed-again': { title: 'Вас снова заметили', icon: Eye, tone: 'bg-black text-amber-300' },
  'anime-top': { title: 'Че пацаны, аниме?', icon: Flame, tone: 'bg-red-600 text-white' },
  gamer: { title: 'Геймер', icon: Gamepad2, tone: 'bg-amber-700 text-white' },
  'movie-day': { title: 'Кинодень', icon: Film, tone: 'bg-sky-800 text-white' },
  'cartoon-world': {
    title: 'Мир мультфильмов',
    icon: Rabbit,
    tone: 'bg-violet-700 text-white',
  },
  adult: { title: '18+', icon: null, tone: 'bg-black text-red-400 ring-1 ring-red-400/60' },
}

export function UserBadges({ ids }: { ids: string[] | null | undefined }) {
  const selected = (ids ?? []).slice(0, 3).filter((id) => BADGES[id])
  if (selected.length === 0) return null

  return (
    <span className="inline-flex items-center gap-1 align-middle">
      {selected.map((id) => {
        const badge = BADGES[id]
        const Icon = badge.icon
        return (
          <span
            key={id}
            title={`Достижение: ${badge.title}`}
            className={`grid size-5 place-items-center rounded-full text-[8px] font-black ${badge.tone}`}
          >
            {Icon ? <Icon size={11} /> : '18+'}
          </span>
        )
      })}
    </span>
  )
}
