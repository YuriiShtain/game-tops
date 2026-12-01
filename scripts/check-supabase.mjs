import { chromium } from 'playwright-core'
import { readFileSync } from 'node:fs'
import path from 'node:path'

const env = Object.fromEntries(
  readFileSync('.env.local', 'utf8')
    .split(/\r?\n/)
    .filter((line) => line.trim() && !line.trim().startsWith('#'))
    .map((line) => {
      const index = line.indexOf('=')
      return [line.slice(0, index).trim(), line.slice(index + 1).trim()]
    }),
)
const url = env.VITE_SUPABASE_URL
const key = env.VITE_SUPABASE_ANON_KEY
const base = process.env.BASE_URL ?? 'http://localhost:5173'
const executablePath =
  process.env.CHROME_PATH ?? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'

const browser = await chromium.launch({ executablePath, headless: true })
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
const errors = []
page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))
page.on('console', (message) => {
  if (message.type() === 'error') errors.push(`console: ${message.text()}`)
})

try {
  await page.goto(base, { waitUntil: 'networkidle' })
  await page.getByRole('heading', { name: /СОБИРАЙ/i }).waitFor()
  console.log('demo badge:', (await page.getByText('DEMO', { exact: true }).count()) > 0)
  await page.screenshot({ path: path.resolve('artifacts/live-home.png'), fullPage: true })

  const result = await page.evaluate(async ({ url, key }) => {
    const headers = { apikey: key, Authorization: `Bearer ${key}` }
    const out = {}
    for (const table of ['profiles', 'titles', 'ratings', 'top_lists', 'top_list_items']) {
      try {
        const response = await fetch(`${url}/rest/v1/${table}?select=*&limit=1`, { headers })
        const text = await response.text()
        out[table] = { status: response.status, body: text.slice(0, 300) }
      } catch (error) {
        out[table] = { error: String(error) }
      }
    }
    try {
      const response = await fetch(`${url}/auth/v1/settings`, { headers })
      out.auth = { status: response.status, body: await response.text() }
    } catch (error) {
      out.auth = { error: String(error) }
    }
    return out
  }, { url, key })

  for (const [name, value] of Object.entries(result)) {
    console.log(`${name}: ${value.status ?? 'ERR'} ${value.body ?? value.error ?? ''}`)
  }
  console.log('page errors:', errors.length)
  errors.forEach((error) => console.log(' ', error))
} finally {
  await browser.close()
}
