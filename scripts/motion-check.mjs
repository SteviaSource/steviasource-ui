// Motion: checks the animation passes (tokens, press, hover nudge, nav panel reveal, whole-card link, scroll reveal,
// reduced motion, touch, StvSTLMedia turning and pausing, StvAnimatedHeading word changes)
// and writes frames + a short video of the key interactions to docs/screenshots/motion/.
// Usage: CHROMIUM_PATH=... node scripts/motion-check.mjs <storybook-url>
import { chromium } from 'playwright'
import { existsSync, mkdirSync, readdirSync, renameSync, rmSync } from 'node:fs'

const base = process.argv[2] ?? 'http://localhost:6006'
const out = 'docs/screenshots/motion'
mkdirSync(out, { recursive: true })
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
const scaleOf = (page, sel) =>
  page.$eval(sel, (el) => {
    const t = getComputedStyle(el).transform
    return t === 'none' ? 1 : Number(new DOMMatrix(t).a.toFixed(3))
  })

// ---- Default motion, desktop pointer -------------------------------------------------------------------
{
  const ctx = await browser.newContext({ viewport: { width: 1000, height: 640 }, reducedMotion: 'no-preference' })
  const page = await ctx.newPage()
  await go(page, 'foundations--motion')
  const tokens = await page.evaluate(() => {
    const cs = getComputedStyle(document.documentElement)
    return ['--ease-out', '--duration-press', '--duration-hover', '--duration-panel', '--scale-press', '--duration-word'].map((t) => cs.getPropertyValue(t).trim())
  })
  check(tokens.every(Boolean), `tokens defined ${JSON.stringify(tokens)}`)

  // Press: hold the primary button, it settles at 0.97; release, back to 1.
  const btn = page.locator('.fd-motion-demo .stv-button--primary')
  await btn.scrollIntoViewIfNeeded()
  const trans = await btn.evaluate((el) => getComputedStyle(el).transition)
  check(/transform 0\.16s cubic-bezier\(0\.23, 1, 0\.32, 1\)/.test(trans), `button press transition (${trans})`)
  const box = await btn.boundingBox()
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.waitForTimeout(300)
  check((await scaleOf(page, '.fd-motion-demo .stv-button--primary')) === 0.97, 'button: scale 0.97 while pressed')
  await page.screenshot({ path: `${out}/press-held.png`, clip: { x: box.x - 24, y: box.y - 24, width: Math.min(640, 1000 - box.x + 24), height: box.height + 48 } })
  await page.mouse.up()
  await page.waitForTimeout(300)
  check((await scaleOf(page, '.fd-motion-demo .stv-button--primary')) === 1, 'button: back to 1 on release')

  // Filter tag press.
  const tag = page.locator('.fd-motion-demo .stv-tag')
  const tb = await tag.boundingBox()
  await page.mouse.move(tb.x + tb.width / 2, tb.y + tb.height / 2)
  await page.mouse.down()
  await page.waitForTimeout(300)
  check((await scaleOf(page, '.fd-motion-demo .stv-tag')) === 0.97, 'tag: scale 0.97 while pressed')
  await page.mouse.up()

  // Hover nudge on the text button arrow (4 px).
  await page.locator('.fd-motion-demo .stv-button--text').hover()
  await page.waitForTimeout(300)
  const dx = await page.$eval('.fd-motion-demo .stv-button--text .stv-button__icon', (el) => new DOMMatrix(getComputedStyle(el).transform).e)
  check(dx === 4, `text button: arrow nudged ${dx}px on hover`)

  // Disabled buttons never scale.
  await go(page, 'components-stvbutton--all-states')
  const dis = page.locator('.stv-button.is-disabled').first()
  await dis.scrollIntoViewIfNeeded()
  const db = await dis.boundingBox()
  await page.mouse.move(db.x + db.width / 2, db.y + db.height / 2)
  await page.mouse.down()
  await page.waitForTimeout(250)
  check((await dis.evaluate((el) => getComputedStyle(el).transform)) === 'none', 'disabled button: no press scale')
  await page.mouse.up()
  await ctx.close()
}

