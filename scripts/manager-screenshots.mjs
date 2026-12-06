// Screenshots of the real Storybook UI (manager + sidebar + addon panel), not only iframe.html.
// Usage: CHROMIUM_PATH=... node scripts/manager-screenshots.mjs <storybook-url> <out-dir> <prefix>
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'

const [base = 'http://localhost:6006', out = 'docs/screenshots/storybook-ui', prefix = 'after'] = process.argv.slice(2)
mkdirSync(out, { recursive: true })
const views = [
  ['home', '/'],
  ['button-docs', '/?path=/docs/components-stvbutton--docs'],
  ['button-playground', '/?path=/story/components-stvbutton--playground'],
  ['button-all-states', '/?path=/story/components-stvbutton--all-states'],
  ['button-on-ink', '/?path=/story/components-stvbutton--on-ink'],
  ['grid-cell-docs', '/?path=/docs/components-stvgridcell--docs'],
  ['grid-cell-all-states', '/?path=/story/components-stvgridcell--all-states'],
  ['tag-all-states', '/?path=/story/components-stvbadge--all-states'],
  ['marker-all-states', '/?path=/story/components-stvlink--all-states'],
  ['foundations-colour', '/?path=/story/foundations--colour'],
  ['foundations-colour-390', '/?path=/story/foundations--colour&globals=viewport.value:mobile390'],
  ['foundations-type', '/?path=/story/foundations--type'],
  ['foundations-grid', '/?path=/story/foundations--grid'],
  ['foundations', '/?path=/story/foundations--overview'],
  ['foundations-390', '/?path=/story/foundations--overview&globals=viewport.value:mobile390'],
  ['button-all-states-390', '/?path=/story/components-stvbutton--all-states&globals=viewport.value:mobile390'],
]
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
for (const width of [1440, 1280]) {
  // Fresh context per width: no persisted layout or checklist state from earlier runs.
  const ctx = await browser.newContext({ viewport: { width, height: 900 } })
  const page = await ctx.newPage()
  for (const [name, path] of views) {
    if (width === 1280 && name.endsWith('-390')) continue
    await page.goto(base + path, { waitUntil: 'networkidle' })
    await page.waitForTimeout(2500)
    await page.screenshot({ path: `${out}/${prefix}-${name}-${width}.png` })
  }
  await ctx.close()
}
await browser.close()
