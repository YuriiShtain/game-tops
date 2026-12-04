import { Crown } from 'lucide-react'

export function ProBadge({ label = 'PRO' }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-violet-400/30 bg-violet-500/10 px-1.5 py-0.5 text-[9px] font-bold tracking-wide text-violet-300">
      <Crown size={9} />
      {label}
    </span>
  )
}
