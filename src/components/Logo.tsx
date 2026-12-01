import { Gamepad2 } from 'lucide-react'
import { Link } from 'react-router-dom'

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      to="/"
      className="group inline-flex items-center gap-2.5"
      aria-label="GameTops — на главную"
    >
      <span className="grid size-9 place-items-center rounded-xl bg-acid text-ink shadow-[0_8px_24px_-10px_rgba(199,244,100,0.8)] transition group-hover:rotate-6">
        <Gamepad2 size={21} strokeWidth={2.4} />
      </span>
      {!compact && (
        <span className="font-display text-[19px] leading-none font-black tracking-[-0.02em] text-white">
          GAME<span className="text-acid">TOPS</span>
        </span>
      )}
    </Link>
  )
}
