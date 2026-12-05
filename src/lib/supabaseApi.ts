import { maskProfanity, validateUsername } from './profanity'
import { requireSupabase } from './supabase'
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
  TopListItemWithTitle,
  TopListWithItems,
  UpdateProfileInput,
} from './types'

const platformTerms: Record<Exclude<PlatformFilter, 'all'>, string> = {
  pc: 'PC',
  playstation: 'PlayStation',
  xbox: 'Xbox',
  nintendo: 'Nintendo',
}

function cleanSearch(value: string): string {
  return value.trim().replace(/[%_,]/g, ' ').replace(/\s+/g, ' ')
}

function requireData<T>(data: T | null, message: string): T {
  if (data === null) throw new Error(message)
  return data
}

function normalizeTopList(raw: unknown): TopListWithItems | null {
  if (!raw || typeof raw !== 'object') return null
  const list = raw as TopListWithItems & { items?: TopListItemWithTitle[] }
  const items = [...(list.items ?? [])].sort((a, b) => a.position - b.position)
  return { ...list, items }
}

export async function getTitles(filters: TitleFilters = {}): Promise<TitlesPage> {
  const client = requireSupabase()
  const {
    search = '',
    category = 'game',
    platform = 'all',
    year = null,
    sort = 'rating',
    page = 1,
    pageSize = 24,
  } = filters

  let query = client.from('titles').select('*', { count: 'exact' })
  if (category !== 'all') query = query.eq('category', category)
  const normalizedSearch = cleanSearch(search)
  if (normalizedSearch) query = query.ilike('title', `%${normalizedSearch}%`)
  if (platform !== 'all') query = query.ilike('platform', `%${platformTerms[platform]}%`)
  if (year !== null) query = query.eq('year', year)

  if (sort === 'year') {
    query = query.order('year', { ascending: false, nullsFirst: false }).order('title')
  } else if (sort === 'title') {
    query = query.order('title')
  } else {
    query = query
      .order('average_score', { ascending: false })
      .order('ratings_count', { ascending: false })
      .order('title')
  }

  const from = (Math.max(1, page) - 1) * pageSize
  const { data, error, count } = await query.range(from, from + pageSize - 1)
  if (error) throw new Error(error.message)
  return { items: (data ?? []) as Title[], total: count ?? 0 }
}

export async function getFeaturedTitles(limit = 8): Promise<Title[]> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('titles')
    .select('*')
    .gt('ratings_count', 0)
    .order('average_score', { ascending: false })
    .order('ratings_count', { ascending: false })
    .limit(limit)
  if (error) throw new Error(error.message)

  const rated = (data ?? []) as Title[]
  if (rated.length >= limit) return rated

  // A fresh catalog has few or no ratings. Fill the rest of the section with
  // the newest titles instead of leaving empty holes.
  const fallback = await client
    .from('titles')
    .select('*')
    .order('year', { ascending: false, nullsFirst: false })
    .order('title')
    .limit(limit + rated.length)
  if (fallback.error) throw new Error(fallback.error.message)

  const ratedIds = new Set(rated.map((title) => title.id))
  const extra = ((fallback.data ?? []) as Title[])
    .filter((title) => !ratedIds.has(title.id))
    .slice(0, limit - rated.length)
  return [...rated, ...extra]
}

export async function getTitleById(id: number): Promise<Title | null> {
  const client = requireSupabase()
  const { data, error } = await client.from('titles').select('*').eq('id', id).maybeSingle()
  if (error) throw new Error(error.message)
  return (data as Title | null) ?? null
}

export async function getTitleRatings(titleId: number): Promise<RatingWithProfile[]> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('ratings')
    .select('*, profile:profiles(username, avatar_url, rank_points)')
    .eq('title_id', titleId)
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? []) as RatingWithProfile[]
}

export async function getMyRating(titleId: number, userId: string): Promise<Rating | null> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('ratings')
    .select('*')
    .eq('title_id', titleId)
    .eq('user_id', userId)
    .maybeSingle()
  if (error) throw new Error(error.message)
  return (data as Rating | null) ?? null
}

export async function saveRating(input: SaveRatingInput): Promise<Rating> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('ratings')
    .upsert(
      {
        user_id: input.userId,
        title_id: input.titleId,
        score: input.score,
        comment: maskProfanity(input.comment.trim()) || null,
      },
      { onConflict: 'user_id,title_id' },
    )
    .select('*')
    .single()
  if (error) throw new Error(error.message)
  return data as Rating
}

export async function getProfile(userId: string): Promise<Profile | null> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle()
  if (error) throw new Error(error.message)
  return (data as Profile | null) ?? null
}

