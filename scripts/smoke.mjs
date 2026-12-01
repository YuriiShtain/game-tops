import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'

const base = process.env.BASE_URL ?? 'http://localhost:5173'
const executablePath =
  process.env.CHROME_PATH ?? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const outDir = path.resolve('artifacts')
await mkdir(outDir, { recursive: true })

const browser = await chromium.launch({ executablePath, headless: true })
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  deviceScaleFactor: 1,
})
const page = await context.newPage()
const errors = []
const watch = (target) => {
  target.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))
  target.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`)
  })
}
watch(page)

async function primePage(target) {
  await target.evaluate(async () => {
    const step = 650
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y)
      await new Promise((resolve) => setTimeout(resolve, 70))
    }
    window.scrollTo(0, 0)
  })
  await target.waitForTimeout(400)
}

async function shot(name, fullPage = true) {
  await shotPage(page, name, fullPage)
}

async function shotPage(target, name, fullPage = true) {
  await target.screenshot({ path: path.join(outDir, `${name}.png`), fullPage })
  console.log(`screenshot: ${name}.png`)
}

try {
  await page.goto(base, { waitUntil: 'networkidle' })
  await page.getByRole('heading', { name: /СОБИРАЙ/i }).waitFor()
  const isDemo = (await page.getByText('DEMO', { exact: true }).count()) > 0
  console.log(`mode: ${isDemo ? 'demo' : 'live Supabase'}`)
  await primePage(page)
  await shot('home-desktop')

  await page.locator('a[href="/catalog"]').first().click()
  await page.waitForURL('**/catalog')
  await page.locator('a[href^="/titles/"]').first().waitFor()
  await primePage(page)
  const cards = await page.locator('a[href^="/titles/"]').count()
  console.log(`catalog cards: ${cards}`)
  await shot('catalog-desktop')

  await page.locator('a[href^="/titles/"]').first().click()
  await page.waitForURL(/\/titles\/\d+/)
  await page.getByRole('heading', { name: /./ }).first().waitFor()
  await shot('title-desktop')

  await page.goto(`${base}/login`, { waitUntil: 'networkidle' })
  await shot('login-desktop')

  if (isDemo) {
    await page.goto(`${base}/tops/1`, { waitUntil: 'networkidle' })
    await page.getByRole('heading', { name: 'Лучшие RPG десятилетия' }).waitFor()
    await page.locator('ol li').first().waitFor()
    await shot('top-list-desktop')

    await page.goto(`${base}/login`, { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: 'Войти как PlayerOne' }).click()
    await page.waitForURL('**/profile')
    await page.getByText('@playerone').waitFor()
    await shot('profile-desktop')

    await page.getByRole('button', { name: 'Новый топ' }).click()
    await page.getByRole('dialog').waitFor()
    await page.locator('#top-name').fill('Тестовый топ для проверки')
    await page.locator('#top-description').fill('Создан автоматическим smoke-тестом.')
    await page.locator('#top-search').fill('Hades')
    await page.getByRole('button', { name: /Hades/i }).first().click()
    await page.screenshot({ path: path.join(outDir, 'top-form.png'), fullPage: true })
    await page.getByRole('button', { name: 'Создать топ', exact: true }).click()
    await page.getByText('Тестовый топ для проверки').waitFor()
    await shot('profile-with-top')
  } else {
    console.log('auth/top scenario: skipped in live mode (use a dedicated test account)')
  }

  const mobile = await context.newPage()
  watch(mobile)
  await mobile.setViewportSize({ width: 390, height: 844 })
  await mobile.goto(base, { waitUntil: 'networkidle' })
  await mobile.getByRole('heading', { name: /СОБИРАЙ/i }).waitFor()
  await primePage(mobile)
  await mobile.screenshot({ path: path.join(outDir, 'home-mobile.png'), fullPage: true })
  console.log('screenshot: home-mobile.png')
  await mobile.getByRole('button', { name: 'Открыть меню' }).click()
  await mobile.screenshot({ path: path.join(outDir, 'menu-mobile.png') })
  console.log('screenshot: menu-mobile.png')

  if (isDemo) {
    // Fresh user: protected route redirect, registration, rating, rank growth.
    const fresh = await browser.newContext({ viewport: { width: 1280, height: 900 } })
    const newcomer = await fresh.newPage()
    watch(newcomer)
    await newcomer.goto(`${base}/profile`, { waitUntil: 'networkidle' })
    await newcomer.waitForURL('**/login')
    console.log('auth guard: /profile redirected to /login')

    await newcomer.goto(`${base}/login?mode=register`, { waitUntil: 'networkidle' })
    await newcomer.locator('#username').fill('SmokeNewcomer')
    await newcomer.locator('#email').fill('smoke-newcomer@example.com')
    await newcomer.locator('#password').fill('password123')
    await newcomer.getByRole('button', { name: 'Создать аккаунт' }).click()
    await newcomer.waitForURL('**/profile')
    await newcomer.getByText('@smokenewcomer').waitFor()
    console.log('registration: profile created and opened')

    await newcomer.goto(`${base}/titles/1`, { waitUntil: 'networkidle' })
    await newcomer.locator('input[type="range"]').evaluate((element) => {
      element.value = '8'
      element.dispatchEvent(new Event('input', { bubbles: true }))
      element.dispatchEvent(new Event('change', { bubbles: true }))
    })
    await newcomer.locator('#comment').fill('Проверка сохранения оценки из smoke-теста.')
    await newcomer.getByRole('button', { name: 'Сохранить оценку' }).click()
    await newcomer.getByText('Оценка сохранена').waitFor()
    await newcomer.goto(`${base}/profile`, { waitUntil: 'networkidle' })
    await newcomer.getByText('Новичок').first().waitFor()
    console.log('rating: saved and rank rendered for a new user')
  }

  console.log('errors:', errors.length)
  errors.forEach((error) => console.log(`  ${error}`))
  if (errors.length > 0) process.exitCode = 1
} finally {
  await browser.close()
}
