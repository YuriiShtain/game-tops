import { PLAYER_ONE_ID, recalculateProfile, recalculateTitle, type DemoDb } from './demoData'
import { mutateDemoDb, readDemoDb, useDemoStore } from './demoStore'
import { maskProfanity, validateUsername } from './profanity'
import { validateOptionalUrl } from './validation'
import type {
  CommunityStats,
  CreateTopListInput,
  PlatformFilter,
  Profile,
  ProPageContent,
  PublicUser,
  Rating,
  RatingReply,
  RatingWithProfile,
  ReplyStats,
  RatingWithTitle,
  SaveRatingInput,
  Title,
  TitleFilters,
  TitlesPage,
  TopListWithItems,
  UpdateProfileInput,
} from './types'

const platformTerms: Record<Exclude<PlatformFilter, 'all'>, string> = {
  pc: 'pc',
  playstation: 'playstation',
  xbox: 'xbox',
  nintendo: 'nintendo',
}

function byTitle(a: Title, b: Title): number {
  return a.title.localeCompare(b.title, 'ru')
}

function sortTitles(items: Title[], sort: TitleFilters['sort']): Title[] {
  const result = [...items]
  if (sort === 'year') {
    result.sort((a, b) => (b.year ?? 0) - (a.year ?? 0) || byTitle(a, b))
  } else if (sort === 'title') {
    result.sort(byTitle)
  } else {
    result.sort((a, b) => b.average_score - a.average_score || b.ratings_count - a.ratings_count)
  }
  return result
}

function itemTitle(db: DemoDb, titleId: number): Title | null {
  return db.titles.find((title) => title.id === titleId) ?? null
}

function hydrateTopList(db: DemoDb, listId: number): TopListWithItems | null {
  const list = db.topLists.find((item) => item.id === listId)
  if (!list) return null
  const profile = db.profiles.find((item) => item.id === list.user_id)
  return {
    ...list,
    profile: profile
      ? {
          username: profile.username,
          avatar_url: profile.avatar_url,
          rank_points: profile.rank_points,
        }
      : null,
    items: db.topListItems
      .filter((item) => item.list_id === list.id)
      .sort((a, b) => a.position - b.position)
      .map((item) => ({ ...item, title: itemTitle(db, item.title_id) })),
  }
}

export async function getTitles(filters: TitleFilters = {}): Promise<TitlesPage> {
  const db = readDemoDb()
  const {
    search = '',
    category = 'game',
    platform = 'all',
    year = null,
    sort = 'rating',
    page = 1,
    pageSize = 24,
  } = filters

  const normalizedSearch = search.trim().toLowerCase()
  let items = db.titles.filter((title) => {
    if (category !== 'all' && title.category !== category) return false
    if (normalizedSearch && !title.title.toLowerCase().includes(normalizedSearch)) return false
    if (platform !== 'all') {
      const platformValue = (title.platform ?? '').toLowerCase()
      if (!platformValue.includes(platformTerms[platform])) return false
    }
    if (year !== null && title.year !== year) return false
    return true
  })

  items = sortTitles(items, sort)
  const total = items.length
  const start = (Math.max(1, page) - 1) * pageSize
  return { items: items.slice(start, start + pageSize), total }
}

export async function getFeaturedTitles(limit = 8): Promise<Title[]> {
  const db = readDemoDb()
  const rated = db.titles
    .filter((title) => title.ratings_count > 0)
    .sort((a, b) => b.average_score - a.average_score || b.ratings_count - a.ratings_count)
    .slice(0, limit)

  if (rated.length >= limit) return rated

  const ratedIds = new Set(rated.map((title) => title.id))
  const extra = [...db.titles]
    .filter((title) => !ratedIds.has(title.id))
    .sort((a, b) => (b.year ?? 0) - (a.year ?? 0) || byTitle(a, b))
    .slice(0, limit - rated.length)
  return [...rated, ...extra]
}

export async function getTitleById(id: number): Promise<Title | null> {
  return readDemoDb().titles.find((title) => title.id === id) ?? null
}

