export type PlatformFilter = 'all' | 'pc' | 'playstation' | 'xbox' | 'nintendo'

export type CatalogSort = 'rating' | 'year' | 'title'

export interface Profile {
  id: string
  username: string
  avatar_url: string | null
  rank_points: number
  created_at: string
}

export interface Title {
  id: number
  rawg_id: number | null
  title: string
  year: number | null
  platform: string | null
  poster_url: string | null
  description: string | null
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

export interface RatingWithProfile extends Rating {
  profile: Pick<Profile, 'username' | 'avatar_url'> | null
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
  profile?: Pick<Profile, 'username' | 'avatar_url'> | null
}

export interface TitlesPage {
  items: Title[]
  total: number
}

export interface CommunityStats {
  titles: number
  ratings: number
  topLists: number
}

export interface TitleFilters {
  search?: string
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
}
