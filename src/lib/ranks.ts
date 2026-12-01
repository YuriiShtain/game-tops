export interface Rank {
  name: string
  min: number
  max: number | null
  tagline: string
  color: string
  chip: string
  bar: string
}

export const RANKS: Rank[] = [
  {
    name: 'Новичок',
    min: 0,
    max: 10,
    tagline: 'Первый шаг сделан',
    color: '#94a3b8',
    chip: 'border-slate-500/30 bg-slate-400/10 text-slate-300',
    bar: 'from-slate-400 to-slate-200',
  },
  {
    name: 'Критик',
    min: 11,
    max: 50,
    tagline: 'Вкус уже сформирован',
    color: '#38bdf8',
    chip: 'border-sky-400/30 bg-sky-400/10 text-sky-300',
    bar: 'from-sky-500 to-cyan-300',
  },
  {
    name: 'Эксперт',
    min: 51,
    max: 200,
    tagline: 'К тебе прислушиваются',
    color: '#c7f464',
    chip: 'border-lime-300/30 bg-lime-300/10 text-lime-200',
    bar: 'from-lime-400 to-emerald-300',
  },
  {
    name: 'Легенда',
    min: 201,
    max: null,
    tagline: 'Голос индустрии',
    color: '#c084fc',
    chip: 'border-fuchsia-400/30 bg-fuchsia-400/10 text-fuchsia-300',
    bar: 'from-fuchsia-500 to-violet-300',
  },
]

export function getRank(points: number): Rank {
  return RANKS.find((rank) => points >= rank.min && (rank.max === null || points <= rank.max)) ?? RANKS[0]
}

export function getNextRank(points: number): Rank | null {
  const index = RANKS.findIndex((rank) => rank === getRank(points))
  return RANKS[index + 1] ?? null
}

export function getRankProgress(points: number): number {
  const rank = getRank(points)
  if (rank.max === null) return 100
  const span = rank.max - rank.min + 1
  return Math.min(100, Math.max(0, Math.round(((points - rank.min) / span) * 100)))
}

export function calcRankPoints(ratings: number, comments: number): number {
  return ratings * 2 + comments
}
