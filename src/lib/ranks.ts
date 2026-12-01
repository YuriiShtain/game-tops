export interface Rank {
  level: number
  name: string
  min: number
  max: number | null
  tagline: string
  color: string
  starColor: string
  starStroke: string
  starGlow: string
  chip: string
  bar: string
}

export const RANKS: Rank[] = [
  {
    level: 1,
    name: 'Новичок',
    min: 0,
    max: 10,
    tagline: 'Первый шаг сделан',
    color: '#f8fafc',
    starColor: '#f8fafc',
    starStroke: '#64748b',
    starGlow: 'rgba(248,250,252,0.55)',
    chip: 'border-slate-300/30 bg-slate-200/10 text-slate-100',
    bar: 'from-slate-300 to-white',
  },
  {
    level: 2,
    name: 'Критик',
    min: 11,
    max: 50,
    tagline: 'Вкус уже сформирован',
    color: '#cd7f32',
    starColor: '#cd7f32',
    starStroke: '#7c2d12',
    starGlow: 'rgba(205,127,50,0.6)',
    chip: 'border-orange-400/30 bg-orange-400/10 text-orange-200',
    bar: 'from-orange-500 to-amber-300',
  },
  {
    level: 3,
    name: 'Эксперт',
    min: 51,
    max: 150,
    tagline: 'К тебе прислушиваются',
    color: '#cbd5e1',
    starColor: '#cbd5e1',
    starStroke: '#64748b',
    starGlow: 'rgba(203,213,225,0.65)',
    chip: 'border-slate-300/30 bg-slate-300/10 text-slate-200',
    bar: 'from-slate-400 to-slate-200',
  },
  {
    level: 4,
    name: 'Легенда',
    min: 151,
    max: 300,
    tagline: 'Голос индустрии',
    color: '#f5c542',
    starColor: '#f5c542',
    starStroke: '#92400e',
    starGlow: 'rgba(245,197,66,0.7)',
    chip: 'border-yellow-400/30 bg-yellow-400/10 text-yellow-200',
    bar: 'from-yellow-500 to-amber-300',
  },
  {
    level: 5,
    name: 'Мастер',
    min: 301,
    max: 600,
    tagline: 'Ты знаешь, о чём говоришь',
    color: '#10b981',
    starColor: '#10b981',
    starStroke: '#064e3b',
    starGlow: 'rgba(16,185,129,0.7)',
    chip: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-200',
    bar: 'from-emerald-500 to-teal-300',
  },
  {
    level: 6,
    name: 'Гуру',
    min: 601,
    max: 1000,
    tagline: 'Твои топы читают как гид',
    color: '#a855f7',
    starColor: '#a855f7',
    starStroke: '#581c87',
    starGlow: 'rgba(168,85,247,0.7)',
    chip: 'border-fuchsia-400/30 bg-fuchsia-400/10 text-fuchsia-200',
    bar: 'from-fuchsia-500 to-violet-300',
  },
  {
    level: 7,
    name: 'Оракул',
    min: 1001,
    max: 1600,
    tagline: 'Видишь то, что пропускают другие',
    color: '#e11d48',
    starColor: '#e11d48',
    starStroke: '#7f1d1d',
    starGlow: 'rgba(225,29,72,0.75)',
    chip: 'border-rose-400/30 bg-rose-400/10 text-rose-200',
    bar: 'from-rose-500 to-red-300',
  },
  {
    level: 8,
    name: 'Титан',
    min: 1601,
    max: 2500,
    tagline: 'Легенда сообщества',
    color: '#0b0f14',
    starColor: '#0b0f14',
    starStroke: '#94a3b8',
    starGlow: 'rgba(148,163,184,0.5)',
    chip: 'border-slate-600/60 bg-black/50 text-slate-200',
    bar: 'from-slate-700 to-slate-400',
  },
  {
    level: 9,
    name: 'Хранитель',
    min: 2501,
    max: null,
    tagline: 'Голос, который остаётся',
    color: '#f5c542',
    starColor: '#05070b',
    starStroke: '#f5c542',
    starGlow: 'rgba(245,197,66,0.9)',
    chip: 'border-yellow-300/60 bg-yellow-300/10 text-yellow-100',
    bar: 'from-yellow-400 via-amber-200 to-yellow-500',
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
