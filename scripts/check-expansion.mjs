#!/usr/bin/env node
/**
 * Verify that the media/admin migration is applied to the live database.
 * Run after 20261201000100_media_admin_ranks.sql.
 */

import { readFileSync } from 'node:fs'

const env = Object.fromEntries(
  readFileSync('.env.local', 'utf8')
    .split(/\r?\n/)
    .filter((line) => line.trim() && !line.trim().startsWith('#'))
    .map((line) => {
      const index = line.indexOf('=')
      return [line.slice(0, index).trim(), line.slice(index + 1).trim()]
    }),
)
const base = env.VITE_SUPABASE_URL
const key = env.VITE_SUPABASE_ANON_KEY

if (!base || !key) {
  console.error('Нет VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY в .env.local')
  process.exit(1)
}

const headers = { apikey: key, Authorization: `Bearer ${key}` }

async function check(path, label) {
  const response = await fetch(`${base}/rest/v1/${path}`, { headers })
  const body = await response.text()
  if (response.ok) {
    console.log(`✅ ${label}`)
    return true
  }
  console.log(`❌ ${label}: ${body.slice(0, 240)}`)
  return false
}

const titles = await check('titles?select=id,category&limit=1', 'titles.category')
const profiles = await check(
  'profiles?select=id,role,is_blocked&limit=1',
  'profiles.role / is_blocked',
)

if (!titles || !profiles) {
  console.log('')
  console.log('Примени миграцию supabase/migrations/20261201000100_media_admin_ranks.sql')
  process.exit(1)
}

const titlesResponse = await fetch(`${base}/rest/v1/titles?select=id&limit=1`, {
  headers: { ...headers, Prefer: 'count=exact', Range: '0-0' },
})
const profilesResponse = await fetch(`${base}/rest/v1/profiles?select=id&limit=1`, {
  headers: { ...headers, Prefer: 'count=exact', Range: '0-0' },
})
console.log(`titles: ${titlesResponse.headers.get('content-range')}`)
console.log(`profiles: ${profilesResponse.headers.get('content-range')}`)
console.log('Миграция применена.')
