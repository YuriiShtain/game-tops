import type { Category, CategoryFilter } from './categories'

export type PlatformFilter = 'all' | 'pc' | 'playstation' | 'xbox' | 'nintendo'

export type CatalogSort = 'rating' | 'year' | 'title'

export type UserRole = 'user' | 'admin'

export interface Profile {
  id: string
  username: string
  avatar_url: string | null
  banner_url: string | null
  rank_points: number
  role: UserRole
  is_blocked: boolean
  is_pro: boolean
  pro_since: string | null
  badge_ids: string[]
  created_at: string
}

export interface Title {
  id: number
  rawg_id: number | null
  category: Category
  external_source: string | null
  external_id: string | null
  title: string
  year: number | null
  platform: string | null
  poster_url: string | null
  description: string | null
  genres: string | null
  average_score: number
  ratings_count: number
  created_at: string
}

export interface Rating {
  id: number
  user_id: string
  title_id: number
  score: number
  comment: string | null
  created_at: string
  updated_at?: string
}

export type ProfileSummary = Pick<
  Profile,
  'username' | 'avatar_url' | 'rank_points'
>

export interface RatingWithProfile extends Rating {
  profile: ProfileSummary | null
}

export interface RatingWithTitle extends Rating {
  title: Title | null
}

export interface TopList {
  id: number
  user_id: string
  title: string
  description: string | null
  is_public: boolean
  created_at: string
}

export interface TopListItem {
  id: number
  list_id: number
  title_id: number
  position: number
}

export interface TopListItemWithTitle extends TopListItem {
  title: Title | null
}

export interface TopListWithItems extends TopList {
  items: TopListItemWithTitle[]
  profile?: ProfileSummary | null
}

export interface TitlesPage {
  items: Title[]
  total: number
}

export interface CommunityStats {
  titles: number
  ratings: number
  topLists: number
  games: number
  movies: number
  series: number
  anime: number
  animations: number
}

export interface PublicUser {
  id: string
  username: string
  avatar_url: string | null
  rank_points: number
  is_pro: boolean
  top_count: number
  created_at: string
}

export interface ProPageContent {
  id: number
  title: string
  subtitle: string
  description: string
  benefits: string
  price: string
  payment_url: string | null
  is_active: boolean
  updated_at: string
}

export interface TitleFilters {
  search?: string
  category?: CategoryFilter
  platform?: PlatformFilter
  year?: number | null
  sort?: CatalogSort
  page?: number
  pageSize?: number
}

export interface SaveRatingInput {
  userId: string
  titleId: number
  score: number
  comment: string
}

export interface CreateTopListInput {
  userId: string
  title: string
  description: string
  isPublic: boolean
  titleIds: number[]
}

export interface UpdateProfileInput {
  username: string
  avatar_url: string | null
  banner_url?: string | null
  badge_ids?: string[]
}

export interface ReplyStats {
  total: number
  maxPerReview: number
}

export interface RatingReply {
  id: number
  rating_id: number
  user_id: string
  body: string
  created_at: string
  profile: Pick<Profile, 'username' | 'avatar_url' | 'rank_points' | 'is_pro'> | null
}
