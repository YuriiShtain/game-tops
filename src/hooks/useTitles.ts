import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import type { Category } from '../lib/categories'
import type { Title } from '../lib/types'
import { useCatalogStore } from '../store/catalogStore'

const PAGE_SIZE = 24

export function useTitles(category: Category) {
  const search = useCatalogStore((state) => state.search)
  const platform = useCatalogStore((state) => state.platform)
  const year = useCatalogStore((state) => state.year)
  const sort = useCatalogStore((state) => state.sort)
  const page = useCatalogStore((state) => state.page)

  const [debouncedSearch, setDebouncedSearch] = useState(search)
  const [items, setItems] = useState<Title[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search), 300)
    return () => window.clearTimeout(timer)
  }, [search])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    api
      .getTitles({
        search: debouncedSearch,
        category,
        platform: category === 'game' ? platform : 'all',
        year,
        sort,
        page,
        pageSize: PAGE_SIZE,
      })
      .then((result) => {
        if (cancelled) return
        setItems(result.items)
        setTotal(result.total)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setItems([])
        setTotal(0)
        setError(err instanceof Error ? err.message : 'Не удалось загрузить каталог.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [category, debouncedSearch, platform, year, sort, page])

  return {
    items,
    total,
    loading,
    error,
    page,
    pageSize: PAGE_SIZE,
    totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
  }
}