// ---- Nav panel entrance (390), frames + video ------------------------------------------------------------
{
  const vdir = `${out}/.video`
  // The video needs Playwright's ffmpeg (npx playwright install ffmpeg); without it only the frames are written.
  const opts = { viewport: { width: 390, height: 640 }, reducedMotion: 'no-preference' }
  let ctx = await browser.newContext({ ...opts, recordVideo: { dir: vdir, size: { width: 390, height: 640 } } })
  let page
  try {
    page = await ctx.newPage()
  } catch (e) {
    console.log(`(no video: ${String(e.message).split('\n')[0]})`)
    await ctx.close().catch(() => {})
    ctx = await browser.newContext(opts)
    page = await ctx.newPage()
  }
  await go(page, 'components-stvnavbar--mobile')
  await page.waitForTimeout(600)
  // Slow the panel 5x for the frames so the curve is visible; the check reads the real token first.
  const real = await page.$eval('.stv-nav__panel', (el) => getComputedStyle(el).transitionDuration)
  check(real === '0.2s', `nav panel: transition ${real}`)
  await page.locator('.stv-nav__toggle').click()
  const early = await page.$eval('.stv-nav__panel', (el) => getComputedStyle(el).clipPath)
  check(/^inset\(0(px)? 0(px)? \d/.test(early) && !/^inset\(0(px)?\)$/.test(early), `nav panel: enters clipped from the bar (${early} on the first frame)`)
  await page.waitForTimeout(400)
  const settled = await page.$eval('.stv-nav__panel', (el) => [getComputedStyle(el).opacity, getComputedStyle(el).clipPath])
  check(settled[0] === '1' && /^inset\(0(px)?\)$/.test(settled[1]), `nav panel: settles opaque and unclipped (${settled})`)
  // Escape closes at once.
  await page.keyboard.press('Escape')
  check(await page.$eval('.stv-nav__panel', (el) => getComputedStyle(el).display === 'none'), 'nav panel: Escape closes instantly')
  // Frames at 5x duration.
  await page.addStyleTag({ content: ':root { --duration-panel: 1000ms }' })
  await page.waitForTimeout(400)
  await page.locator('.stv-nav__toggle').click()
  let prev = 0
  for (const t of [0, 100, 250, 1000]) {
    await page.waitForTimeout(t - prev)
    prev = t
    await page.screenshot({ path: `${out}/nav-open-5x-${t}ms.png` })
  }
  await page.locator('.stv-nav__toggle').click()
  await page.waitForTimeout(400)
  await ctx.close()
  const [video] = existsSync(vdir) ? readdirSync(vdir).filter((f) => f.endsWith('.webm')) : []
  if (video) renameSync(`${vdir}/${video}`, `${out}/nav-open.webm`)
  rmSync(vdir, { recursive: true, force: true })
}

// ---- Whole-card link (StvCard row) -----------------------------------------------------------------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' })
  const page = await ctx.newPage()
  await go(page, 'components-stvcard--row')
  const card = page.locator('.stv-project-card').nth(0)
  check(await card.evaluate((e) => e.classList.contains('stv-card-link')), 'card: linked card is a .stv-card-link')
  check((await page.locator('.stv-project-card.is-disabled.stv-card-link').count()) === 0, 'card: disabled and censored cards get no overlay')
  check((await card.locator('.stv-card-link__target').count()) === 1, 'card: exactly one target link')
  const bb = await card.boundingBox()
  const clip = { x: bb.x - 24, y: bb.y - 24, width: bb.width * 2 + 48, height: bb.height + 48 }
  const bg = () => card.evaluate((e) => getComputedStyle(e).backgroundColor)
  // Hover the second link first: no wash, the first link is not underlined.
  await card.locator('a').nth(1).hover()
  await page.waitForTimeout(200)
  check((await bg()) === 'rgb(255, 255, 255)', `card: hovering the second link does not wash the card (${await bg()})`)
  // Hover the description: wash + the primary link's hover.
  await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height * 0.6)
  await page.waitForTimeout(250)
  check((await bg()) === 'rgb(242, 242, 242)', `card: hovering the body washes the card (${await bg()})`)
  const ul = await card.locator('.stv-card-link__target .stv-marker__label').evaluate((e) => getComputedStyle(e).textDecorationLine)
  check(ul === 'underline', 'card: the target link shows its hover while the card is hovered')
  await page.screenshot({ path: `${out}/card-hover.png`, clip })
  await page.mouse.down()
  await page.waitForTimeout(300)
  check((await scaleOf(page, '.stv-project-card.stv-card-link')) === 0.985, 'card: scale 0.985 while pressed')
  await page.screenshot({ path: `${out}/card-press.png`, clip })
  await page.mouse.up()
  await page.waitForTimeout(200)
  check(page.url().endsWith('#todoz'), `card: a click on the body follows the first link (${page.url().split('#')[1]})`)
  // The censored card: a click does nothing.
  await go(page, 'components-stvcard--row')
  const cb = await page.locator('.stv-project-card.is-censored').boundingBox()
  await page.mouse.click(cb.x + cb.width / 2, cb.y + cb.height * 0.6)
  await page.waitForTimeout(200)
  check(!page.url().includes('#'), 'card: a click on the censored card goes nowhere')
  // Link cell press.
  await go(page, 'components-stvgridcell--link-cell')
  const cell = page.locator('.stv-cell--link').first()
  const cbb = await cell.boundingBox()
  await page.mouse.move(cbb.x + 20, cbb.y + 20)
  await page.mouse.down()
  await page.waitForTimeout(300)
  check((await scaleOf(page, '.stv-cell--link')) === 0.985, 'link cell: scale 0.985 while pressed')
  await page.mouse.up()
  await ctx.close()
}

