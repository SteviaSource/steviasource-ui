// Router links and the new building blocks: `to` on StvLink, StvButton, StvPager and StvNavBar with a router (the
// stand-in of the "With a router" story), StvGrid's fill span for StvCtaCell, StvBreadcrumb's hover nudge, StvSkipLink,
// StvMediaBand's ratio columns and StvProcess's arrows.
// Usage: CHROMIUM_PATH=... node scripts/router-check.mjs <storybook-url>
import { chromium } from 'playwright'

const base = process.argv[2] ?? 'http://localhost:6006'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
let failures = 0
const check = (ok, msg) => {
  if (!ok) failures++
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`)
}
const go = async (page, id) => {
  await page.goto(`${base}/iframe.html?id=${id}&viewMode=story`, { waitUntil: 'networkidle' })
  await page.waitForSelector('#storybook-root > *')
  await page.evaluate(() => document.fonts.ready)
}
const log = (page) => page.$eval('#router-log', (el) => el.textContent.trim().split('\n').filter(Boolean))

// ---- `to` with a router ---------------------------------------------------------------------------------------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await ctx.newPage()
  await go(page, 'components-stvlink--with-router')
  const href = (sel) => page.$eval(sel, (a) => a.getAttribute('href'))
  check((await href('#to-route')) === '/projects/todoz', 'to: a route gets the router href')
  check((await href('#to-anchor')) === '#target', 'to: an anchor keeps its "#…" href')
  check((await href('#to-external')) === 'https://example.com/', 'to: an external URL stays a plain href')
  const url = page.url()
  await page.click('#to-route')
  await page.waitForTimeout(200)
  check(page.url() === url && (await log(page)).at(-1) === 'push /projects/todoz', 'StvLink: a plain click pushes the route, no page load')
  await page.click('#btn-route')
  await page.waitForTimeout(200)
  check((await log(page)).at(-1) === 'push /#contact', 'StvButton: a plain click pushes the route')
  await page.click('#pager-route')
  await page.waitForTimeout(200)
  check((await log(page)).at(-1) === 'push /projects/mino', 'StvPager: a plain click pushes the route')
  const before = (await log(page)).length
  const [popup] = await Promise.all([ctx.waitForEvent('page', { timeout: 3000 }).catch(() => null), page.click('#to-route', { modifiers: ['Control'] })])
  await page.waitForTimeout(300)
  check((await log(page)).length === before, 'ctrl-click stays with the browser (no push)')
  await popup?.close()
  // anchor on the current route: scrolls, no push
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await page.click('#to-anchor')
  await page.waitForTimeout(200)
  check((await log(page)).at(-1) === 'push /projects/mino#target', 'anchor on another route: pushes path + hash')
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await page.click('#to-anchor')
  await page.waitForTimeout(1200)
  const top = await page.$eval('#target', (el) => Math.round(el.getBoundingClientRect().top))
  check((await log(page)).at(-1) === 'push /projects/mino#target' && top >= -2 && top <= 2, `anchor on the current route: scrolls to it without a push (top ${top})`)
  // nav: section link, then the language switch (switch before the push)
  await page.click('.stv-nav__bar .stv-nav__link >> nth=1')
  await page.waitForTimeout(200)
  check((await log(page)).at(-1) === 'push /#about', 'StvNavBar: a section link with `to` pushes the route')
  await page.click('.stv-nav__bar .stv-nav__lang-other')
  await page.waitForTimeout(200)
  const l = await log(page)
  check(l.at(-2) === 'switch EN' && l.at(-1) === 'push /en/page', 'StvNavBar: `switch` is emitted before the language route is pushed')
  check(page.url() === url, 'no page load during all of this')
  await ctx.close()
}

// ---- StvGrid fill span for StvCtaCell -------------------------------------------------------------------------
for (const [width, cols] of [[1440, 3], [900, 2], [390, 1]]) {
  const page = await browser.newPage({ viewport: { width, height: 900 } })
  await go(page, 'components-stvctacell--all-states')
  const rows = await page.$$eval('.stv-sheet', (sheets) =>
    sheets.slice(0, 3).map((s) => {
      const cta = s.querySelector('.stv-cta-cell')
      const r = cta.getBoundingClientRect()
      const sr = s.getBoundingClientRect()
      const cells = [...s.children].filter((c) => c !== cta)
      const lastTop = Math.max(...cells.map((c) => c.getBoundingClientRect().top))
      return { full: Math.abs(r.right - (sr.right - 2)) < 2, band: cta.classList.contains('stv-cta-cell--band'), onLastRow: Math.abs(r.top - lastTop) < 2, n: cells.length, display: getComputedStyle(cta).display }
    }),
  )
  for (const r of rows) {
    const fills = r.n % cols === 0
    check(r.full && (cols === 1 || (fills ? !r.onLastRow : r.onLastRow)), `CTA after ${r.n} cards @${width}: ${fills || cols === 1 ? 'own full row' : 'fills the rest of the last row'} (${r.display})`)
  }
  await page.close()
}

// ---- StvBreadcrumb hover nudge, StvSkipLink, StvMediaBand pages, StvProcess arrows -----------------------------
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  await go(page, 'components-stvbreadcrumb--playground')
  await page.hover('.stv-crumb__back')
  await page.waitForTimeout(400)
  const tf = await page.$eval('.stv-crumb__arrow', (el) => getComputedStyle(el).transform)
  check(tf.includes('-4'), `breadcrumb: the arrow nudges 4 px back on hover (${tf})`)
  await page.keyboard.press('Tab')
  const ring = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return `${document.activeElement.className} ${cs.outlineStyle} ${cs.outlineWidth}` })
  check(ring.includes('stv-crumb__back') && ring.includes('solid 2px'), `breadcrumb: focus ring on Tab (${ring})`)

  await go(page, 'components-stvskiplink--playground')
  const hiddenTop = await page.$eval('.stv-skip-link', (el) => el.getBoundingClientRect().top)
  await page.keyboard.press('Tab')
  const shownTop = await page.$eval('.stv-skip-link', (el) => el.getBoundingClientRect().top)
  await page.keyboard.press('Enter')
  const focused = await page.evaluate(() => document.activeElement.id)
  check(hiddenTop < 0 && shownTop >= 0 && focused === 'sb-main' && !page.url().includes('#sb-main'), `skip link: hidden, shown on Tab, Enter focuses #${focused} without a hash`)

  await go(page, 'components-stvmediaband--all-states')
  const cols = await page.$eval('.stv-media-band__list--pages', (el) => getComputedStyle(el).gridTemplateColumns.split(' ').map(parseFloat))
  const ratio = cols[0] / cols[2]
  check(Math.abs(ratio - (480 / 679) / (330 / 733)) < 0.01, `media band pages: columns follow the image ratios (${cols.map(Math.round).join(' ')})`)
  const heights = await page.$$eval('.stv-media-band__list--pages img', (imgs) => imgs.map((i) => Math.round(i.getBoundingClientRect().height)))
  check(Math.max(...heights) - Math.min(...heights) <= 1, `media band pages: all pages one height (${heights.join(', ')})`)

  await go(page, 'components-stvprocess--all-states')
  const arrow = await page.$eval('.stv-process-step + .stv-process-step', (el) => getComputedStyle(el, '::before').content)
  check(arrow.includes('→'), `process: → between steps at 1440 (${arrow})`)
  await page.setViewportSize({ width: 390, height: 900 })
  const arrowM = await page.$eval('.stv-process-step + .stv-process-step', (el) => getComputedStyle(el, '::before').content)
  check(arrowM.includes('↓'), `process: ↓ between steps at 390 (${arrowM})`)
  await page.close()
}

await browser.close()
console.log(failures ? `\n${failures} failed` : '\nall passed')
process.exit(failures ? 1 : 0)
