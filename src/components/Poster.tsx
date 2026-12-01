import { Gamepad2 } from 'lucide-react'
import { useEffect, useState } from 'react'

const gradients = [
  'from-[#2a1a4a] via-[#121a2a] to-[#090d14]',
  'from-[#12343b] via-[#101b22] to-[#080c12]',
  'from-[#3b1c1c] via-[#1d1414] to-[#0b0909]',
  'from-[#1d2f17] via-[#121b10] to-[#080c08]',
  'from-[#3a2a11] via-[#201a0f] to-[#0c0a07]',
]

function hash(value: string): number {
  let result = 0
  for (let i = 0; i < value.length; i += 1) {
    result = (result * 31 + value.charCodeAt(i)) >>> 0
  }
  return result
}

export function Poster({
  src,
  title,
  className = '',
  eager = false,
}: {
  src?: string | null
  title: string
  className?: string
  eager?: boolean
}) {
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
  }, [src])

  const gradient = gradients[hash(title) % gradients.length]

  return (
    <div className={`relative isolate overflow-hidden bg-panel ${className}`}>
      <div
        className={`absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-br ${gradient}`}
        aria-hidden="true"
      >
        <span className="font-display text-6xl font-black text-white/10">
          {title.slice(0, 1).toUpperCase()}
        </span>
        <Gamepad2 size={28} className="text-white/15" />
      </div>
      {src && !failed && (
        <img
          src={src}
          alt={`Постер игры ${title}`}
          loading={eager ? 'eager' : 'lazy'}
          className="relative size-full object-cover transition duration-500 group-hover:scale-[1.04]"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  )
}
