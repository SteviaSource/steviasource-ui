// Tabs through interactive stories and checks that the focus ring shows for keyboard focus only.
// Usage: CHROMIUM_PATH=... node scripts/keyboard-check.mjs <storybook-url>
import { chromium } from 'playwright'

const base = process.argv[2] ?? 'http://localhost:6006'
const stories = [
  'components-stvbutton--playground', 'components-stvbutton--secondary', 'components-stvbutton--text',
  'components-stvbutton--on-ink', 'components-stvslider--playground', 'components-stvbadge--filter', 'components-stvlink--playground',
  'components-stvgridcell--link-cell', 'components-stvpager--playground', 'components-stvlabelvaluepair--all-states',
  'components-stvbreadcrumb--playground', 'components-stvctacell--all-states',
]
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const ring = () => {
  const el = document.activeElement
  const cs = getComputedStyle(el)
  return { tag: el.tagName, cls: el.className, outline: `${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineColor}`, offset: cs.outlineOffset }
}
let failures = 0
for (const id of stories) {
  await page.goto(`${base}/iframe.html?id=${id}&viewMode=story`, { waitUntil: 'networkidle' })
  await page.waitForSelector('#storybook-root > *')
  const seen = []
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press('Tab')
    const r = await page.evaluate(ring)
    if (r.tag === 'BODY') break
    seen.push(r)
    if (!r.outline.startsWith('solid 2px')) { failures++; console.log('NO RING', id, r) }
  }
  // Mouse: click the first control, then the ring must not show.
  const first = page.locator('#storybook-root').locator('button, a, input').first()
  await first.click()
  const m = await page.evaluate(ring)
  const mouseRing = m.outline.startsWith('solid')
  if (mouseRing) { failures++; console.log('RING ON CLICK', id, m) }
  console.log(`${id}: ${seen.length} tab stops, ${seen.map((s) => `${s.cls.split(' ')[0]} [${s.outline}, offset ${s.offset}]`).join(' | ')}; click ring: ${mouseRing}`)
}

