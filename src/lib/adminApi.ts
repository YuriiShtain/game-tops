import { requireSupabase } from './supabase'
import { validateOptionalUrl } from './validation'
import type { Category } from './categories'
import type {
  Profile,
  ProPageContent,
  Rating,
  Title,
  TopListItemWithTitle,
  TopListWithItems,
} from './types'

export interface AdminStats {
  users: number
  blocked: number
  admins: number
  titles: number
  games: number
  movies: number
  series: number
  anime: number
  animations: number
  ratings: number
  topLists: number
}

export interface AdminRating extends Rating {
  profile: Pick<Profile, 'username' | 'avatar_url' | 'rank_points'> | null
  title: Pick<Title, 'id' | 'title' | 'poster_url' | 'category'> | null
}

export interface AdminAuditLog {
  id: number
  actor_id: string | null
  action: string
  target_type: string | null
  target_id: string | null
  details: Record<string, unknown>
  created_at: string
  actor: Pick<Profile, 'username' | 'avatar_url' | 'rank_points'> | null
}

export interface AdminTitleInput {
  id?: number
  category: Category
  title: string
  year: number | null
  platform: string
  poster_url: string
  description: string
  genres: string
}

function normalizeTopList(raw: unknown): TopListWithItems | null {
  if (!raw || typeof raw !== 'object') return null
  const list = raw as TopListWithItems & { items?: TopListItemWithTitle[] }
  return { ...list, items: [...(list.items ?? [])].sort((a, b) => a.position - b.position) }
}

async function count(
  table: string,
  filters: Array<[string, string | boolean | number]> = [],
): Promise<number> {
  const client = requireSupabase()
  let query = client.from(table).select('*', { count: 'exact', head: true })
  filters.forEach(([column, value]) => {
    query = query.eq(column, value)
  })
  const { count: value, error } = await query
  if (error) throw new Error(error.message)
  return value ?? 0
}

export async function getAdminStats(): Promise<AdminStats> {
  const [
    users,
    blocked,
    admins,
    titles,
    games,
    movies,
    series,
    anime,
    animations,
    ratings,
    topLists,
  ] = await Promise.all([
    count('profiles'),
    count('profiles', [['is_blocked', true]]),
    count('profiles', [['role', 'admin']]),
    count('titles'),
    count('titles', [['category', 'game']]),
    count('titles', [['category', 'movie']]),
    count('titles', [['category', 'series']]),
    count('titles', [['category', 'anime']]),
    count('titles', [['category', 'animation']]),
    count('ratings'),
    count('top_lists'),
  ])
  return {
    users,
    blocked,
    admins,
    titles,
    games,
    movies,
    series,
    anime,
    animations,
    ratings,
    topLists,
  }
}

export async function listUsers(): Promise<Profile[]> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? []) as Profile[]
}

export async function setUserBlocked(userId: string, blocked: boolean): Promise<void> {
  const client = requireSupabase()
  const { error } = await client.rpc('admin_set_user_blocked', {
    p_user_id: userId,
    p_blocked: blocked,
  })
  if (error) throw new Error(error.message)
}

export async function setUserRole(userId: string, role: 'user' | 'admin'): Promise<void> {
  const client = requireSupabase()
  const { error } = await client.rpc('admin_set_user_role', {
    p_user_id: userId,
    p_role: role,
  })
  if (error) throw new Error(error.message)
}

export async function setUserPro(userId: string, isPro: boolean): Promise<void> {
  const client = requireSupabase()
  const { error } = await client.rpc('admin_set_user_pro', {
    p_user_id: userId,
    p_is_pro: isPro,
  })
  if (error) throw new Error(error.message)
}

export async function getProPageAdmin(): Promise<ProPageContent | null> {
  const client = requireSupabase()
  const { data, error } = await client.from('pro_page').select('*').eq('id', 1).maybeSingle()
  if (error) throw new Error(error.message)
  return (data as ProPageContent | null) ?? null
}

