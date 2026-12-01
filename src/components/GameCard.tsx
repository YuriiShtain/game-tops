import { Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CATEGORY_META } from '../lib/categories'
import { formatScore, pluralize } from '../lib/format'
import type { Title } from '../lib/types'
import { Poster } from './Poster'

export function GameCard({ game, eager = false }: { game: Title; eager?: boolean }) {
  const platforms = (game.platform ?? '')
    .split(',')
    .map((platform) => platform.trim())
    .filter(Boolean)
    .slice(0, 2)
  const category = CATEGORY_META[game.category] ?? CATEGORY_META.game

  return (
    <Link
      to={`/titles/${game.id}`}
      className="group relative block focus-visible:outline-none"
    >
      <article className="overflow-hidden rounded-2xl border border-line-soft bg-panel/55 transition duration-300 group-hover:-translate-y-1.5 group-hover:border-slate-600/50 group-hover:shadow-[0_28px_60px_-28px_rgba(0,0,0,0.95)]">
        <div className="relative aspect-[2/3] overflow-hidden">
          <Poster src={game.poster_url} title={game.title} eager={eager} className="size-full" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/80 to-transparent" />

          {game.category && game.category !== 'game' && (
            <span className="absolute top-2.5 left-2.5 rounded-md border border-white/10 bg-black/70 px-2 py-1 text-[9px] font-bold tracking-wide text-white/80 uppercase backdrop-blur-md">
              {category.singular}
            </span>
          )}

          <div className="absolute top-2.5 right-2.5 flex items-center gap-1 rounded-full border border-white/10 bg-black/70 px-2 py-1 text-[11px] font-bold text-white backdrop-blur-md">
            <Star size={11} className="fill-acid text-acid" />
            {game.ratings_count > 0 ? formatScore(game.average_score) : 'NEW'}
          </div>

          <div className="absolute bottom-3 left-3 flex flex-wrap gap-1.5">
            {platforms.map((platform) => (
              <span
                key={platform}
                className="rounded-md border border-white/10 bg-black/55 px-1.5 py-0.5 text-[9px] font-semibold tracking-wide text-white/75 backdrop-blur-sm"
              >
                {platform}
              </span>
            ))}
          </div>
        </div>

        <div className="p-3.5">
          <h3 className="line-clamp-2 min-h-[2.6em] text-[13px] leading-snug font-semibold text-slate-100 transition group-hover:text-acid">
            {game.title}
          </h3>
          <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-slate-500">
            <span>{game.year ?? 'Год неизвестен'}</span>
            <span>
              {game.ratings_count > 0
                ? `${game.ratings_count} ${pluralize(game.ratings_count, ['оценка', 'оценки', 'оценок'])}`
                : 'без оценок'}
            </span>
          </div>
        </div>
      </article>
    </Link>
  )
}

export function GameCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-line-soft bg-panel/55">
      <div className="skeleton aspect-[2/3] rounded-none" />
      <div className="space-y-2 p-3.5">
        <div className="skeleton h-3.5 w-4/5" />
        <div className="skeleton h-3 w-1/2" />
      </div>
    </div>
  )
}