// ---- V2: nav menu, screen strip, footer ------------------------------------------------------------
const check = (ok, msg) => {
  if (!ok) failures++
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`)
}
const open = async (id, width) => {
  await page.setViewportSize({ width, height: 844 })
  await page.goto(`${base}/iframe.html?id=${id}&viewMode=story`, { waitUntil: 'networkidle' })
  await page.waitForSelector('#storybook-root > *')
}
const tabTo = async (selector, max = 20) => {
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab')
    if (await page.evaluate((s) => document.activeElement?.matches(s), selector)) return true
  }
  return false
}

// Nav (390): Tab to the toggle, Enter opens, Escape closes and focus stays on the toggle; a link closes it.
await open('components-stvnavbar--mobile', 390)
check(await tabTo('.stv-nav__toggle'), 'nav: toggle reachable with Tab')
check((await page.evaluate(ring)).outline.startsWith('solid 2px'), 'nav: ring on the toggle (Tab)')
await page.keyboard.press('Enter')
const panelShown = () => page.evaluate(() => {
  const t = document.querySelector('.stv-nav__toggle')
  const p = document.getElementById(t.getAttribute('aria-controls'))
  return { expanded: t.getAttribute('aria-expanded'), visible: !!p && getComputedStyle(p).display !== 'none' }
})
let st = await panelShown()
check(st.expanded === 'true' && st.visible, `nav: Enter opens the menu (${JSON.stringify(st)})`)
check(await tabTo('.stv-nav__menu-link', 3), 'nav: Tab moves into the menu links')
check((await page.evaluate(ring)).outline.startsWith('solid 2px'), 'nav: ring on a menu link (Tab)')
await page.keyboard.press('Escape')
st = await panelShown()
check(st.expanded === 'false' && !st.visible, `nav: Escape closes the menu (${JSON.stringify(st)})`)
check(await page.evaluate(() => document.activeElement?.classList.contains('stv-nav__toggle')), 'nav: focus back on the toggle')
await page.keyboard.press('Enter')
await page.locator('.stv-nav__menu-link').nth(1).click()
st = await panelShown()
check(st.expanded === 'false' && !st.visible, 'nav: a click on a menu link closes the menu')
await page.locator('.stv-nav__toggle').click()
check(!(await page.evaluate(ring)).outline.startsWith('solid'), 'nav: no ring on the toggle after a click')
// Nav German labels (390, menu open): German toggle text and aria-label; a click on the EN link emits switch,
// closes the menu and returns focus to the toggle; the defaults stay English.
await open('components-stvnavbar--german-labels', 390)
const de = await page.evaluate(() => ({
  toggle: document.querySelector('.stv-nav__toggle').textContent.trim(),
  lang: [...document.querySelectorAll('.stv-nav__lang')].map((u) => u.getAttribute('aria-label')),
}))
check(de.toggle.startsWith('Menü') && de.lang.every((l) => l === 'Sprache'), `nav de: labels ${JSON.stringify(de)}`)
st = await panelShown()
check(st.expanded === 'true' && st.visible, 'nav de: menu open')
await page.locator('.stv-nav__panel .stv-nav__lang a[hreflang="en"]').click()
st = await panelShown()
check(st.expanded === 'false' && !st.visible, `nav de: a click on a language link closes the menu (${JSON.stringify(st)})`)
check(await page.evaluate(() => document.activeElement?.classList.contains('stv-nav__toggle')), 'nav de: focus back on the toggle after the language link')
// Keyboard: reopen, Tab to the language link, Enter closes the menu and focus returns to the toggle.
await page.keyboard.press('Enter')
check(await tabTo('.stv-nav__panel .stv-nav__lang a', 12), 'nav de: language link reachable with Tab')
await page.keyboard.press('Enter')
st = await panelShown()
check(st.expanded === 'false' && !st.visible, 'nav de: Enter on a language link closes the menu')
check(await page.evaluate(() => document.activeElement?.classList.contains('stv-nav__toggle')), 'nav de: focus back on the toggle (keyboard)')
await open('components-stvnavbar--mobile', 390)
check((await page.evaluate(() => document.querySelector('.stv-nav__toggle').textContent.trim())).startsWith('Menu'), 'nav: default toggle text "Menu"')
// Nav layout auto at 390 (Menu open story): the container query shows the toggle.
await open('components-stvnavbar--menu-open', 390)
check(await page.evaluate(() => getComputedStyle(document.querySelector('.stv-nav__toggle')).display !== 'none'), 'nav auto 390: toggle shown')
// Nav (1440, layout desktop): no toggle, links reachable.
await open('components-stvnavbar--playground', 1440)
check(await page.evaluate(() => getComputedStyle(document.querySelector('.stv-nav__toggle')).display === 'none'), 'nav 1440: toggle hidden')
check(await tabTo('.stv-nav__link'), 'nav 1440: section links reachable with Tab')

// Screen strip (390): a tab stop with a ring; arrow keys scroll it. At 1440 it is not a tab stop.
await open('components-stvcarousel--playground', 390)
check(await tabTo('.stv-strip__track'), 'strip 390: strip reachable with Tab')
const r = await page.evaluate(ring)
check(r.outline.startsWith('solid 2px') && r.offset === '-4px', `strip 390: inset ring on Tab (${r.outline}, ${r.offset})`)
const label = await page.evaluate(() => document.activeElement.getAttribute('aria-label'))
check(!!label, `strip 390: aria-label "${label}"`)
const x0 = await page.evaluate(() => document.activeElement.scrollLeft)
await page.keyboard.press('ArrowRight')
await page.waitForTimeout(600)
await page.keyboard.press('ArrowRight')
await page.waitForTimeout(600)
const x1 = await page.evaluate(() => document.activeElement.scrollLeft)
check(x1 > x0, `strip 390: ArrowRight scrolls (${x0} -> ${x1})`)
await page.keyboard.press('ArrowLeft')
await page.waitForTimeout(600)
const x2 = await page.evaluate(() => document.activeElement.scrollLeft)
check(x2 < x1, `strip 390: ArrowLeft scrolls back (${x1} -> ${x2})`)
await open('components-stvcarousel--playground', 1440)
check(await page.evaluate(() => !document.querySelector('.stv-strip__track').hasAttribute('tabindex')), 'strip 1440: one row, not a tab stop')

// Footer: ring on Tab for its links, none after a click (on the same-page top link).
await open('components-stvfooter--playground', 1440)
check(await tabTo('.stv-footer__link'), 'footer: links reachable with Tab')
check((await page.evaluate(ring)).outline.startsWith('solid 2px'), 'footer: ring on Tab')
await page.locator('.stv-footer__link[href="#top"]').click()
check(!(await page.evaluate(ring)).outline.startsWith('solid'), 'footer: no ring after a click')

// Project card row (normal, disabled, censored): Tab reaches only the normal card's links, never the
// disabled or censored card, and leaves the row after them.
await open('components-stvcard--row', 1440)
const stops = new Map()
for (let i = 0; i < 8; i++) {
  await page.keyboard.press('Tab')
  const s = await page.evaluate(() => {
    const el = document.activeElement
    if (!el || el === document.body) return null
    const card = el.closest('.stv-project-card')
    return { key: el.outerHTML.slice(0, 80), card: card ? [...card.classList].join(' ') : '', tag: el.tagName }
  })
  if (s) stops.set(s.key, s)
}
const stopList = [...stops.values()]
check(stopList.length === 2 && stopList.every((s) => !s.card.includes('is-disabled')), `card row: Tab skips the disabled and censored cards (${stopList.length} stops: ${stopList.map((s) => s.tag).join(', ')})`)
check(!stopList.some((s) => s.card.includes('is-censored')), 'card row: no tab stop in the censored card')
await open('components-stvcard--censored', 1440)
await page.keyboard.press('Tab')
check(await page.evaluate(() => document.activeElement === document.body), 'card censored: no tab stop at all')

await browser.close()
console.log(failures ? `${failures} failures` : 'all ok')
process.exit(failures ? 1 : 0)