// ---- Scroll reveal (Foundations / Scroll reveal) ------------------------------------------------------
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'no-preference' })
  const page = await ctx.newPage()
  await go(page, 'foundations--scroll-reveal')
  const state = () =>
    page.evaluate(() => {
      const all = [...document.querySelectorAll('[data-stv-reveal]')]
      return { hidden: all.filter((e) => e.dataset.stvReveal === 'hidden').length, above: all.filter((e) => e.dataset.stvReveal === 'hidden' && e.getBoundingClientRect().top < innerHeight).length, all: all.length }
    })
  let st = await state()
  check(st.hidden > 0 && st.above === 0, `reveal: ${st.hidden} items below the fold hidden, none above`)
  // Frames at 5x duration.
  await page.addStyleTag({ content: ':root { --duration-reveal: 2100ms }' })
  await page.evaluate(() => window.scrollTo(0, 700))
  let prev = 0
  for (const t of [40, 350, 900, 2600]) {
    await page.waitForTimeout(t - prev)
    prev = t
    await page.screenshot({ path: `${out}/reveal-5x-${t}ms.png` })
  }
  await page.addStyleTag({ content: ':root { --duration-reveal: 420ms }' })
  const H = await page.evaluate(() => document.documentElement.scrollHeight)
  for (let y = 700; y < H; y += 300) {
    await page.evaluate((y) => window.scrollTo(0, y), y)
    await page.waitForTimeout(60)
  }
  await page.waitForTimeout(1000)
  st = await state()
  check(st.all === 0, `reveal: every item shown once and its attributes removed (${st.all} left)`)
  await ctx.close()
  for (const [name, opts, hash] of [['reduced motion', { reducedMotion: 'reduce' }, ''], ['hash in the URL', {}, '#x']]) {
    const c2 = await browser.newContext({ viewport: { width: 1280, height: 800 }, ...opts })
    const p2 = await c2.newPage()
    await p2.goto(`${base}/iframe.html?id=foundations--scroll-reveal&viewMode=story${hash}`, { waitUntil: 'networkidle' })
    await p2.waitForSelector('#storybook-root > *')
    check((await p2.locator('[data-stv-reveal]').count()) === 0, `reveal: nothing hidden with ${name}`)
    await c2.close()
  }
}

