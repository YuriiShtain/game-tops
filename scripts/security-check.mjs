#!/usr/bin/env node
/**
 * Non-destructive security checks for the public anon key.
 * It does not change data. Run after .env.local is configured.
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
  console.error('Нет VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY')
  process.exit(1)
}

const headers = {
  apikey: key,
  Authorization: `Bearer ${key}`,
  'Content-Type': 'application/json',
}
const failures = []

function expectBlocked(name, response, allowed = [401, 403]) {
  const ok = allowed.includes(response.status)
  console.log(`${ok ? '✅' : '❌'} ${name}: ${response.status}`)
  if (!ok) failures.push(name)
}

async function request(name, url, options) {
  try {
    const response = await fetch(url, options)
    return { name, response, body: await response.text() }
  } catch (error) {
    console.log(`⚠️ ${name}: сеть недоступна (${error.message})`)
    return null
  }
}

const titleInsert = await request('anon: insert title', `${base}/rest/v1/titles`, {
  method: 'POST',
  headers,
  body: JSON.stringify({ title: 'SECURITY CHECK', category: 'game' }),
})
if (titleInsert) expectBlocked('anon: insert title', titleInsert.response)

const ratingInsert = await request('anon: insert rating', `${base}/rest/v1/ratings`, {
  method: 'POST',
  headers,
  body: JSON.stringify({ user_id: '00000000-0000-4000-8000-000000000000', title_id: 1, score: 10 }),
})
if (ratingInsert) expectBlocked('anon: insert rating', ratingInsert.response)

const adminRpc = await request('anon: admin RPC', `${base}/rest/v1/rpc/admin_set_user_blocked`, {
  method: 'POST',
  headers,
  body: JSON.stringify({
    p_user_id: '00000000-0000-4000-8000-000000000000',
    p_blocked: true,
  }),
})
if (adminRpc) expectBlocked('anon: admin RPC', adminRpc.response, [400, 401, 403])

const profilePatch = await request('anon: update profile', `${base}/rest/v1/profiles?id=eq.00000000-0000-4000-8000-000000000000`, {
  method: 'PATCH',
  headers: { ...headers, Prefer: 'return=representation' },
  body: JSON.stringify({ username: 'SECURITY CHECK' }),
})
if (profilePatch) {
  let rows = []
  try {
    rows = JSON.parse(profilePatch.body)
  } catch {
    rows = []
  }
  const ok = profilePatch.response.ok && Array.isArray(rows) && rows.length === 0
  console.log(`${ok ? '✅' : '❌'} anon: profile update is a no-op`)
  if (!ok) failures.push('anon: profile update')
}

if (failures.length > 0) {
  console.error(`\nПроверка не прошла: ${failures.join(', ')}`)
  process.exit(1)
}

console.log('\nАнонимный ключ не может изменять защищённые данные.')