export async function updateProfile(
  userId: string,
  input: UpdateProfileInput,
): Promise<Profile> {
  const client = requireSupabase()
  const username = input.username.trim()
  const usernameError = validateUsername(username)
  if (usernameError) throw new Error(usernameError)
  validateOptionalUrl(input.avatar_url ?? '', 'Ссылка на аватар')
  if (input.banner_url !== undefined) {
    validateOptionalUrl(input.banner_url ?? '', 'Ссылка на шапку')
  }
  const payload: Record<string, unknown> = {
    username,
    avatar_url: input.avatar_url?.trim() || null,
  }
  if (input.banner_url !== undefined) {
    payload.banner_url = input.banner_url?.trim() || null
  }
  if (input.badge_ids !== undefined) {
    const badges = [...new Set(input.badge_ids.filter(Boolean))].slice(0, 3)
    payload.badge_ids = badges
  }
  const { data, error } = await client
    .from('profiles')
    .update(payload)
    .eq('id', userId)
    .select('*')
    .single()
  if (error) {
    if (error.code === '23505') throw new Error('Этот никнейм уже занят.')
    if (error.message.includes('Custom banner is available with PRO')) {
      throw new Error('Своя шапка доступна только с PRO. Можно вернуть стандартную.')
    }
    throw new Error(error.message)
  }
  return data as Profile
}

export async function getMyRatings(userId: string): Promise<RatingWithTitle[]> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('ratings')
    .select('*, title:titles(*)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? []) as RatingWithTitle[]
}

export async function getMyTopLists(userId: string): Promise<TopListWithItems[]> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('top_lists')
    .select(
      '*, profile:profiles(username, avatar_url, rank_points), items:top_list_items(*, title:titles(*))',
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? [])
    .map(normalizeTopList)
    .filter((list): list is TopListWithItems => Boolean(list))
}

export async function getTopList(
  listId: number,
  _viewerId?: string | null,
): Promise<TopListWithItems | null> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('top_lists')
    .select(
      '*, profile:profiles(username, avatar_url, rank_points), items:top_list_items(*, title:titles(*))',
    )
    .eq('id', listId)
    .maybeSingle()
  if (error) throw new Error(error.message)
  return normalizeTopList(data)
}

export async function getPublicTopLists(limit = 6): Promise<TopListWithItems[]> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('top_lists')
    .select(
      '*, profile:profiles(username, avatar_url, rank_points), items:top_list_items(*, title:titles(*))',
    )
    .eq('is_public', true)
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw new Error(error.message)
  return (data ?? [])
    .map(normalizeTopList)
    .filter((list): list is TopListWithItems => Boolean(list))
}

export async function createTopList(input: CreateTopListInput): Promise<TopListWithItems> {
  const client = requireSupabase()
  const titleIds = [...new Set(input.titleIds)]
  if (!input.title.trim()) throw new Error('Дай топу название.')
  if (titleIds.length === 0) throw new Error('Добавь хотя бы одну игру.')
  if (titleIds.length > 25) throw new Error('В одном топе может быть не больше 25 игр.')

  const { data, error } = await client.rpc('create_top_list', {
    p_title: maskProfanity(input.title.trim()),
    p_description: maskProfanity(input.description.trim()),
    p_is_public: input.isPublic,
    p_title_ids: titleIds,
  })
  if (error) throw new Error(error.message)
  const created = await getTopList(Number(data), input.userId)
  return requireData(created, 'Топ создан, но не удалось загрузить его данные.')
}

export async function deleteTopList(listId: number, userId: string): Promise<void> {
  const client = requireSupabase()
  const { error } = await client.from('top_lists').delete().eq('id', listId).eq('user_id', userId)
  if (error) throw new Error(error.message)
}

export async function getRepliesForTitle(titleId: number): Promise<RatingReply[]> {
  const client = requireSupabase()
  const { data: ratings, error: ratingsError } = await client
    .from('ratings')
    .select('id')
    .eq('title_id', titleId)
  if (ratingsError) throw new Error(ratingsError.message)
  const ratingIds = (ratings ?? []).map((rating) => rating.id)
  if (ratingIds.length === 0) return []
  const { data, error } = await client
    .from('rating_replies')
    .select('*, profile:profiles(username, avatar_url, rank_points, is_pro)')
    .in('rating_id', ratingIds)
    .order('created_at', { ascending: true })
  if (error) throw new Error(error.message)
  return (data ?? []) as RatingReply[]
}