export async function saveProPage(input: {
  title: string
  subtitle: string
  description: string
  benefits: string
  price: string
  paymentUrl: string
  isActive: boolean
}): Promise<void> {
  const client = requireSupabase()
  validateOptionalUrl(input.paymentUrl, 'Ссылка на оплату')
  const { data: userData, error: userError } = await client.auth.getUser()
  if (userError) throw new Error(userError.message)
  const { error } = await client
    .from('pro_page')
    .update({
      title: input.title.trim(),
      subtitle: input.subtitle.trim(),
      description: input.description.trim(),
      benefits: input.benefits.trim(),
      price: input.price.trim(),
      payment_url: input.paymentUrl.trim() || null,
      is_active: input.isActive,
      updated_by: userData.user?.id ?? null,
    })
    .eq('id', 1)
  if (error) throw new Error(error.message)
}

export async function listTitlesForAdmin(
  category: Category | 'all',
  search = '',
): Promise<Title[]> {
  const client = requireSupabase()
  let query = client.from('titles').select('*').order('created_at', { ascending: false }).limit(1000)
  if (category !== 'all') query = query.eq('category', category)
  const term = search.trim().replace(/[%_,]/g, ' ')
  if (term) query = query.ilike('title', `%${term}%`)
  const { data, error } = await query
  if (error) throw new Error(error.message)
  return (data ?? []) as Title[]
}

export async function saveTitle(input: AdminTitleInput): Promise<Title> {
  const client = requireSupabase()
  validateOptionalUrl(input.poster_url, 'Ссылка на постер')
  const payload = {
    category: input.category,
    title: input.title.trim(),
    year: input.year,
    platform: input.platform.trim() || null,
    poster_url: input.poster_url.trim() || null,
    description: input.description.trim() || null,
    genres: input.genres.trim() || null,
  }
  if (!payload.title) throw new Error('Название обязательно.')

  const query = input.id
    ? client.from('titles').update(payload).eq('id', input.id)
    : client.from('titles').insert(payload)
  const { data, error } = await query.select('*').single()
  if (error) throw new Error(error.message)
  return data as Title
}

export async function deleteTitle(titleId: number): Promise<void> {
  const client = requireSupabase()
  const { error } = await client.from('titles').delete().eq('id', titleId)
  if (error) throw new Error(error.message)
}

export async function listRatingsForAdmin(limit = 100): Promise<AdminRating[]> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('ratings')
    .select(
      '*, profile:profiles(username, avatar_url, rank_points), title:titles(id, title, poster_url, category)',
    )
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw new Error(error.message)
  return (data ?? []) as AdminRating[]
}

export async function deleteRating(ratingId: number): Promise<void> {
  const client = requireSupabase()
  const { error } = await client.from('ratings').delete().eq('id', ratingId)
  if (error) throw new Error(error.message)
}

export async function listTopListsForAdmin(limit = 100): Promise<TopListWithItems[]> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('top_lists')
    .select(
      '*, profile:profiles(username, avatar_url, rank_points), items:top_list_items(*, title:titles(*))',
    )
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw new Error(error.message)
  return (data ?? [])
    .map(normalizeTopList)
    .filter((list): list is TopListWithItems => Boolean(list))
}

export async function setTopListVisibility(listId: number, isPublic: boolean): Promise<void> {
  const client = requireSupabase()
  const { error } = await client.from('top_lists').update({ is_public: isPublic }).eq('id', listId)
  if (error) throw new Error(error.message)
}

export async function deleteTopListAsAdmin(listId: number): Promise<void> {
  const client = requireSupabase()
  const { error } = await client.from('top_lists').delete().eq('id', listId)
  if (error) throw new Error(error.message)
}

export async function listAuditLog(limit = 12): Promise<AdminAuditLog[]> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('admin_audit_log')
    .select('*, actor:profiles(username, avatar_url, rank_points)')
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw new Error(error.message)
  return (data ?? []) as AdminAuditLog[]
}
