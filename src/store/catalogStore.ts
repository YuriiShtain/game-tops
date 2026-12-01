import { create } from 'zustand'
import type { CatalogSort, PlatformFilter } from '../lib/types'

interface CatalogState {
  search: string
  platform: PlatformFilter
  year: number | null
  sort: CatalogSort
  page: number
  setSearch: (search: string) => void
  setPlatform: (platform: PlatformFilter) => void
  setYear: (year: number | null) => void
  setSort: (sort: CatalogSort) => void
  setPage: (page: number) => void
  reset: () => void
}

const initial = {
  search: '',
  platform: 'all' as PlatformFilter,
  year: null,
  sort: 'rating' as CatalogSort,
  page: 1,
}

export const useCatalogStore = create<CatalogState>((set) => ({
  ...initial,
  setSearch: (search) => set({ search, page: 1 }),
  setPlatform: (platform) => set({ platform, page: 1 }),
  setYear: (year) => set({ year, page: 1 }),
  setSort: (sort) => set({ sort, page: 1 }),
  setPage: (page) => set({ page }),
  reset: () => set(initial),
}))
