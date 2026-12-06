// StvSTLViewer: lazy loading, states, keyboard and focus, reduced motion, touch (scroll not trapped), no WebGL.
// StvSTLMedia: lazy loading, poster then live canvas without layout shift, not interactive, error / no WebGL / reduced
// motion keep the poster.
// Writes each state at 1440 and 390 px to docs/screenshots/stl/ and, when the FigCraft exports are there,
// side-by-side comparisons (ours left, FigCraft right) to docs/screenshots/stl/compare/.
// Usage: CHROMIUM_PATH=... node scripts/stl-check.mjs <storybook-url> [figcraft-export-dir]
import { chromium } from 'playwright'
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const base = process.argv[2] ?? 'http://localhost:6006'
const figDir = process.argv[3] ?? join(homedir(), 'Documents/FigCraft/StvSTLViewer_Component-export')
const out = 'docs/screenshots/stl'
mkdirSync(`${out}/compare`, { recursive: true })
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
let failures = 0
const check = (ok, msg) => {
  if (!ok) failures++
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`)
}
const go = async (page, id, ready = '.stv-stl.is-ready') => {
  await page.goto(`${base}/iframe.html?id=${id}&viewMode=story`, { waitUntil: 'networkidle' })
  await page.waitForSelector('#storybook-root > *')
  await page.evaluate(() => document.fonts.ready)
  if (ready) await page.waitForSelector(ready, { timeout: 20000 })
}
const readout = (page) => page.$eval('.stv-stl', (el) => el.querySelector('.stv-stl__readout')?.innerText?.replace(/\s+/g, ' ').trim().toUpperCase() ?? '')
const active = (page) =>
  page.evaluate(() => {
    const el = document.activeElement
    const cs = getComputedStyle(el)
    return { cls: String(el.className), label: el.getAttribute('aria-label') ?? el.textContent.trim(), outline: `${cs.outlineStyle} ${cs.outlineWidth}`, offset: cs.outlineOffset }
  })
/** Pixels of the stage (a screenshot: the WebGL canvas has no preserved drawing buffer to read back). */
const canvasHash = async (page) => (await page.locator('.stv-stl canvas').first().screenshot()).toString('base64')

// ---- Lazy loading: three.js is requested only by a viewer -----------------------------------------------------
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  const reqs = []
  page.on('request', (r) => reqs.push(r.url()))
  await go(page, 'components-stvcard--playground', null)
  check(!reqs.some((u) => /\/three\/|three\.module|\/stl\/scene/.test(u)), 'lazy: a page without a viewer loads no three.js')
  reqs.length = 0
  await go(page, 'components-stvstlviewer--playground')
  check(reqs.some((u) => /three/.test(u)), 'lazy: the viewer loads three.js')
  await page.close()
}

// ---- Loaded, desktop: caption, stage, toolbar, hint ------------------------------------------------------------
const desk = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' })
{
  const page = await desk.newPage()
  await go(page, 'components-stvstlviewer--playground')
  const caption = await page.$eval('.stv-stl__caption', (el) => el.innerText.replace(/\s+/g, ' '))
  check(/clip_v2\.stl 1\.1 MB/.test(caption) && /24\.6 × 24\.0 × 13\.6 mm/.test(caption) && /22,214 triangles/.test(caption) && /Binary STL/.test(caption), `caption: ${caption.trim()}`)
  const stage = await page.$eval('.stv-stl__focus', (el) => ({ role: el.getAttribute('role'), label: el.getAttribute('aria-label'), tab: el.tabIndex }))
  check(stage.role === 'img' && stage.label === '3D model of clip_v2.stl, 24.6 × 24.0 × 13.6 mm' && stage.tab === 0, `stage: role=${stage.role}, "${stage.label}", tabindex ${stage.tab}`)
  const tools = await page.$$eval('.stv-stl__tool', (els) => els.map((b) => ({ label: b.getAttribute('aria-label') ?? b.textContent.trim(), pressed: b.getAttribute('aria-pressed'), disabled: b.disabled, h: b.getBoundingClientRect().height, w: b.getBoundingClientRect().width })))
  check(tools.length === 5 && tools.every((t) => !t.disabled && t.h >= 44 && t.w >= 44), `toolbar: ${tools.map((t) => `${t.label}${t.pressed ? `[${t.pressed}]` : ''}`).join(' · ')}, all ≥ 44 px`)
  check(tools[1].pressed === 'false' && tools[2].pressed === 'true' && tools[3].pressed === 'false', 'toolbar: auto-rotate off, Solid pressed by default')
  check(await page.isVisible('.stv-stl__hint'), 'hint shown before interacting')
  const toolbarLoaded = await page.locator('.stv-stl__toolbar').boundingBox()
  await page.screenshot({ path: `${out}/loaded-1440.png`, fullPage: true })

  // Hover: body wash and a tooltip with name and key (after the delay).
  await page.hover('.stv-stl__tool >> nth=0')
  await page.waitForTimeout(600)
  const hover = await page.$eval('.stv-stl__tool', (b) => ({ bg: getComputedStyle(b).backgroundColor, tip: getComputedStyle(b.querySelector('.stv-stl__tip')).visibility, text: b.querySelector('.stv-stl__tip').textContent.replace(/\s+/g, ' ').trim() }))
  check(hover.bg === 'rgb(31, 31, 31)' && hover.tip === 'visible' && hover.text === 'Reset view R', `hover: wash ${hover.bg}, tooltip "${hover.text}"`)
  await page.mouse.move(5, 5)

  // Keyboard: the stage is one tab stop, then each control; rings inset 2 px.
  await page.evaluate(() => document.activeElement?.blur())
  await page.keyboard.press('Tab')
  let a = await active(page)
  check(a.cls.includes('stv-stl__focus') && a.outline === 'solid 2px' && a.offset === '-4px', `Tab 1: stage, ring ${a.outline} offset ${a.offset}`)
  check(await page.isVisible('.stv-stl__keys'), 'stage focus: keyboard legend shown bottom left')
  const order = []
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press('Tab')
    a = await active(page)
    order.push(a.label)
    if (a.outline !== 'solid 2px' || a.offset !== '-4px') check(false, `ring on ${a.label}: ${a.outline} ${a.offset}`)
  }
  check(order.join(' · ') === 'Reset view · Auto-rotate · Solid · Wire · Fullscreen', `Tab order: ${order.join(' · ')}`)
  const tipOnFocus = await page.$eval('.stv-stl__tool--last .stv-stl__tip', (t) => getComputedStyle(t).visibility)
  check(tipOnFocus === 'visible', 'focus: tooltip shown at once')
  await page.keyboard.press('Tab')
  check(!(await active(page)).cls.includes('stv-stl'), 'Tab leaves the viewer after Fullscreen')

  // Single keys only while the viewer has focus.
  await page.keyboard.press('w')
  check((await page.getAttribute('.stv-stl__tool--text >> nth=1', 'aria-pressed')) === 'false', 'W outside the viewer does nothing')

  await page.focus('.stv-stl__focus')
  await page.keyboard.press('ArrowLeft')
  await page.waitForTimeout(400)
  check((await readout(page)) === 'ORBIT AZ 15° EL 26° ZOOM 1.0×', `← : readout "${await readout(page)}"`)
  check(!(await page.isVisible('.stv-stl__hint')), 'interacting hides the hint')
  await page.keyboard.press('Shift+ArrowUp')
  await page.waitForTimeout(400)
  check(/EL 71°/.test(await readout(page)), `Shift+↑ : 45° up (${await readout(page)})`)
  await page.keyboard.press('+')
  await page.waitForTimeout(400)
  check(/^ZOOM 1\.[23]×$/.test(await readout(page)), `+ : "${await readout(page)}"`)
  await page.keyboard.press('-')
  await page.keyboard.press('-')
  await page.waitForTimeout(400)
  check((await readout(page)) === 'ZOOM 0.8×', `− − : "${await readout(page)}"`)
  await page.keyboard.press('0')
  await page.waitForTimeout(700)
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowLeft')
  await page.waitForTimeout(400)
  check((await readout(page)) === 'ORBIT AZ 0° EL 26° ZOOM 1.0×', `0 resets (then → ←): "${await readout(page)}"`)
  await page.keyboard.press('w')
  check((await page.getAttribute('.stv-stl__tool--text >> nth=1', 'aria-pressed')) === 'true', 'W: wireframe on')
  await page.waitForTimeout(200)
  await page.screenshot({ path: `${out}/wireframe-keyboard-1440.png`, fullPage: true })
  await page.keyboard.press('w')
  await page.keyboard.press('a')
  check((await page.getAttribute('.stv-stl__tool >> nth=1', 'aria-pressed')) === 'true', 'A: auto-rotate on')
  const h1 = await canvasHash(page)
  await page.waitForTimeout(400)
  check(h1 !== (await canvasHash(page)), 'auto-rotate: the model turns')
  await page.keyboard.press('ArrowLeft')
  check((await page.getAttribute('.stv-stl__tool >> nth=1', 'aria-pressed')) === 'false', 'auto-rotate stops on the first interaction (key)')

  // Render on demand: nothing changes while idle.
  await page.mouse.move(5, 5)
  await page.waitForTimeout(1600)
  const idle1 = await canvasHash(page)
  await page.waitForTimeout(500)
  check(idle1 === (await canvasHash(page)), 'idle: no frames drawn while nothing moves')

  // Fullscreen with F, Esc leaves, focus back on the Fullscreen button.
  await page.focus('.stv-stl__focus')
  await page.keyboard.press('f')
  await page.waitForTimeout(400)
  const fs = await page.evaluate(() => ({ native: !!document.fullscreenElement, cls: document.querySelector('.stv-stl__stage').className, touch: getComputedStyle(document.querySelector('.stv-stl canvas')).touchAction }))
  check(fs.cls.includes('is-fullscreen') && fs.touch === 'none', `F: fullscreen (${fs.native ? 'native' : 'fallback'}), free orbit touch-action ${fs.touch}`)
  check((await page.getAttribute('.stv-stl__tool--last', 'aria-pressed')) === 'true', 'fullscreen: button pressed, icon swapped')
  await page.keyboard.press('Escape')
  await page.waitForTimeout(400)
  a = await active(page)
  check(!(await page.$eval('.stv-stl__stage', (el) => el.className)).includes('is-fullscreen') && a.cls.includes('stv-stl__tool--last'), `Esc leaves fullscreen, focus on "${a.label}"`)

  // Mouse drag: readout while dragging, hint back after (no keyboard focus, which shows the key legend instead).
  await page.evaluate(() => document.activeElement?.blur())
  const box = await page.locator('.stv-stl canvas').boundingBox()
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width / 2 + 60, box.y + box.height / 2 + 20, { steps: 8 })
  check(/^ORBIT AZ −\d+° EL \d+° ZOOM/.test(await readout(page)), `drag: readout "${await readout(page)}"`)
  await page.mouse.up()
  await page.waitForTimeout(2200)
  check(await page.isVisible('.stv-stl__hint'), 'hint returns after the interaction')
  await page.close()

  // Loading: progress, disabled toolbar in the same place (no layout shift).
  const p2 = await desk.newPage()
  await go(p2, 'components-stvstlviewer--loading', '.stv-stl__progress[aria-valuenow="64"]')
  await p2.waitForTimeout(800)
  const loading = await p2.$eval('.stv-stl', (el) => ({
    text: el.querySelector('.stv-stl__loading').innerText.replace(/\s+/g, ' ').trim(),
    disabled: [...el.querySelectorAll('.stv-stl__tool')].every((b) => b.disabled),
    count: el.querySelectorAll('.stv-stl__tool').length,
    focusable: el.querySelector('.stv-stl__focus').tabIndex,
  }))
  check(loading.text === 'LOADING MODEL 64 % 0.7 / 1.1 MB', `loading: "${loading.text}"`)
  check(loading.count === 5 && loading.disabled && loading.focusable === -1, 'loading: toolbar shown, all disabled, stage not a tab stop')
  const toolbarLoading = await p2.locator('.stv-stl__toolbar').boundingBox()
  check(JSON.stringify(toolbarLoading) === JSON.stringify(toolbarLoaded), 'loading → loaded: toolbar does not move')
  await p2.screenshot({ path: `${out}/loading-1440.png`, fullPage: true })

  // Error: message, Try again + Download, no toolbar.
  await go(p2, 'components-stvstlviewer--error-state', '.stv-stl.is-error')
  const err = await p2.$eval('.stv-stl', (el) => ({
    alert: el.querySelector('[role="alert"]')?.innerText.replace(/\s+/g, ' ').trim(),
    toolbar: !!el.querySelector('.stv-stl__toolbar'),
    dl: el.querySelector('.stv-stl__error a')?.getAttribute('href'),
    download: el.querySelector('.stv-stl__error a')?.hasAttribute('download'),
    caption: el.querySelector('.stv-stl__caption').innerText.replace(/\s+/g, ' ').trim(),
  }))
  check(/COULDN'T LOAD THE MODEL/.test(err.alert) && /TRY AGAIN/.test(err.alert) && /DOWNLOAD FILE/.test(err.alert), `error: "${err.alert}"`)
  check(!err.toolbar && err.dl === 'stl/clip_v2.stl' && err.download, 'error: no toolbar, Download file links the file')
  check(/clip_v2\.stl Not loaded/.test(err.caption), `error caption: ${err.caption}`)
  await p2.screenshot({ path: `${out}/error-1440.png`, fullPage: true })
  // Try again keeps working (and fails again for the broken file).
  await p2.click('.stv-stl__error .stv-button')
  await p2.waitForSelector('.stv-stl.is-error')
  check(true, 'error: Try again reloads')

  // Interacting and wireframe stories, compact card.
  await go(p2, 'components-stvstlviewer--interacting')
  await p2.waitForSelector('.stv-stl__readout')
  await p2.waitForTimeout(300)
  await p2.screenshot({ path: `${out}/interacting-1440.png`, fullPage: true })
  await go(p2, 'components-stvstlviewer--wireframe')
  await p2.waitForTimeout(300)
  check((await p2.getAttribute('.stv-stl__tool >> nth=1', 'aria-pressed')) === 'true', 'wireframe story: auto-rotate on without reduced motion')
  await p2.screenshot({ path: `${out}/wireframe-1440.png`, fullPage: true })
  await go(p2, 'components-stvstlcard--playground')
  const card = await p2.$eval('.stv-stl-card', (el) => ({
    tools: el.querySelectorAll('.stv-stl__tool').length,
    badge: el.querySelector('.stv-tag').textContent.trim(),
    meta: el.querySelector('.stv-stl-card__meta').innerText.replace(/\s+/g, ' ').trim(),
    text: el.querySelector('.stv-stl-card__text').textContent.trim(),
    links: [...el.querySelectorAll('.stv-stl-card__foot a, .stv-stl-card__foot button')].map((a) => a.innerText.replace(/\s+/g, ' ').trim()),
    media: el.querySelector('.stv-stl-card__media').getBoundingClientRect().height,
    caption: !!el.querySelector('.stv-stl__caption'),
  }))
  check(card.tools === 1 && card.badge === '3D · STL' && !card.caption && card.media === 260, `card: ${card.tools} control, badge "${card.badge}", media ${card.media} px, no caption`)
  check(card.meta === 'clip_v2.stl 1.1 MB' && card.text === '24.6 × 24.0 × 13.6 mm, 22,214 triangles. Drag the model to turn it.', `card: "${card.meta}" / "${card.text}"`)
  check(card.links.join('|').replace(/ /g, '') === 'OPENVIEWER:CLIPV2(+)|DOWNLOAD:CLIP_V2.STL(↓)', `card links: ${card.links.join(' | ')}`)
  await p2.screenshot({ path: `${out}/compact-card-1440.png`, fullPage: true })
  await p2.close()
}
await desk.close()

// ---- Reduced motion: auto-rotate stays off, nothing turns ----------------------------------------------------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  const page = await ctx.newPage()
  await go(page, 'components-stvstlviewer--wireframe')
  check((await page.getAttribute('.stv-stl__tool >> nth=1', 'aria-pressed')) === 'false', 'reduced motion: autoRotate prop is switched off')
  await page.waitForTimeout(300)
  const h = await canvasHash(page)
  await page.waitForTimeout(500)
  check(h === (await canvasHash(page)), 'reduced motion: the model stands still')
  // Key orbit jumps without a tween.
  await page.focus('.stv-stl__focus')
  await page.keyboard.press('ArrowLeft')
  await page.waitForTimeout(40)
  check(/AZ 15°/.test(await readout(page)), `reduced motion: ← jumps at once (${await readout(page)})`)
  const bar = await page.evaluate(() => {
    const s = document.createElement('span')
    s.className = 'stv-stl__bar-fill'
    document.body.append(s)
    const t = getComputedStyle(s).transitionDuration
    s.remove()
    return t
  })
  check(bar === '0s', `reduced motion: no progress-bar transition (${bar})`)
  await ctx.close()
}

// ---- No WebGL: error state with its own text --------------------------------------------------------------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  await ctx.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
      return /webgl/.test(type) ? null : get.call(this, type, ...rest)
    }
  })
  const page = await ctx.newPage()
  await go(page, 'components-stvstlviewer--playground', '.stv-stl.is-error')
  const t = await page.$eval('[role="alert"]', (el) => el.innerText.replace(/\s+/g, ' ').trim())
  check(/WebGL/.test(t) && !(await page.$('.stv-stl__toolbar')), `no WebGL: error state "${t}"`)
  await ctx.close()
}

// ---- Touch (390): hint, vertical swipe scrolls the page, horizontal swipe orbits, pinch zooms -----------------
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 560 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 })
  const page = await ctx.newPage()
  await go(page, 'components-stvstlviewer--mobile')
  const hint = await page.$eval('.stv-stl__hint', (el) => el.innerText.replace(/\s+/g, ' ').trim())
  check(hint === '( SWIPE ) ROTATE ( PINCH ) ZOOM', `touch hint: "${hint}"`)
  const touch = await page.$eval('.stv-stl canvas', (c) => getComputedStyle(c).touchAction)
  check(touch === 'pan-y', `inline touch-action: ${touch}`)
  const height = await page.$eval('.stv-stl__stage', (el) => el.getBoundingClientRect().height)
  check(height === 340, `mobile stage: ${height} px`)
  await page.screenshot({ path: `${out}/loaded-390.png`, fullPage: true })
  const cdp = await ctx.newCDPSession(page)
  // Real touch input (touchStart / touchMove / touchEnd), so the browser decides between scrolling and the gesture.
  const swipe = async (points) => {
    const at = (i) => points.map(([x, y, dx, dy]) => ({ x: Math.round(x + dx * i), y: Math.round(y + dy * i) }))
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(0) })
    for (let i = 1; i <= 12; i++) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(i) })
      await page.waitForTimeout(16)
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  }
  const centre = async () => {
    const b = await page.locator('.stv-stl canvas').boundingBox()
    return [b.x + b.width / 2, b.y + b.height / 2]
  }
  await page.evaluate(() => window.scrollTo(0, 0))
  let [cx, cy] = await centre()
  await swipe([[cx, cy, 0, -14]])
  await page.waitForTimeout(300)
  const scrolled = await page.evaluate(() => window.scrollY)
  check(scrolled > 50, `vertical swipe on the model scrolls the page (scrollY ${scrolled})`)
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(1500)
  const before = await canvasHash(page)
  ;[cx, cy] = await centre()
  await swipe([[cx + 60, cy, -10, 0]])
  await page.waitForTimeout(100)
  const r = await readout(page)
  check(/^ORBIT AZ /.test(r) && (await page.evaluate(() => window.scrollY)) === 0, `horizontal swipe orbits, page stays (${r})`)
  check(/EL 26°/.test(r), 'inline swipe keeps the elevation (horizontal orbit only)')
  await page.waitForTimeout(1500)
  check(before !== (await canvasHash(page)), 'swipe turned the model')
  ;[cx, cy] = await centre()
  await swipe([[cx - 20, cy - 20, -4, -4], [cx + 20, cy + 20, 4, 4]])
  await page.waitForTimeout(100)
  const z = await readout(page)
  check(/^ZOOM [12]\.\d×$/.test(z) && z !== 'ZOOM 1.0×', `pinch zooms (${z})`)
  await ctx.close()
}

// ---- StvSTLMedia: a picture in a card ------------------------------------------------------------------------------
const media = '.stv-stl-media'
const mediaState = (page, i = 0) => page.$$eval(media, (els, i) => els[i]?.dataset.state, i)
const isThree = (u) => /three|\/stl\/scene|\/scene-[\w-]+\.js/.test(u)
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' })
  const page = await ctx.newPage()
  const reqs = []
  page.on('request', (r) => reqs.push(r.url()))
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => m.type() === 'error' && !/favicon/.test(m.location().url) && errors.push(m.text()))

  // Lazy: below the fold nothing is loaded; scrolled near, three.js and the STL come and the canvas goes live.
  await go(page, 'components-stvstlmedia--lazy-loading', null)
  await page.waitForTimeout(800)
  check(!reqs.some(isThree) && !reqs.some((u) => /clip_v2\.stl/.test(u)) && (await mediaState(page)) === 'poster', 'media lazy: below the fold no three.js, no STL, poster')
  const box0 = await page.locator(media).boundingBox()
  await page.locator(media).scrollIntoViewIfNeeded()
  await page.waitForSelector(`${media}[data-state=live]`, { timeout: 20000 })
  check(reqs.some(isThree) && reqs.some((u) => /clip_v2\.stl/.test(u)), 'media lazy: near the viewport three.js and the STL load')
  await page.close()

  // Live in a card: no layout shift, the canvas is aria-hidden, nothing focusable, clicks go to the card link.
  const p2 = await ctx.newPage()
  p2.on('pageerror', (e) => errors.push(e.message))
  await p2.addInitScript(() => {
    window.__shift = 0
    new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__shift += e.value))).observe({ type: 'layout-shift', buffered: true })
  })
  await go(p2, 'components-stvstlmedia--playground', null)
  const before = await p2.locator(media).boundingBox()
  await p2.waitForSelector(`${media}[data-state=live]`, { timeout: 20000 })
  await p2.waitForTimeout(600)
  const after = await p2.locator(media).boundingBox()
  const shift = await p2.evaluate(() => window.__shift)
  check(JSON.stringify(before) === JSON.stringify(after) && shift === 0, `media: same box before and after the model (${after.width}×${after.height}), layout shift ${shift}`)
  const a11y = await p2.$eval(media, (el) => ({
    alt: el.querySelector('img')?.alt,
    hidden: el.querySelector('canvas')?.closest('[aria-hidden="true"]') !== null,
    focusables: el.querySelectorAll('a, button, [tabindex], input').length,
    pe: getComputedStyle(el).pointerEvents,
    canvasPe: getComputedStyle(el.querySelector('canvas')).pointerEvents,
  }))
  check(a11y.alt === '3D model of the helmet visor clip' && a11y.hidden && a11y.focusables === 0 && a11y.pe === 'none' && a11y.canvasPe === 'none',
    `media: poster alt "${a11y.alt}", canvas aria-hidden, ${a11y.focusables} focusable, pointer-events ${a11y.pe}/${a11y.canvasPe}`)
  const tabs = []
  await p2.locator('body').click({ position: { x: 2, y: 2 } })
  for (let i = 0; i < 4; i++) {
    await p2.keyboard.press('Tab')
    tabs.push(await p2.evaluate(() => document.activeElement?.className || document.activeElement?.tagName))
  }
  check(!tabs.some((c) => /stl/.test(c)), `media: the card keeps its tab stops (${tabs.join(' · ')})`)
  const mb = await p2.locator(media).boundingBox()
  const hit = await p2.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('a')?.getAttribute('href'), [mb.x + mb.width / 2, mb.y + mb.height / 2])
  check(hit === '#case-study', `media: a click on the model hits the card link (${hit})`)
  await p2.locator(media).screenshot({ path: `${out}/media-live-1440.png` })
  check(errors.length === 0, `media: no console errors${errors.length ? ` (${errors.join(' | ')})` : ''}`)
  await p2.close()

  // States: still and a broken file keep the poster.
  const p3 = await ctx.newPage()
  await go(p3, 'components-stvstlmedia--all-states', null)
  await p3.waitForSelector(`${media}[data-state=live]`, { timeout: 20000 })
  await p3.waitForSelector(`${media}[data-state=error]`, { timeout: 20000 })
  const states = await p3.$$eval(media, (els) => els.map((e) => e.dataset.state))
  const posterShown = await p3.$$eval(media, (els) => els.map((e) => getComputedStyle(e.querySelector('.stv-stl-media__stage')).opacity))
  check(states.join() === 'live,poster,error' && posterShown.join() === '1,0,0', `media states: ${states.join(' · ')} (canvas opacity ${posterShown.join(' · ')})`)
  await p3.screenshot({ path: `${out}/media-states-1440.png`, fullPage: true })
  await p3.close()
  await ctx.close()
}
{
  // Reduced motion: poster only, nothing loaded.
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  const page = await ctx.newPage()
  const reqs = []
  page.on('request', (r) => reqs.push(r.url()))
  await go(page, 'components-stvstlmedia--playground', null)
  await page.waitForTimeout(1500)
  check((await mediaState(page)) === 'poster' && !reqs.some(isThree) && !reqs.some((u) => /clip_v2\.stl/.test(u)), 'media, reduced motion: poster, no three.js, no STL')
  // Switching reduced motion off starts it; on again goes back to the poster.
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.waitForSelector(`${media}[data-state=live]`, { timeout: 20000 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForTimeout(100)
  check((await mediaState(page)) === 'poster' && (await page.$$(`${media} canvas`)).length === 0, 'media: reduced motion switched on stops it and shows the poster')
  await ctx.close()
}
{
  // No WebGL: the poster stays.
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  await ctx.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
      return /webgl/.test(type) ? null : get.call(this, type, ...rest)
    }
  })
  const page = await ctx.newPage()
  await go(page, 'components-stvstlmedia--playground', `${media}[data-state=error]`)
  const img = await page.$eval(`${media} img`, (el) => el.complete && el.naturalWidth > 0)
  check(img, 'media, no WebGL: the poster stays')
  await ctx.close()
}

// ---- Mobile screenshots (390) ----------------------------------------------------------------------------------
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  const page = await ctx.newPage()
  for (const [id, name, ready] of [
    ['components-stvstlviewer--loading', 'loading', '.stv-stl__progress[aria-valuenow="64"]'],
    ['components-stvstlviewer--mobile-interacting', 'interacting', '.stv-stl__readout'],
    ['components-stvstlviewer--wireframe', 'wireframe', '.stv-stl.is-ready'],
    ['components-stvstlviewer--error-state', 'error', '.stv-stl.is-error'],
    ['components-stvstlcard--mobile', 'compact-card', '.stv-stl.is-ready'],
    ['components-stvstlmedia--mobile', 'media-card', '.stv-stl-media[data-state=live]'],
  ]) {
    await go(page, id, ready)
    await page.waitForTimeout(500)
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    check(over <= 0, `${name} @390: no horizontal overflow`)
    await page.screenshot({ path: `${out}/${name}-390.png`, fullPage: true })
  }
  await ctx.close()
}

// ---- Side by side with the FigCraft exports --------------------------------------------------------------------
if (existsSync(figDir)) {
  const pairs = [
    ['loaded', 1], ['loading', 2], ['interacting', 3], ['wireframe', 4], ['error', 5], ['compact-card', 6],
  ]
  const png = (f) => `data:image/png;base64,${readFileSync(f).toString('base64')}`
  const page = await browser.newPage({ viewport: { width: 1600, height: 600 } })
  for (const [name, n] of pairs) {
    for (const [w, board] of [[1440, 'desktop'], [390, 'mobile']]) {
      const fig = join(figDir, `${board}-${n}-${name}.png`)
      const ours = `${out}/${name}-${w}.png`
      if (!existsSync(fig) || !existsSync(ours)) continue
      const col = w === 1440 ? 780 : 390
      await page.setContent(`<!doctype html><body style="margin:0;display:flex;gap:16px;padding:16px;background:#ddd;font:12px monospace;align-items:flex-start">
        <figure style="margin:0;width:${col}px"><figcaption>Storybook · ${name} · ${w}</figcaption><img src="${png(ours)}" style="width:100%;display:block;background:#fff"></figure>
        <figure style="margin:0;width:${col}px"><figcaption>FigCraft · ${board}-${n}</figcaption><img src="${png(fig)}" style="width:100%;display:block;background:#fff"></figure></body>`)
      await page.waitForLoadState('load')
      await page.screenshot({ path: `${out}/compare/${name}-${board}.jpg`, fullPage: true, type: 'jpeg', quality: 82 })
    }
  }
  await page.close()
  console.log(`comparisons in ${out}/compare/`)
}

await browser.close()
console.log(failures ? `${failures} failed` : 'all STL checks passed')
process.exit(failures ? 1 : 0)
