import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const destination = fileURLToPath(new URL('./', import.meta.url))
await mkdir(destination, { recursive: true })
const browser = await chromium.launch({ channel: 'msedge', headless: true })
const base = 'https://danielzanbaltazar.com/'

async function settle(page) {
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(3000)
}
async function shot(page, name) {
  await settle(page)
  await page.keyboard.press('Escape')
  const dismiss = page.locator('button:visible').filter({ hasText: /^[×✕]$/ }).first()
  if (await dismiss.isVisible()) await dismiss.click({ timeout: 1500 }).catch(() => {})
  await page.waitForTimeout(450)
  await page.screenshot({ path: destination + name + '.png', timeout: 25000 })
}

try {
  const context = await browser.newContext()
  for (const width of [1440, 390]) {
    const page = await context.newPage()
    await page.setViewportSize({ width, height: width === 390 ? 844 : 960 })
    await page.goto(base, { waitUntil: 'domcontentloaded', timeout: 60000 })
    const heading = page.getByRole('heading', { name: /custom business software/i }).first()
    await heading.waitFor({ timeout: 45000 })
    await page.waitForLoadState('load')
    await settle(page)
    console.log(width, await heading.evaluate(el => ({
      font: getComputedStyle(el).font,
      typeColor: getComputedStyle(el).color,
      background: getComputedStyle(document.body).backgroundColor,
      margins: el.getBoundingClientRect().x,
      bodyFont: getComputedStyle(document.body).fontFamily
    })))
    await shot(page, width === 390 ? 'mobile' : 'desktop')
    if (width === 1440) {
      const theme = page.locator('button[aria-label*="theme" i],button[aria-label*="dark" i],button[title*="dark" i]').filter({visible:true}).first()
      if (await theme.isVisible()) {
        await theme.click()
        await shot(page, 'dark-theme')
        await page.locator('button[aria-label*="theme" i],button[aria-label*="light" i],button[title*="light" i]').filter({visible:true}).first().click({ timeout: 3000 }).catch(() => {})
      }
      for (const [name, expression] of [['projects', /case studies/i], ['contact', /contact/i]]) {
        const navLink = page.locator('header a,nav a').filter({hasText:expression}).filter({visible:true}).first()
        const href = await navLink.getAttribute('href')
        const hash = new URL(href, base).hash
        const section = page.locator(hash)
        if (await section.count()) {
          await section.evaluate(el => window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - 105, behavior: 'instant' }))
          await shot(page, name)
        }
      }
      const caseUrl = await page.locator('a[href*="/projects/"]').first().getAttribute('href')
      if (caseUrl) {
        const next = new URL(caseUrl, base)
        if (next.origin === new URL(base).origin) {
          const response = await page.goto(next.href, { waitUntil: 'domcontentloaded', timeout: 60000 })
          console.log('Case study', next.pathname, response.status(), await page.locator('h1,h2').allTextContents())
          await shot(page, 'case-study')
        }
      }
    }
    await page.close()
  }
} finally {
  await browser.close()
}
