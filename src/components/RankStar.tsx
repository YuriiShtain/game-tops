import { Star } from 'lucide-react'
import { getRank } from '../lib/ranks'

const sizes = {
  sm: 12,
  md: 14,
  lg: 18,
  xl: 24,
}

export function RankStar({
  points,
  size = 'md',
  className = '',
}: {
  points: number
  size?: keyof typeof sizes
  className?: string
}) {
  const rank = getRank(points)
  const iconSize = sizes[size]

  return (
    <span
      className={`pointer-events-none absolute z-20 grid place-items-center rounded-full bg-ink/95 ${className}`}
      style={{
        width: iconSize + 6,
        height: iconSize + 6,
        top: size === 'xl' ? -3 : -2,
        left: size === 'xl' ? -3 : -2,
        boxShadow: `0 0 10px ${rank.starGlow}`,
      }}
      title={`Ранг ${rank.level}: ${rank.name}`}
      aria-label={`Ранг ${rank.level}: ${rank.name}`}
      role="img"
    >
      <Star
        size={iconSize}
        fill={rank.starColor}
        color={rank.starStroke}
        strokeWidth={rank.level === 9 ? 2.4 : 1.6}
        aria-hidden="true"
      />
    </span>
  )
}
