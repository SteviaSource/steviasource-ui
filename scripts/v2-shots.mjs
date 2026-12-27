// Screenshots and overflow checks for the V2 components.
// Usage: CHROMIUM_PATH=... node scripts/v2-shots.mjs <storybook-url> [manager-out-dir]
//   Writes each component's "All states" (main story) at 1440 and 390 px to docs/screenshots/v2/
//   and, with a manager-out-dir, every V2 story in the real Storybook manager at 1440, 1280 and 390.
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'

const [base = 'http://localhost:6006', managerOut] = process.argv.slice(2)
const out = 'docs/screenshots/v2'
mkdirSync(out, { recursive: true })
const components = [
  'stvnavbar', 'stvfooter', 'stvlabelvaluepair', 'stvtimelineentry', 'stvbullet', 'stveducation', 'stvicontile', 'stvcomment',
  'stvbadgelist', 'project-media-stvphoneframe', 'project-media-stvterminal', 'stvpager', 'stvcarousel',
  'stvheader', 'stvstlviewer', 'stvstlcard', 'stvstlmedia', 'stvprintviewer',
  'stvsection', 'stvbreadcrumb', 'stvpagetitle', 'stvprocess', 'stvstatus', 'stvmediaband', 'stvctacell', 'stvdivider', 'stvskiplink',
]
const index = await (await fetch(`${base}/index.json`)).json()
const stories = Object.values(index.entries).filter(
  (e) => e.type === 'story' && components.some((c) => e.id.startsWith(`components-${c}--`)),
)
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
let problems = 0

// Elements wider than the page or sticking out of it (ignores intentional scrollers and their content).
const overflowCheck = () => {
  const vw = document.documentElement.clientWidth
  const bad = []
  const scrollers = [...document.querySelectorAll('*')].filter((el) => {
    const cs = getComputedStyle(el)
    return /auto|scroll|hidden|clip/.test(cs.overflowX) && el !== document.documentElement && el !== document.body
  })
  for (const el of document.querySelectorAll('#storybook-root *')) {
    if (scrollers.some((s) => s !== el && s.contains(el))) continue
    const r = el.getBoundingClientRect()
    if (r.width && (r.right > vw + 0.5 || r.left < -0.5)) bad.push(`${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]} ${Math.round(r.left)}..${Math.round(r.right)}`)
  }
  return { page: document.documentElement.scrollWidth - vw, bad: bad.slice(0, 5) }
}

for (const width of [1440, 390]) {
  const page = await browser.newPage({ viewport: { width, height: 900 } })
  for (const s of stories) {
    await page.goto(`${base}/iframe.html?id=${s.id}&viewMode=story`, { waitUntil: 'networkidle' })
    await page.waitForSelector('#storybook-root > *')
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(200)
    const o = await page.evaluate(overflowCheck)
    if (o.page > 0 || o.bad.length) {
      problems++
      console.log(`OVERFLOW ${s.id} @${width}: page ${o.page}px`, o.bad)
    }
    if (s.name === 'All states') {
      const name = s.id.replace(/^components-/, '').replace(/^project-media-/, '').replace(/--all-states$/, '')
      await page.screenshot({ path: `${out}/${name}-${width}.png`, fullPage: true })
    }
  }
  await page.close()
}

if (managerOut) {
  mkdirSync(managerOut, { recursive: true })
  for (const width of [1440, 1280, 390]) {
    const ctx = await browser.newContext({ viewport: { width: width === 390 ? 1440 : width, height: 900 } })
    const page = await ctx.newPage()
    for (const s of stories) {
      const g = width === 390 ? '&globals=viewport.value:mobile390' : ''
      await page.goto(`${base}/?path=/story/${s.id}${g}`, { waitUntil: 'networkidle' })
      await page.waitForTimeout(1500)
      await page.screenshot({ path: `${managerOut}/${s.id}-${width}.png` })
    }
    await ctx.close()
  }
}
await browser.close()
console.log(`${stories.length} stories checked; ${problems ? `${problems} with overflow` : 'no overflow'}`)
process.exit(problems ? 1 : 0)
