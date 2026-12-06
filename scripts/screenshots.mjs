// Screenshots of every story at 1440 and 390 px from a running Storybook (dev or static).
// Usage: node scripts/screenshots.mjs <storybook-url> <out-dir> [--docs]
//   --docs also writes the Foundations overview and each "All states" story to docs/screenshots/.
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'

const [base = 'http://localhost:6006', out = 'docs/screenshots/all', flag] = process.argv.slice(2)
mkdirSync(out, { recursive: true })
const index = await (await fetch(`${base}/index.json`)).json()
const stories = Object.values(index.entries).filter((e) => e.type === 'story')
// CHROMIUM_PATH lets you reuse an installed Chromium instead of `npx playwright install`.
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
const widths = [1440, 390]
for (const width of widths) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 1 })
  for (const s of stories) {
    await page.goto(`${base}/iframe.html?id=${s.id}&viewMode=story`, { waitUntil: 'networkidle' })
    await page.waitForSelector('#storybook-root > *')
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(150)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    if (overflow > 0) console.warn(`page overflow ${overflow}px: ${s.id} @${width}`)
    await page.screenshot({ path: `${out}/${s.id}--${width}.png`, fullPage: true })
    if (flag === '--docs' && (s.name === 'All states' || s.id === 'foundations--overview')) {
      const name = s.id.replace(/--all-states$/, '').replace(/^components-/, '')
      await page.screenshot({ path: `docs/screenshots/${name}-${width}.png`, fullPage: true })
    }
  }
  await page.close()
}
await browser.close()
console.log(`${stories.length} stories × ${widths.length} widths`)