export async function getTitleRatings(titleId: number): Promise<RatingWithProfile[]> {
  const db = readDemoDb()
  return db.ratings
    .filter((rating) => rating.title_id === titleId)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .map((rating) => {
      const profile = db.profiles.find((item) => item.id === rating.user_id)
      return {
        ...rating,
        profile: profile
          ? {
              username: profile.username,
              avatar_url: profile.avatar_url,
              rank_points: profile.rank_points,
            }
          : null,
      }
    })
}

export async function getMyRating(titleId: number, userId: string): Promise<Rating | null> {
  return (
    readDemoDb().ratings.find((rating) => rating.title_id === titleId && rating.user_id === userId) ??
    null
  )
}

export async function saveRating(input: SaveRatingInput): Promise<Rating> {
  const { userId, titleId, score, comment } = input
  const cleanComment = comment.trim()
  if (!Number.isInteger(score) || score < 1 || score > 10) {
    throw new Error('Оценка должна быть целым числом от 1 до 10.')
  }
  let saved: Rating | null = null
  mutateDemoDb((db) => {
    const profile = db.profiles.find((item) => item.id === userId)
    if (!profile) {
      throw new Error('Профиль не найден. Войди в аккаунт ещё раз.')
    }
    if (profile.is_blocked) {
      throw new Error('Аккаунт заблокирован. Действие недоступно.')
    }
    if (!db.titles.some((title) => title.id === titleId)) {
      throw new Error('Игра не найдена.')
    }
    const now = new Date().toISOString()
    const existing = db.ratings.find(
      (rating) => rating.user_id === userId && rating.title_id === titleId,
    )
    if (existing) {
      existing.score = score
      existing.comment = cleanComment || null
      existing.updated_at = now
      saved = { ...existing }
    } else {
      const id = Math.max(0, ...db.ratings.map((rating) => rating.id)) + 1
      const rating: Rating = {
        id,
        user_id: userId,
        title_id: titleId,
        score,
        comment: maskProfanity(cleanComment) || null,
        created_at: now,
        updated_at: now,
      }
      db.ratings.push(rating)
      saved = rating
    }
    recalculateTitle(db, titleId)
    recalculateProfile(db, userId)
  })
  if (!saved) throw new Error('Не удалось сохранить оценку.')
  return saved
}

export async function getProfile(userId: string): Promise<Profile | null> {
  return readDemoDb().profiles.find((profile) => profile.id === userId) ?? null
}

export async function updateProfile(
  userId: string,
  input: UpdateProfileInput,
): Promise<Profile> {
  const username = input.username.trim()
  const usernameError = validateUsername(username)
  if (usernameError) throw new Error(usernameError)
  validateOptionalUrl(input.avatar_url ?? '', 'Ссылка на аватар')
  if (input.banner_url !== undefined) {
    validateOptionalUrl(input.banner_url ?? '', 'Ссылка на шапку')
  }
  let updated: Profile | null = null
  mutateDemoDb((db) => {
    const duplicate = db.profiles.some(
      (profile) =>
        profile.id !== userId && profile.username.toLowerCase() === username.toLowerCase(),
    )
    if (duplicate) throw new Error('Этот никнейм уже занят.')
    db.profiles = db.profiles.map((profile) => {
      if (profile.id !== userId) return profile
      const nextBanner =
        input.banner_url === undefined
          ? profile.banner_url
          : input.banner_url?.trim() || null
      if (nextBanner !== profile.banner_url && nextBanner !== null && !profile.is_pro) {
        throw new Error('Своя шапка доступна только с PRO. Можно вернуть стандартную.')
      }
      updated = {
        ...profile,
        username,
        avatar_url: input.avatar_url?.trim() || null,
        banner_url: nextBanner,
        badge_ids: input.badge_ids ?? profile.badge_ids,
      }
      return updated
    })
  })
  if (!updated) throw new Error('Профиль не найден.')
  return updated
}

export async function getMyRatings(userId: string): Promise<RatingWithTitle[]> {
  const db = readDemoDb()
  return db.ratings
    .filter((rating) => rating.user_id === userId)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .map((rating) => ({ ...rating, title: itemTitle(db, rating.title_id) }))
}

export async function getMyTopLists(userId: string): Promise<TopListWithItems[]> {
  const db = readDemoDb()
  return db.topLists
    .filter((list) => list.user_id === userId)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .map((list) => hydrateTopList(db, list.id))
    .filter((list): list is TopListWithItems => Boolean(list))
}

