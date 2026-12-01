#!/usr/bin/env node
/**
 * Import movies, series and anime into Supabase.
 *
 * Usage:
 *   npm run import:media
 *   npm run import:media -- movies
 *   npm run import:media -- series anime
 *
 * Sources (no extra API key):
 *   - Cinemeta (Stremio metadata) for movies and series;
 *   - AniList GraphQL for anime.
 *
 * Requires the media/admin migration and SUPABASE_SERVICE_ROLE_KEY in .env.import.
 */

import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_URL?.trim()
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
const limit = Math.max(1, Math.min(100, Number(process.env.MEDIA_LIMIT ?? 50)))
const args = process.argv.slice(2)
const dryRun = args.includes('--dry-run') || process.env.DRY_RUN === '1'
const requested = args.filter((arg) => !arg.startsWith('--'))
const targets = requested.length > 0 ? requested : ['movies', 'series', 'anime']

if (!supabaseUrl || (!serviceRoleKey && !dryRun)) {
  console.error(
    [
      'Не хватает переменных окружения.',
      'Нужны SUPABASE_URL и SUPABASE_SERVICE_ROLE_KEY в .env.import.',
      'Для проверки без записи: npm run import:media -- --dry-run',
    ].join('\n'),
  )
  process.exit(1)
}

const supabase = serviceRoleKey
  ? createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
  : null

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function fetchJson(url, options, attempt = 1) {
  let response
  try {
    response = await fetch(url, {
      ...options,
      headers: {
        Accept: 'application/json',
        'User-Agent': 'GameTopsMediaImport/1.0 (educational MVP)',
        ...(options?.headers ?? {}),
      },
    })
  } catch (error) {
    if (attempt <= 4) {
      const wait = attempt * 1200
      console.warn(`Сетевая ошибка (${error.message}). Повтор через ${wait} мс…`)
      await sleep(wait)
      return fetchJson(url, options, attempt + 1)
    }
    throw error
  }

  if (response.status === 429 || response.status >= 500) {
    if (attempt <= 4) {
      const wait = attempt * 1500
      console.warn(`Источник ответил ${response.status}. Повтор через ${wait} мс…`)
      await sleep(wait)
      return fetchJson(url, options, attempt + 1)
    }
  }

  if (!response.ok) {
    throw new Error(`${response.status} ${url}: ${(await response.text()).slice(0, 300)}`)
  }
  return response.json()
}

function cleanDescription(value) {
  if (!value) return null
  return String(value)
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function cinemetaTitle(meta, category) {
  const imdbId = meta.imdb_id || meta.id
  const yearValue = meta.releaseInfo || meta.year || meta.released
  const yearMatch = String(yearValue ?? '').match(/\d{4}/)
  return {
    category,
    external_source: 'cinemeta',
    external_id: imdbId,
    title: meta.name,
    year: yearMatch ? Number(yearMatch[0]) : null,
    platform: null,
    poster_url: imdbId
      ? `https://images.metahub.space/poster/large/${imdbId}/img`
      : meta.poster ?? null,
    description: cleanDescription(meta.description),
    genres: Array.isArray(meta.genres) ? meta.genres.join(', ') : null,
  }
}

async function importCinemeta(kind, category) {
  const url = `https://v3-cinemeta.strem.io/catalog/${kind}/top.json`
  const data = await fetchJson(url)
  const metas = Array.isArray(data.metas) ? data.metas.slice(0, limit) : []
  const rows = metas
    .filter((meta) => meta?.name && (meta.imdb_id || meta.id))
    .map((meta) => cinemetaTitle(meta, category))
  console.log(`${category}: получено ${rows.length} из Cinemeta`)
  return rows
}

const ANILIST_QUERY = `
  query GameTopsAnime($page: Int!, $perPage: Int!) {
    Page(page: $page, perPage: $perPage) {
      media(type: ANIME, sort: POPULARITY_DESC, isAdult: false) {
        id
        title { romaji english }
        coverImage { extraLarge large }
        startDate { year }
        description(asHtml: false)
        genres
      }
    }
  }
`

async function importAnime() {
  const rows = []
  const perPage = 50
  for (let page = 1; rows.length < limit; page += 1) {
    const data = await fetchJson('https://graphql.anilist.co', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: ANILIST_QUERY,
        variables: { page, perPage },
      }),
    })
    const media = data?.data?.Page?.media ?? []
    if (media.length === 0) break
    for (const item of media) {
      if (rows.length >= limit) break
      rows.push({
        category: 'anime',
        external_source: 'anilist',
        external_id: String(item.id),
        title: item.title?.english || item.title?.romaji || 'Без названия',
        year: item.startDate?.year ?? null,
        platform: null,
        poster_url: item.coverImage?.extraLarge || item.coverImage?.large || null,
        description: cleanDescription(item.description),
        genres: Array.isArray(item.genres) ? item.genres.join(', ') : null,
      })
    }
    if (!data?.data?.Page?.pageInfo?.hasNextPage && media.length < perPage) break
    await sleep(350)
  }
  console.log(`anime: получено ${rows.length} из AniList`)
  return rows
}

async function save(rows) {
  if (rows.length === 0 || !supabase) return
  for (let index = 0; index < rows.length; index += 50) {
    const batch = rows.slice(index, index + 50)
    const { error } = await supabase
      .from('titles')
      .upsert(batch, { onConflict: 'external_source,external_id' })
    if (error) {
      console.error(
        'Ошибка записи. Проверь, что SQL-миграция media/admin применена:',
        error.message,
      )
      process.exit(1)
    }
    console.log(`  сохранено ${Math.min(index + batch.length, rows.length)} / ${rows.length}`)
  }
}

async function main() {
  console.log(
    `${dryRun ? 'Проверка импорта' : 'Импорт медиа'}: ${targets.join(', ')}, лимит ${limit} на категорию.`,
  )
  const rows = []

  if (targets.includes('movies')) {
    rows.push(...(await importCinemeta('movie', 'movie')))
  }
  if (targets.includes('series')) {
    rows.push(...(await importCinemeta('series', 'series')))
  }
  if (targets.includes('anime')) {
    rows.push(...(await importAnime()))
  }

  if (dryRun) {
    console.log(`Проверка завершена: ${rows.length} строк готовы к импорту.`)
    for (const row of rows.slice(0, 3)) {
      console.log(`  ${row.category}: ${row.title} (${row.year ?? '—'}) — ${row.poster_url}`)
    }
    return
  }

  await save(rows)
  if (!supabase) return
  const { count, error } = await supabase
    .from('titles')
    .select('*', { count: 'exact', head: true })
  if (error) console.warn('Не удалось посчитать строки:', error.message)
  else console.log(`Готово. В titles сейчас ${count} строк.`)
}

main().catch((error) => {
  console.error('Импорт медиа упал:', error instanceof Error ? error.message : error)
  process.exit(1)
})