// ---- Reduced motion -----------------------------------------------------------------------------------
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 640 }, reducedMotion: 'reduce' })
  const page = await ctx.newPage()
  await go(page, 'components-stvnavbar--mobile')
  const t = await page.$eval('.stv-nav__panel', (el) => getComputedStyle(el).transitionProperty)
  check(t === 'opacity', `reduced motion: nav panel fades only (${t})`)
  await go(page, 'foundations--motion')
  const bt = await page.$eval('.fd-motion-demo .stv-button--primary', (el) => getComputedStyle(el).transitionProperty)
  check(bt === 'all' || bt === 'none' || !bt.includes('transform'), `reduced motion: no button transform transition (${bt})`)
  await page.locator('.fd-motion-demo .stv-button--primary').scrollIntoViewIfNeeded()
  const b = await page.locator('.fd-motion-demo .stv-button--primary').boundingBox()
  await page.mouse.move(b.x + 5, b.y + 5)
  await page.mouse.down()
  await page.waitForTimeout(250)
  check((await scaleOf(page, '.fd-motion-demo .stv-button--primary')) === 1, 'reduced motion: no press scale')
  await page.mouse.up()
  await ctx.close()
}

// ---- Touch: no hover nudge --------------------------------------------------------------------------------
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 640 }, hasTouch: true, isMobile: true })
  const page = await ctx.newPage()
  await go(page, 'foundations--motion')
  const fine = await page.evaluate(() => matchMedia('(hover: hover) and (pointer: fine)').matches)
  await page.locator('.fd-motion-demo .stv-button--text').hover()
  await page.waitForTimeout(250)
  const tr = await page.$eval('.fd-motion-demo .stv-button--text .stv-button__icon', (el) => getComputedStyle(el).transform)
  check(fine || tr === 'none', `touch: no arrow nudge (hover-capable: ${fine}, transform ${tr})`)
  await ctx.close()
}

// ---- StvSTLMedia: fade-in, constant turn, paused off-screen and in a hidden tab --------------------------------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' })
  await ctx.addInitScript(() => {
    // Frames the page asks for: the scene's loop is the only steady requester on these stories.
    window.__raf = 0
    const raf = window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame = (cb) => (window.__raf++, raf(cb))
  })
  const page = await ctx.newPage()
  await go(page, 'components-stvstlmedia--playground')
  const tr = await page.$eval('.stv-stl-media__stage', (el) => {
    const cs = getComputedStyle(el)
    return `${cs.transitionProperty} ${cs.transitionDuration} ${cs.transitionTimingFunction}`
  })
  check(tr === 'opacity 0.42s cubic-bezier(0.23, 1, 0.32, 1)', `media: the canvas fades in over the poster (${tr})`)
  await page.waitForSelector('.stv-stl-media[data-state=live]', { timeout: 20000 })
  await page.waitForTimeout(800)
  const m = page.locator('.stv-stl-media')
  const frames = []
  for (let i = 0; i < 4; i++) {
    frames.push((await m.screenshot()).toString('base64'))
    if (i === 0) await m.screenshot({ path: `${out}/stl-media-0s.png` })
    await page.waitForTimeout(1000)
  }
  await m.screenshot({ path: `${out}/stl-media-4s.png` })
  check(new Set(frames).size === 4, 'media: the model turns (every second a new frame)')
  const rate = async () => {
    const a = await page.evaluate(() => window.__raf)
    await page.waitForTimeout(1000)
    return (await page.evaluate(() => window.__raf)) - a
  }
  const onScreen = await rate()
  // Hidden tab (simulated): rendering stops.
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await page.waitForTimeout(100)
  const hidden = await rate()
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => false })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await page.waitForTimeout(100)
  const back = await rate()
  check(onScreen > 30 && hidden <= 2 && back > 30, `media: ${onScreen} frames/s on screen, ${hidden} with the tab hidden, ${back} when it shows again`)
  // Off-screen: the lazy story's card scrolled away.
  await go(page, 'components-stvstlmedia--lazy-loading')
  await page.locator('.stv-stl-media').scrollIntoViewIfNeeded()
  await page.waitForSelector('.stv-stl-media[data-state=live]', { timeout: 20000 })
  await page.waitForTimeout(600)
  const near = await rate()
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(200)
  const away = await rate()
  check(near > 30 && away <= 2, `media: ${near} frames/s in view, ${away} scrolled off-screen`)
  await ctx.close()
}
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  const page = await ctx.newPage()
  await go(page, 'components-stvstlmedia--playground')
  await page.waitForTimeout(1200)
  const r = await page.$eval('.stv-stl-media', (el) => ({ state: el.dataset.state, tr: getComputedStyle(el.querySelector('.stv-stl-media__stage')).transitionDuration }))
  check(r.state === 'poster' && r.tr === '0s', `media, reduced motion: still poster, no fade (${r.state}, ${r.tr})`)
  await page.locator('.stv-stl-media').screenshot({ path: `${out}/stl-media-reduced.png` })
  await ctx.close()
}