export async function getTopList(
  listId: number,
  viewerId?: string | null,
): Promise<TopListWithItems | null> {
  const db = readDemoDb()
  const list = db.topLists.find((item) => item.id === listId)
  if (!list) return null
  if (!list.is_public && list.user_id !== viewerId) return null
  return hydrateTopList(db, list.id)
}

export async function getPublicTopLists(limit = 6): Promise<TopListWithItems[]> {
  const db = readDemoDb()
  return db.topLists
    .filter((list) => list.is_public)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, limit)
    .map((list) => hydrateTopList(db, list.id))
    .filter((list): list is TopListWithItems => Boolean(list))
}

export async function createTopList(input: CreateTopListInput): Promise<TopListWithItems> {
  const titleIds = [...new Set(input.titleIds)]
  if (!input.title.trim()) throw new Error('Дай топу название.')
  if (titleIds.length === 0) throw new Error('Добавь хотя бы одну игру.')
  if (titleIds.length > 25) throw new Error('В одном топе может быть не больше 25 игр.')

  let created: TopListWithItems | null = null
  mutateDemoDb((db) => {
    const profile = db.profiles.find((item) => item.id === input.userId)
    if (!profile) {
      throw new Error('Профиль не найден.')
    }
    if (profile.is_blocked) {
      throw new Error('Аккаунт заблокирован. Действие недоступно.')
    }
    const listId = Math.max(0, ...db.topLists.map((list) => list.id)) + 1
    const itemStart = Math.max(0, ...db.topListItems.map((item) => item.id)) + 1
    const now = new Date().toISOString()
    db.topLists.push({
      id: listId,
      user_id: input.userId,
      title: maskProfanity(input.title.trim()),
      description: maskProfanity(input.description.trim()) || null,
      is_public: input.isPublic,
      created_at: now,
    })
    titleIds.forEach((titleId, index) => {
      if (!db.titles.some((title) => title.id === titleId)) return
      db.topListItems.push({
        id: itemStart + index,
        list_id: listId,
        title_id: titleId,
        position: index + 1,
      })
    })
    created = hydrateTopList(db, listId)
  })
  if (!created) throw new Error('Не удалось создать топ.')
  return created
}

export async function deleteTopList(listId: number, userId: string): Promise<void> {
  mutateDemoDb((db) => {
    const list = db.topLists.find((item) => item.id === listId)
    if (!list || list.user_id !== userId) throw new Error('Топ не найден.')
    db.topLists = db.topLists.filter((item) => item.id !== listId)
    db.topListItems = db.topListItems.filter((item) => item.list_id !== listId)
  })
}

export async function getTitleOptions(search: string, limit = 8): Promise<Title[]> {
  const query = search.trim().toLowerCase()
  return readDemoDb()
    .titles.filter((title) => !query || title.title.toLowerCase().includes(query))
    .sort((a, b) => b.ratings_count - a.ratings_count || byTitle(a, b))
    .slice(0, limit)
}

export async function getRepliesForTitle(_titleId: number): Promise<RatingReply[]> {
  return []
}

export async function addReply(ratingId: number, body: string): Promise<RatingReply> {
  const db = readDemoDb()
  const profile = db.profiles[0]
  if (!profile) throw new Error('Сначала войди в аккаунт.')
  return {
    id: Date.now(),
    rating_id: ratingId,
    user_id: profile.id,
    body: maskProfanity(body.trim()),
    created_at: new Date().toISOString(),
    profile: {
      username: profile.username,
      avatar_url: profile.avatar_url,
      rank_points: profile.rank_points,
      is_pro: profile.is_pro,
    },
  }
}

export async function getReplyStats(_userId: string): Promise<ReplyStats> {
  return { total: 0, maxPerReview: 0 }
}

export async function getTopUsers(): Promise<PublicUser[]> {
  const db = readDemoDb()
  return db.profiles
    .map((profile) => ({
      id: profile.id,
      username: profile.username,
      avatar_url: profile.avatar_url,
      rank_points: profile.rank_points,
      is_pro: profile.is_pro,
      top_count: db.topLists.filter((list) => list.user_id === profile.id).length,
      created_at: profile.created_at,
    }))
    .filter((profile) => profile.top_count >= 3)
    .sort((a, b) => b.top_count - a.top_count)
}