export async function addReply(ratingId: number, body: string): Promise<RatingReply> {
  const client = requireSupabase()
  const trimmed = maskProfanity(body.trim())
  if (!trimmed) throw new Error('Напиши ответ.')
  if (trimmed.length > 600) throw new Error('Ответ не должен быть длиннее 600 символов.')
  const { data: userData, error: userError } = await client.auth.getUser()
  if (userError) throw new Error(userError.message)
  if (!userData.user) throw new Error('Сначала войди в аккаунт.')
  const { data, error } = await client
    .from('rating_replies')
    .insert({ rating_id: ratingId, user_id: userData.user.id, body: trimmed })
    .select(
      '*, profile:profiles(username, avatar_url, rank_points, is_pro)',
    )
    .single()
  if (error) throw new Error(error.message)
  return data as RatingReply
}

export async function getReplyStats(userId: string): Promise<ReplyStats> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('user_reply_stats')
    .select('reply_count, max_review_replies')
    .eq('user_id', userId)
    .maybeSingle()
  if (error) throw new Error(error.message)
  return {
    total: (data?.reply_count as number | undefined) ?? 0,
    maxPerReview: (data?.max_review_replies as number | undefined) ?? 0,
  }
}

export async function getTopUsers(): Promise<PublicUser[]> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('top_user_stats')
    .select('*')
    .gte('top_count', 3)
    .order('top_count', { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? []) as PublicUser[]
}

export async function getProUsers(): Promise<PublicUser[]> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('top_user_stats')
    .select('*')
    .eq('is_pro', true)
    .order('top_count', { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? []) as PublicUser[]
}

export async function getPublicProfile(userId: string): Promise<Profile | null> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle()
  if (error) throw new Error(error.message)
  return (data as Profile | null) ?? null
}

export async function getPublicTopListsByUser(userId: string): Promise<TopListWithItems[]> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('top_lists')
    .select(
      '*, profile:profiles(username, avatar_url, rank_points), items:top_list_items(*, title:titles(*))',
    )
    .eq('user_id', userId)
    .eq('is_public', true)
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? [])
    .map(normalizeTopList)
    .filter((list): list is TopListWithItems => Boolean(list))
}

export async function getProPage(): Promise<ProPageContent | null> {
  const client = requireSupabase()
  const { data, error } = await client.from('pro_page').select('*').eq('id', 1).maybeSingle()
  if (error) throw new Error(error.message)
  return (data as ProPageContent | null) ?? null
}

export async function getTitleOptions(search: string, limit = 8): Promise<Title[]> {
  const client = requireSupabase()
  let query = client
    .from('titles')
    .select('*')
    .order('ratings_count', { ascending: false })
    .order('title')
    .limit(limit)
  const normalizedSearch = cleanSearch(search)
  if (normalizedSearch) query = query.ilike('title', `%${normalizedSearch}%`)
  const { data, error } = await query
  if (error) throw new Error(error.message)
  return (data ?? []) as Title[]
}

export async function getCommunityStats(): Promise<CommunityStats> {
  const client = requireSupabase()
  const [titles, ratings, topLists, games, movies, series, anime, animations] = await Promise.all([
    client.from('titles').select('*', { count: 'exact', head: true }),
    client.from('ratings').select('*', { count: 'exact', head: true }),
    client.from('top_lists').select('*', { count: 'exact', head: true }).eq('is_public', true),
    client.from('titles').select('*', { count: 'exact', head: true }).eq('category', 'game'),
    client.from('titles').select('*', { count: 'exact', head: true }).eq('category', 'movie'),
    client.from('titles').select('*', { count: 'exact', head: true }).eq('category', 'series'),
    client.from('titles').select('*', { count: 'exact', head: true }).eq('category', 'anime'),
    client.from('titles').select('*', { count: 'exact', head: true }).eq('category', 'animation'),
  ])
  if (titles.error) throw new Error(titles.error.message)
  if (ratings.error) throw new Error(ratings.error.message)
  if (topLists.error) throw new Error(topLists.error.message)
  if (games.error) throw new Error(games.error.message)
  if (movies.error) throw new Error(movies.error.message)
  if (series.error) throw new Error(series.error.message)
  if (anime.error) throw new Error(anime.error.message)
  if (animations.error) throw new Error(animations.error.message)
  return {
    titles: titles.count ?? 0,
    ratings: ratings.count ?? 0,
    topLists: topLists.count ?? 0,
    games: games.count ?? 0,
    movies: movies.count ?? 0,
    series: series.count ?? 0,
    anime: anime.count ?? 0,
    animations: animations.count ?? 0,
  }
}