// ---- StvAnimatedHeading: word changes, no layout shift, stable accessible text, pauses, reduced motion ---------
{
  const ctx = await browser.newContext({ viewport: { width: 1000, height: 640 }, reducedMotion: 'no-preference' })
  await ctx.addInitScript(() => {
    window.__cls = 0
    new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__cls += e.hadRecentInput ? 0 : e.value))).observe({ type: 'layout-shift', buffered: true })
  })
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  await go(page, 'components-stvanimatedheading--playground&args=interval:1200')
  const h = page.locator('.stv-animated-heading')
  const idx = () => h.evaluate((el) => el.dataset.index)
  const tr = await page.$eval('.stv-animated-heading__word[data-state=in] .stv-animated-heading__letter:nth-child(2)', (el) => {
    const cs = getComputedStyle(el)
    return `${cs.transitionProperty} ${cs.transitionDuration} ${cs.transitionTimingFunction} ${cs.transitionDelay}`
  })
  check(/^transform, opacity 0\.3s, 0\.3s cubic-bezier\(0\.23, 1, 0\.32, 1\)/.test(tr) && tr.endsWith('0.03s'), `heading: letters rise with --duration-word and --ease-out, 30 ms stagger (${tr})`)
  const a11y0 = await h.ariaSnapshot()
  check((await h.locator('.stv-animated-heading__stage[aria-hidden=true]').count()) === 1 && (await page.locator('[aria-live]').count()) === 0, 'heading: the words are aria-hidden, nothing is live')
  const geo = () =>
    page.evaluate(() => {
      const r = (s) => document.querySelector(s).getBoundingClientRect()
      const a = r('.stv-animated-heading'), b = r('.ah-demo__text')
      return [a.width, a.height, b.top, b.left].map((n) => Math.round(n * 100) / 100).join(',')
    })
  const g0 = await geo()
  check((await idx()) === '0', 'heading: starts on the first word')
  // Watch the boxes every frame through three changes.
  const seen = await page.evaluate(
    () =>
      new Promise((resolve) => {
        const el = document.querySelector('.stv-animated-heading')
        const text = document.querySelector('.ah-demo__text')
        const boxes = new Set(), order = [el.dataset.index], ghosts = []
        const t0 = performance.now()
        const tick = () => {
          // A word that is not 'in' or 'out' must be fully hidden on every frame (no ghost after the reset).
          for (const w of el.querySelectorAll('.stv-animated-heading__word[data-state=wait] .stv-animated-heading__letter')) {
            const cs = getComputedStyle(w)
            if (cs.visibility !== 'hidden' || cs.opacity !== '0') ghosts.push(`${Math.round(performance.now() - t0)}ms ${w.textContent}`)
          }
          const a = el.getBoundingClientRect(), b = text.getBoundingClientRect()
          boxes.add([a.width, a.height, b.top, b.left].map((n) => Math.round(n * 100) / 100).join(','))
          if (order.at(-1) !== el.dataset.index) order.push(el.dataset.index)
          if (order.length >= 4 || performance.now() - t0 > 9000) resolve({ boxes: [...boxes], order, ghosts })
          else requestAnimationFrame(tick)
        }
        tick()
      }),
  )
  check(seen.ghosts.length === 0, `heading: a reset word never shows (${seen.ghosts.length} ghost letter frames ${seen.ghosts.slice(0, 4).join(', ')})`)
  check(seen.order.join('') === '0123', `heading: changes word in order (${seen.order.join(' → ')})`)
  check(seen.boxes.length === 1 && seen.boxes[0] === g0, `heading: no box moves on any frame (${seen.boxes.length} distinct: ${seen.boxes.join(' | ')})`)
  const cls = await page.evaluate(() => window.__cls)
  check(cls === 0, `heading: CLS ${cls}`)
  check((await h.ariaSnapshot()) === a11y0, `heading: accessible text stays ${JSON.stringify(a11y0)}`)
  // Hidden tab: no change; visible again: the word is held a full interval.
  const setHidden = (v) =>
    page.evaluate((v) => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => v })
      document.dispatchEvent(new Event('visibilitychange'))
    }, v)
  await setHidden(true)
  const ih = await idx()
  await page.waitForTimeout(2000)
  check((await idx()) === ih && !(await h.evaluate((el) => el.hasAttribute('data-running'))), 'heading: paused while the tab is hidden')
  await setHidden(false)
  await page.waitForTimeout(600)
  check((await idx()) === ih, 'heading: holds the word after the tab shows again')
  await page.waitForTimeout(1000)
  check((await idx()) !== ih, 'heading: changes again after a full interval')
  // Off-screen: scrolled away, no change.
  await page.evaluate(() => document.querySelector('#storybook-root').after(Object.assign(document.createElement('div'), { style: 'height: 3000px' })))
  await page.evaluate(() => window.scrollTo(0, 2000))
  await page.waitForTimeout(100)
  const io = await idx()
  await page.waitForTimeout(2000)
  check((await idx()) === io && !(await h.evaluate((el) => el.hasAttribute('data-running'))), 'heading: paused while off-screen')
  check(errors.length === 0, `heading: no page errors ${JSON.stringify(errors)}`)
  // Frames at 5x duration.
  await go(page, 'components-stvanimatedheading--playground&args=interval:1200')
  await page.addStyleTag({ content: ':root { --duration-word: 1500ms }' })
  await page.waitForFunction(() => document.querySelector('.stv-animated-heading').dataset.index === '1', null, { timeout: 8000 })
  let prev = 0
  for (const t of [60, 300, 700, 2100]) {
    await page.waitForTimeout(t - prev)
    prev = t
    await page.locator('.ah-demo').screenshot({ path: `${out}/heading-5x-${t}ms.png` })
  }
  await ctx.close()
}
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 640 }, reducedMotion: 'reduce' })
  const page = await ctx.newPage()
  await go(page, 'components-stvanimatedheading--playground&args=interval:1000')
  const h = page.locator('.stv-animated-heading')
  await page.waitForTimeout(2500)
  const r = await h.evaluate((el) => ({ words: el.querySelectorAll('.stv-animated-heading__word').length, index: el.dataset.index, text: el.querySelector('.stv-animated-heading__stage').textContent.trim(), running: el.hasAttribute('data-running') }))
  check(r.words === 1 && r.index === '0' && r.text === 'Hallo,' && !r.running, `heading, reduced motion: the first word, still (${JSON.stringify(r)})`)
  check((await h.ariaSnapshot()).includes('"Hallo,"'), 'heading, reduced motion: accessible text is the label')
  await page.locator('.ah-demo').screenshot({ path: `${out}/heading-reduced.png` })
  await ctx.close()
}

await browser.close()
console.log(failures ? `${failures} failures` : 'all ok')
process.exit(failures ? 1 : 0)
