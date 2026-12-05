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
import type { RatingWithTitle, TopListWithItems } from './types'

export interface AchievementContext {
  ratings: RatingWithTitle[]
  topLists: TopListWithItems[]
  replyCount: number
  maxReviewReplies: number
  activeSeconds: number
  isPro: boolean
}

export interface Achievement {
  id: string
  title: string
  description: string
  icon: LucideIcon | null
  unlocked: boolean
  secret?: boolean
  tone: string
}

function hasTopInCategory(topLists: TopListWithItems[], category: string): boolean {
  return topLists.some(
    (list) =>
      list.items.length > 0 &&
      list.items.every((item) => item.title?.category === category),
  )
}

export function getAchievements(context: AchievementContext): Achievement[] {
  const { ratings, topLists, replyCount, maxReviewReplies, activeSeconds } = context
  const comments = ratings.filter((rating) => rating.comment?.trim()).length
  const hours = activeSeconds / 3600
  const has18 = topLists.some((list) => /18\+/i.test(list.title))

  return [
    {
      id: 'first-rating',
      title: 'Первая оценка',
      description: 'Поставить первую оценку творчеству.',
      icon: Award,
      unlocked: ratings.length >= 1,
      tone: 'bg-acid text-ink',
    },
    {
      id: 'first-comment',
      title: 'Есть что сказать',
      description: 'Написать первый отзыв к творчеству.',
      icon: Award,
      unlocked: comments >= 1,
      tone: 'bg-acid text-ink',
    },
    {
      id: 'collector',
      title: 'Коллекционер',
      description: 'Поставить 10 оценок.',
      icon: Award,
      unlocked: ratings.length >= 10,
      tone: 'bg-acid text-ink',
    },
    {
      id: 'top-author',
      title: 'Автор топов',
      description: 'Создать свой первый топ.',
      icon: Award,
      unlocked: topLists.length >= 1,
      tone: 'bg-acid text-ink',
    },
    {
      id: 'critic',
      title: 'Критик',
      description: 'Провести в приложении 1 час.',
      icon: Watch,
      unlocked: hours >= 1,
      tone: 'bg-slate-200 text-ink',
    },
    {
      id: 'real-critic',
      title: 'Реальный критик',
      description: 'Провести в приложении 3 часа.',
      icon: Watch,
      unlocked: hours >= 3,
      tone: 'bg-black text-amber-300 ring-2 ring-amber-300/70',
    },
    {
      id: 'noticed',
      title: 'Вас заметили',
      description: 'Получить ответ на свой отзыв к творчеству.',
      icon: Eye,
      unlocked: replyCount >= 1,
      tone: 'bg-black text-white',
    },
    {
      id: 'appraiser',
      title: 'Ценитель',
      description: 'Написать 15 отзывов и поставить 15 оценок.',
      icon: HandFist,
      unlocked: comments >= 15 && ratings.length >= 15,
      tone: 'bg-slate-300 text-ink',
    },
    {
      id: 'honorary-appraiser',
      title: 'Почётный ценитель',
      description: 'Написать 40 отзывов и поставить 40 оценок.',
      icon: HandFist,
      unlocked: comments >= 40 && ratings.length >= 40,
      tone: 'bg-black text-amber-300 ring-2 ring-amber-300/70',
    },
    {
      id: 'noticed-again',
      title: 'Вас снова заметили',
      description: 'Получить 2 ответа на один свой отзыв.',
      icon: Eye,
      unlocked: maxReviewReplies >= 2,
      tone: 'bg-black text-amber-300',
    },
    {
      id: 'anime-top',
      title: 'Че пацаны, аниме?',
      description: 'Создать топ, полностью состоящий из аниме.',
      icon: Flame,
      unlocked: hasTopInCategory(topLists, 'anime'),
      tone: 'bg-red-600 text-white',
    },
    {
      id: 'gamer',
      title: 'Геймер',
      description: 'Создать топ, полностью состоящий из игр.',
      icon: Gamepad2,
      unlocked: hasTopInCategory(topLists, 'game'),
      tone: 'bg-amber-700 text-white',
    },
    {
      id: 'movie-day',
      title: 'Кинодень',
      description: 'Создать топ, полностью состоящий из фильмов.',
      icon: Film,
      unlocked: hasTopInCategory(topLists, 'movie'),
      tone: 'bg-sky-800 text-white',
    },
    {
      id: 'cartoon-world',
      title: 'Мир мультфильмов',
      description: 'Создать топ, полностью состоящий из мультфильмов.',
      icon: Rabbit,
      unlocked: hasTopInCategory(topLists, 'animation'),
      tone: 'bg-violet-700 text-white',
    },
    {
      id: 'adult',
      title: '18+',
      description: 'Создать топ, в названии которого есть «18+».',
      icon: null,
      unlocked: has18,
      secret: true,
      tone: 'bg-black text-red-400 ring-2 ring-red-400/60',
    },
  ]
}

export function getAchievementTitle(
  achievement: Achievement,
  isPro: boolean,
): { title: string; description: string } {
  if (achievement.secret && !isPro && !achievement.unlocked) {
    return {
      title: 'Скрытое достижение',
      description: 'Условие скрыто. Его видят только пользователи с PRO.',
    }
  }
  return { title: achievement.title, description: achievement.description }
}