export async function getProUsers(): Promise<PublicUser[]> {
  const db = readDemoDb()
  return db.profiles
    .filter((profile) => profile.is_pro)
    .map((profile) => ({
      id: profile.id,
      username: profile.username,
      avatar_url: profile.avatar_url,
      rank_points: profile.rank_points,
      is_pro: profile.is_pro,
      top_count: db.topLists.filter((list) => list.user_id === profile.id).length,
      created_at: profile.created_at,
    }))
    .sort((a, b) => b.top_count - a.top_count)
}

export async function getPublicProfile(userId: string): Promise<Profile | null> {
  return readDemoDb().profiles.find((profile) => profile.id === userId) ?? null
}

export async function getPublicTopListsByUser(userId: string): Promise<TopListWithItems[]> {
  const db = readDemoDb()
  return db.topLists
    .filter((list) => list.user_id === userId && list.is_public)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .map((list) => hydrateTopList(db, list.id))
    .filter((list): list is TopListWithItems => Boolean(list))
}

export async function getProPage(): Promise<ProPageContent | null> {
  return {
    id: 1,
    title: 'GameTops PRO',
    subtitle: 'Больше возможностей для тех, кто любит проект',
    description:
      'PRO — это добровольная поддержка проекта и дополнительные возможности для активных участников сообщества.',
    benefits:
      '• Значок PRO в профиле и рядом с именем\n• Раньше доступ к новым разделам\n• Поддержка развития каталога',
    price: 'Сумма и условия — на странице оплаты',
    payment_url: null,
    is_active: true,
    updated_at: new Date().toISOString(),
  }
}

export async function getCommunityStats(): Promise<CommunityStats> {
  const db = readDemoDb()
  return {
    titles: db.titles.length,
    ratings: db.ratings.length,
    topLists: db.topLists.filter((list) => list.is_public).length,
    games: db.titles.filter((title) => title.category === 'game').length,
    movies: db.titles.filter((title) => title.category === 'movie').length,
    series: db.titles.filter((title) => title.category === 'series').length,
    anime: db.titles.filter((title) => title.category === 'anime').length,
    animations: db.titles.filter((title) => title.category === 'animation').length,
  }
}

export async function signInDemo(email: string): Promise<{ error: string | null }> {
  const normalized = email.trim().toLowerCase()
  const db = readDemoDb()
  const account = db.accounts.find((item) => item.email === normalized)
  if (!account) {
    return {
      error: 'В демо-режиме такого аккаунта нет. Зарегистрируйся или войди как демо-игрок.',
    }
  }
  useDemoStore.setState({ sessionUserId: account.userId })
  return { error: null }
}

export async function quickDemoLogin(): Promise<void> {
  useDemoStore.setState({ sessionUserId: PLAYER_ONE_ID })
}

export async function signUpDemo(input: {
  email: string
  username: string
}): Promise<{ error: string | null }> {
  const email = input.email.trim().toLowerCase()
  const username = input.username.trim()
  if (!email.includes('@')) return { error: 'Введи корректный email.' }
  const usernameError = validateUsername(username)
  if (usernameError) return { error: usernameError }
  const db = readDemoDb()
  if (db.accounts.some((account) => account.email === email)) {
    return { error: 'Аккаунт с таким email уже существует.' }
  }
  if (db.profiles.some((profile) => profile.username.toLowerCase() === username.toLowerCase())) {
    return { error: 'Этот никнейм уже занят.' }
  }
  const id = crypto.randomUUID()
  mutateDemoDb((next) => {
    next.accounts.push({ email, userId: id })
    next.profiles.push({
      id,
      username,
      avatar_url: null,
      banner_url: null,
      rank_points: 0,
      role: next.profiles.some((profile) => profile.role === 'admin') ? 'user' : 'admin',
      is_blocked: false,
      is_pro: false,
      pro_since: null,
      badge_ids: [],
      created_at: new Date().toISOString(),
    })
    next.sessionUserId = id
  })
  return { error: null }
}

export async function signOutDemo(): Promise<void> {
  useDemoStore.setState({ sessionUserId: null })
}
