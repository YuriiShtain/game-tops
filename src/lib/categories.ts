export type Category = 'game' | 'movie' | 'series' | 'anime' | 'animation'

export type CategoryFilter = Category | 'all'

export interface CategoryMeta {
  label: string
  singular: string
  catalogTitle: string
  description: string
  path: string
}

export const CATEGORY_META: Record<Category, CategoryMeta> = {
  game: {
    label: 'Игры',
    singular: 'Игра',
    catalogTitle: 'Каталог игр',
    description:
      'Ищи по названию, фильтруй по платформе и году. Средний балл считают игроки — открой игру, чтобы увидеть аргументы.',
    path: '/catalog',
  },
  movie: {
    label: 'Фильмы',
    singular: 'Фильм',
    catalogTitle: 'Фильмы',
    description:
      'Кино, которое стоит обсудить. Оценивай фильмы, читай мнения и собирай личные подборки.',
    path: '/movies',
  },
  series: {
    label: 'Сериалы',
    singular: 'Сериал',
    catalogTitle: 'Сериалы',
    description:
      'От мини-сериалов до многолетних историй. Ставь оценки, оставляй комментарии и находи новое.',
    path: '/series',
  },
  anime: {
    label: 'Аниме',
    singular: 'Аниме',
    catalogTitle: 'Аниме',
    description:
      'Аниме всех жанров и эпох. Сравнивай оценки, обсуждай тайтлы и составляй собственные топы.',
    path: '/anime',
  },
  animation: {
    label: 'Мультфильмы',
    singular: 'Мультфильм',
    catalogTitle: 'Мультфильмы',
    description:
      'Полнометражная анимация для любого настроения — от классики до современных хитов.',
    path: '/animation',
  },
}

export const CATEGORY_ORDER: Category[] = ['game', 'movie', 'series', 'anime', 'animation']

export function categoryLabel(category: Category | null | undefined): string {
  return category ? CATEGORY_META[category].singular : 'Тайтл'
}

export function categoryPath(category: Category | null | undefined): string {
  return category ? CATEGORY_META[category].path : '/catalog'
}
