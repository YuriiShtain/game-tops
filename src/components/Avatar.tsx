import { initials } from '../lib/format'
import { RankStar } from './RankStar'

const sizes = {
  sm: 'size-8 text-[11px]',
  md: 'size-10 text-sm',
  lg: 'size-16 text-xl',
  xl: 'size-24 text-3xl',
}

export function Avatar({
  name,
  src,
  size = 'md',
  rankPoints,
  className = '',
}: {
  name: string
  src?: string | null
  size?: keyof typeof sizes
  rankPoints?: number
  className?: string
}) {
  return (
    <span className="relative inline-flex shrink-0 align-middle">
      <span
        className={`relative inline-grid place-items-center overflow-hidden rounded-full border border-white/10 bg-gradient-to-br from-[#25344a] to-[#111927] font-bold text-slate-200 ${sizes[size]} ${className}`}
        aria-hidden={Boolean(src)}
      >
        <span>{initials(name) || 'GT'}</span>
        {src && (
          <img
            src={src}
            alt={name}
            loading="lazy"
            className="absolute inset-0 size-full rounded-full object-cover"
            onError={(event) => {
              event.currentTarget.style.display = 'none'
            }}
          />
        )}
      </span>
      {rankPoints !== undefined && <RankStar points={rankPoints} size={size} />}
    </span>
  )
}
