#!/usr/bin/env node
/**
 * Import games from RAWG into Supabase.
 *
 * Usage:
 *   cp .env.import.example .env.import
 *   # fill RAWG_API_KEY, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
 *   npm run import:games
 *
 * Optional: GAMES_LIMIT=500, RAWG_PAGE_SIZE=40.
 *
 * The service role key is used only by this local script. Never expose it in
 * Vite variables (anything starting with VITE_) or commit it to git.
 */

import { createClient } from '@supabase/supabase-js'

const RAWG_BASE = 'https://api.rawg.io/api/games'
const supabaseUrl = process.env.SUPABASE_URL?.trim()
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
const rawgKey = process.env.RAWG_API_KEY?.trim()
const gamesLimit = Number(process.env.GAMES_LIMIT ?? 500)
const pageSize = Math.min(40, Math.max(1, Number(process.env.RAWG_PAGE_SIZE ?? 40)))

if (!supabaseUrl || !serviceRoleKey || !rawgKey) {
  console.error(
    [
      'Не хватает переменных окружения.',
      'Нужны SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY и RAWG_API_KEY.',
      'Скопируй .env.import.example в .env.import и заполни значения.',
    ].join('\n'),
  )
  process.exit(1)
}

if (!Number.isFinite(gamesLimit) || gamesLimit < 1) {
  console.error('GAMES_LIMIT должен быть положительным числом.')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
})

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function fetchJson(url, attempt = 1) {
  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
      'User-Agent': 'GameTopsImport/1.0 (educational MVP)',
    },
  })

  if (response.status === 429 || response.status >= 500) {
    if (attempt <= 4) {
      const wait = attempt * 1200
      console.warn(`RAWG ответил ${response.status}. Повтор через ${wait} мс…`)
      await sleep(wait)
      return fetchJson(url, attempt + 1)
    }
  }

  if (!response.ok) {
    const body = await response.text().catch(() => '')
    throw new Error(`RAWG ${response.status}: ${body.slice(0, 300)}`)
  }

  return response.json()
}

function mapGame(game) {
  const platforms = Array.isArray(game.platforms)
    ? [...new Set(game.platforms.map((entry) => entry?.platform?.name).filter(Boolean))]
    : []
  const year = game.released ? Number(String(game.released).slice(0, 4)) : null

  return {
    rawg_id: game.id,
    title: String(game.name ?? '').trim(),
    year: Number.isFinite(year) && year >= 1950 && year <= 2100 ? year : null,
    platform: platforms.join(', ') || null,
    poster_url: game.background_image || null,
    description: game.description_raw?.trim() || null,
  }
}

async function main() {
  console.log(`Импорт до ${gamesLimit} игр из RAWG (по ${pageSize} на страницу).`)

  const games = []
  let page = 1

  while (games.length < gamesLimit) {
    const params = new URLSearchParams({
      key: rawgKey,
      page: String(page),
      page_size: String(pageSize),
      ordering: '-rating,-metacritic',
    })
    const data = await fetchJson(`${RAWG_BASE}?${params.toString()}`)
    const results = Array.isArray(data.results) ? data.results : []
    if (results.length === 0) break

    for (const game of results) {
      if (games.length >= gamesLimit) break
      if (!game?.id || !game?.name) continue
      games.push(mapGame(game))
    }

    console.log(`  страница ${page}: всего собрано ${games.length}`)
    if (!data.next) break
    page += 1
    await sleep(300)
  }

  // Defensive dedupe: RAWG should not return duplicate ids, but upsert also
  // protects us from running the script twice.
  const unique = [...new Map(games.map((game) => [game.rawg_id, game])).values()]
  if (unique.length === 0) {
    console.error('RAWG не вернул ни одной игры.')
    process.exit(1)
  }

  console.log(`Записываем ${unique.length} игр в Supabase…`)

  for (let index = 0; index < unique.length; index += 100) {
    const batch = unique.slice(index, index + 100)
    const { error } = await supabase.from('titles').upsert(batch, { onConflict: 'rawg_id' })
    if (error) {
      console.error(`Ошибка на батче ${index / 100 + 1}:`, error.message)
      process.exit(1)
    }
    console.log(`  сохранено ${Math.min(index + batch.length, unique.length)} / ${unique.length}`)
  }

  const { count, error } = await supabase
    .from('titles')
    .select('*', { count: 'exact', head: true })
  if (error) {
    console.warn('Импорт завершён, но не удалось посчитать строки:', error.message)
  } else {
    console.log(`Готово. В таблице titles сейчас ${count} строк.`)
  }
}

main().catch((error) => {
  console.error('Импорт упал:', error instanceof Error ? error.message : error)
  process.exit(1)
})
