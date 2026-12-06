// The StvCard stories in the real Storybook manager at 1440, 1280 and 390 (Mobile 390 viewport in a
// 1440 window), plus docs/screenshots/stvcard-censored-1440.png (Row) and -390.png (Censored · mobile).
// Usage: CHROMIUM_PATH=... node scripts/censored-shots.mjs <storybook-url> [manager-out-dir]
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'

const [base = 'http://localhost:6006', out = 'storybook-shots/project-card'] = process.argv.slice(2)
mkdirSync(out, { recursive: true })
const stories = ['playground', 'disabled', 'censored', 'censored-mobile', 'row']
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
for (const width of [1440, 1280, 390]) {
  const ctx = await browser.newContext({ viewport: { width: width === 390 ? 1440 : width, height: 1000 } })
  const page = await ctx.newPage()
  for (const s of stories) {
    if (s === 'censored-mobile' && width !== 390) continue
    const g = width === 390 ? '&globals=viewport.value:mobile390' : ''
    await page.goto(`${base}/?path=/story/components-stvcard--${s}${g}`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(2000)
    await page.screenshot({ path: `${out}/${s}-${width}.png` })
    if (s === 'row' && width === 1440) await page.screenshot({ path: 'docs/screenshots/stvcard-censored-1440.png' })
    if (s === 'censored-mobile') await page.screenshot({ path: 'docs/screenshots/stvcard-censored-390.png' })
  }
  await ctx.close()
}
await browser.close()
