import { Sparkles } from 'lucide-react'
import { getRank } from '../lib/ranks'

export function RankBadge({
  points,
  showPoints = false,
  className = '',
}: {
  points: number
  showPoints?: boolean
  className?: string
}) {
  const rank = getRank(points)
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold tracking-wide ${rank.chip} ${className}`}
      title={`${rank.name}: ${rank.tagline}`}
    >
      <Sparkles size={12} />
      {rank.name}
      {showPoints && <span className="opacity-60">· {points}</span>}
    </span>
  )
}
