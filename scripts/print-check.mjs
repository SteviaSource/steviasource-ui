// StvPrintViewer: stage, toolbar and caption, keyboard and focus, drag and throw, click, tabs, auto-rotate, no frames
// while idle, fullscreen, v-model, reduced motion, touch (a vertical swipe scrolls the page and turns nothing over).
// Usage: CHROMIUM_PATH=... node scripts/print-check.mjs <storybook-url>
import { chromium } from 'playwright'

const base = process.argv[2] ?? 'http://localhost:6006'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
let failures = 0
const check = (ok, msg) => {
  if (!ok) failures++
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`)
}
const errors = []
const open = async (ctx, id) => {
  const page = await ctx.newPage()
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/favicon/.test(m.location().url) && errors.push(m.text()))
  await page.addInitScript(() => {
    window.__frames = 0
    const raf = window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame = (cb) => raf((t) => (window.__frames++, cb(t)))
  })
  await page.goto(`${base}/iframe.html?id=components-stvprintviewer--${id}&viewMode=story`, { waitUntil: 'networkidle' })
  await page.waitForSelector('.stv-print__scene[tabindex="0"]')
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(300)
  return page
}
/** Angles of piece `i`, the pressed buttons, the caption and the text alternatives that are exposed. */
const state = (page, i = 0) =>
  page.evaluate((i) => {
    const t = document.querySelectorAll('.stv-print__turn')[i].style.transform
    return {
      pitch: Math.round(-parseFloat(/rotateX\(([-\d.e]+)/.exec(t)[1]) * 10) / 10,
      yaw: Math.round(parseFloat(/rotateY\(([-\d.e]+)/.exec(t)[1]) * 10) / 10,
      x: Math.round(new DOMMatrix(document.querySelectorAll('.stv-print__piece')[i].style.transform).m41),
      on: [...document.querySelectorAll('.stv-print [aria-pressed=true]')].map((b) => b.getAttribute('aria-label') ?? b.textContent.trim()).join(' · '),
      caption: document.querySelector('.stv-viewer__caption')?.innerText.replace(/\s+/g, ' ').trim(),
      alts: [...document.querySelectorAll('.stv-print__face:not([aria-hidden]) img')].map((m) => m.alt),
      live: document.querySelector('.stv-print [aria-live]').textContent,
    }
  }, i)
const rest = (page) => page.waitForTimeout(1300)
const stageBox = async (page) => {
  const b = await page.locator('.stv-print__scene').boundingBox()
  return { ...b, cx: b.x + b.width / 2, cy: b.y + b.height / 2 }
}
const near = (a, b, d = 0.6) => Math.abs(a - b) <= d

const desk = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' })
{
  const page = await open(desk, 'playground')
  let s = await state(page)
  check(s.yaw === -24 && s.pitch === 5 && s.on === 'Voucher · Front', `rest: ${s.yaw}° / ${s.pitch}°, on: ${s.on}`)
  check(s.caption === 'PIECE Voucher FORMAT 148 × 105 mm SIDES Front and back', `caption: ${s.caption}`)
  check(s.alts.length === 2 && s.alts.every((a) => /front:/.test(a)), `text alternatives: ${s.alts.join(' | ')}`)
  const label = await page.$eval('.stv-print__scene', (el) => `${el.getAttribute('role')} "${el.getAttribute('aria-label')}", help "${document.getElementById(el.getAttribute('aria-describedby')).textContent}"`)
  check(/^group "Voucher and Card in 3D", help "Left and right .* choose the piece\."$/.test(label), `stage: ${label}`)

  // Tab order, rings, legend, tooltips.
  const order = []
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press('Tab')
    const a = await page.evaluate(() => {
      const el = document.activeElement
      const cs = getComputedStyle(el)
      const tip = (el.closest('.stv-viewer__segment') ?? el).querySelector(':scope > .stv-viewer__tip')
      return { name: el.getAttribute('aria-label') ?? el.textContent.trim(), ring: `${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineOffset}`, h: el.offsetHeight, tip: tip && getComputedStyle(tip).visibility === 'visible' ? tip.textContent.trim() : '' }
    })
    if (i === 0) check(await page.isVisible('.stv-print__keys') && !(await page.isVisible('.stv-viewer__hint')), 'stage focus: key legend instead of the hint')
    if (a.ring !== 'solid 2px -4px' || (i && (a.h !== 44 || !a.tip))) check(false, `focus on ${a.name}: ring ${a.ring}, ${a.h} px, tooltip "${a.tip}"`)
    order.push(i ? `${a.name} [${a.tip}]` : a.name)
  }
  check(order.length === 8 && /Fullscreen \[Fullscreen F\]$/.test(order.at(-1)), `Tab order, each with ring and tooltip: ${order.join(' · ')}`)
  await page.keyboard.press('2')
  await page.keyboard.press('ArrowLeft')
  await rest(page)
  s = await state(page)
  check(s.yaw === -24 && /^Voucher/.test(s.on), 'keys do nothing while a button has focus')

  // Keyboard.
  await page.focus('.stv-print__scene')
  const key = async (k, times = 1) => {
    for (let i = 0; i < times; i++) await page.keyboard.press(k)
    await rest(page)
    return state(page)
  }
  s = await key('ArrowRight')
  check(s.yaw === -9, `→ turns 15° (${s.yaw})`)
  s = await key('ArrowLeft', 2)
  check(s.yaw === -39, `← turns back (${s.yaw})`)
  s = await key('ArrowUp')
  check(s.pitch === 12, `↑ tilts 7° (${s.pitch})`)
  s = await key('ArrowUp', 6)
  check(s.pitch === 28, `↑ stops at 28° (${s.pitch})`)
  s = await key('ArrowDown', 12)
  check(s.pitch === -22, `↓ stops at −22° (${s.pitch})`)
  s = await key('0')
  check(s.yaw === -24 && s.pitch === 5, `0 resets (${s.yaw} / ${s.pitch})`)
  s = await key('Enter')
  check(s.yaw === 156 && s.on === 'Voucher · Back' && /back:/.test(s.live) && /back:/.test(s.alts[0]), `Enter turns over (${s.yaw}, on: ${s.on}, announced "${s.live}")`)
  s = await key('2')
  check(s.on === 'Card · Front' && /85 × 55 mm/.test(s.caption), `2 chooses the card, with its own side (on: ${s.on}; ${s.caption})`)
  s = await key('1')
  check(s.on === 'Voucher · Back' && s.yaw === 156, `1 goes back, the voucher still shows its back (${s.on})`)
  s = await key('Enter')
  check(s.yaw === 336 && s.on === 'Voucher · Front', `Enter again: on the same way round (${s.yaw})`)
  await page.keyboard.press('a')
  await page.waitForTimeout(500)
  const y1 = (await state(page)).yaw
  await page.waitForTimeout(1000)
  const y2 = (await state(page)).yaw
  check(near(y2 - y1, 26, 5), `A: auto-rotate, ${(y2 - y1).toFixed(1)}° in a second`)
  s = await key('ArrowLeft')
  check(!/Auto-rotate/.test(s.on), 'a key stops auto-rotate')
  await key('0')

  // No frames while nothing moves.
  const f0 = await page.evaluate(() => window.__frames)
  await page.waitForTimeout(600)
  check(f0 === (await page.evaluate(() => window.__frames)), 'idle: no animation frames')

  // Fullscreen.
  await page.keyboard.press('f')
  await page.waitForTimeout(500)
  const fs = await page.$eval('.stv-print__stage', (el) => ({ on: el.classList.contains('is-fullscreen'), h: el.offsetHeight, touch: getComputedStyle(el.querySelector('.stv-print__scene')).touchAction }))
  check(fs.on && fs.h === 900 && fs.touch === 'none', `F: fullscreen, ${fs.h} px, touch-action ${fs.touch}`)
  await page.keyboard.press('Escape')
  await page.waitForTimeout(500)
  check(await page.evaluate(() => !document.querySelector('.is-fullscreen') && document.activeElement.getAttribute('aria-label') === 'Fullscreen'), 'Esc leaves, focus on the Fullscreen button')
  await page.close()
}
{
  // Mouse.
  const page = await open(desk, 'playground')
  const b = await stageBox(page)
  const first = await state(page)
  await page.mouse.move(b.x + b.width - 2, b.cy)
  await rest(page)
  let s = await state(page)
  check(near(s.yaw, -17, 0.1), `the mouse leans the piece (${s.yaw}° at the right edge)`)
  await page.mouse.move(b.x + b.width / 2, b.y - 20)
  await rest(page)
  check((await state(page)).yaw === -24, 'and it stands straight again when the mouse leaves')
  const vx = b.x + b.width * 0.35
  await page.mouse.move(vx, b.cy)
  await page.mouse.down()
  await page.mouse.move(vx + 100, b.cy, { steps: 10 })
  await page.waitForTimeout(150)
  s = await state(page)
  // The lean of the moment is part of the angle and runs out during the drag.
  check(near(s.yaw, -24 + 45, 4), `drag: 100 px turn 45° (${s.yaw})`)
  check(!(await page.isVisible('.stv-viewer__hint')), 'drag: hint hidden')
  await page.mouse.move(vx + 100, b.cy - 400, { steps: 10 })
  await page.waitForTimeout(100)
  s = await state(page)
  check(s.pitch > 28 && s.pitch < 48, `drag: tilt gives way softly beyond 28° (${s.pitch})`)
  await page.mouse.up()
  await rest(page)
  s = await state(page)
  check(near(s.yaw, -24, 7.1) && near(s.pitch, 5, 5) && /Front/.test(s.on), `held, then released: back to the nearest side (${s.yaw} / ${s.pitch})`)
  await page.mouse.move(vx, b.cy)
  await page.mouse.down()
  await page.mouse.move(vx + 160, b.cy, { steps: 5 })
  await page.mouse.up()
  await rest(page)
  s = await state(page)
  check(/Back/.test(s.on), `throw: carries on to the other side (${s.yaw}, on: ${s.on})`)
  await page.mouse.click(vx, b.cy)
  await rest(page)
  check(/Front/.test((await state(page)).on), 'click on the piece turns it over')
  await page.mouse.click(b.x + 20, b.cy)
  await rest(page)
  s = await state(page)
  check(s.on === 'Voucher · Front', 'click beside the pieces does nothing')
  await page.mouse.click(b.x + b.width * 0.74, b.y + b.height * 0.65)
  await rest(page)
  s = await state(page)
  check(s.on === 'Card · Front' && s.x !== first.x, `click on the card brings it forward (on: ${s.on})`)
  // Interrupted: a second click takes over mid-turn.
  await page.getByRole('button', { name: 'Voucher' }).click()
  await page.getByRole('button', { name: 'Back' }).click()
  await page.waitForTimeout(120)
  await page.getByRole('button', { name: 'Front' }).click()
  await rest(page)
  check((await state(page)).on === 'Voucher · Front', 'Back, then Front mid-turn: ends on the front')
  await page.close()
}
{
  // v-model from outside.
  const page = await open(desk, 'controlled')
  const pick = async (name) => {
    await page.getByLabel(name, { exact: true }).and(page.locator('input')).click()
    await rest(page)
    return state(page)
  }
  const inputs = () => page.$$eval('#storybook-root input', (els) => els.map((e) => +e.checked).join(''))
  check((await pick('Back')).on === 'Voucher · Back', 'v-model:side turns it over')
  check((await pick('Card')).on === 'Card · Front' && (await inputs()) === '01100', `v-model:active; the bound side follows the card (${await inputs()})`)
  await pick('Auto-rotate')
  await page.waitForTimeout(6000)
  check(/Auto-rotate/.test((await state(page)).on), 'v-model:autoRotate keeps turning past the back')
  await page.getByRole('button', { name: 'Voucher' }).click()
  await rest(page)
  const s = await state(page)
  check(s.on === 'Voucher · Back' && (await inputs()) === '10010', `a tab stops it and reports back (on: ${s.on}, ${await inputs()})`)
  await page.close()
}
{
  const page = await open(desk, 'single-piece')
  const n = await page.$$eval('.stv-print__pieces', (e) => e.length)
  check(n === 0 && !/choose/.test(await page.$eval('.stv-print [hidden]', (e) => e.textContent)), 'one piece: no tabs')
  await page.close()
  const p2 = await open(desk, 'without-caption')
  check((await p2.$('.stv-viewer__caption')) === null && (await stageBox(p2)).height === 420, 'caption off, height 420')
  await p2.close()
}
await desk.close()

// ---- Reduced motion ------------------------------------------------------------------------------------------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  let page = await open(ctx, 'auto-rotate')
  check(await page.getByRole('button', { name: 'Auto-rotate' }).isDisabled() && (await state(page)).yaw === -24, 'reduced motion: auto-rotate off and disabled')
  await page.close()
  page = await open(ctx, 'playground')
  const b = await stageBox(page)
  await page.mouse.move(b.x + b.width - 2, b.cy)
  await page.waitForTimeout(200)
  check((await state(page)).yaw === -24, 'reduced motion: no leaning')
  await page.getByRole('button', { name: 'Back' }).click()
  await page.waitForTimeout(50)
  check((await state(page)).yaw === 156, 'reduced motion: the side changes at once')
  await page.getByRole('button', { name: 'Card' }).click()
  await page.waitForTimeout(50)
  const x = (await state(page, 1)).x
  await page.waitForTimeout(500)
  check(x === (await state(page, 1)).x && (await state(page)).on === 'Card · Front', 'reduced motion: the piece changes at once')
  await ctx.close()
}

// ---- Touch (390) ---------------------------------------------------------------------------------------------
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 560 }, hasTouch: true, isMobile: true })
  const page = await open(ctx, 'playground')
  const b0 = await stageBox(page)
  const tools = await page.$$eval('.stv-print button', (els) => els.filter((e) => e.offsetWidth).map((e) => e.textContent.trim()).join(' · '))
  check(b0.height === 400 && tools === 'Voucher · Card · Front · Back', `mobile: ${b0.height} px, ${tools}`)
  check((await page.$eval('.stv-viewer__hint', (el) => el.innerText.replace(/\s+/g, ' ').trim())) === '( SWIPE ) TURN', 'touch hint')
  check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'mobile: no sideways overflow')
  const cdp = await ctx.newCDPSession(page)
  const swipe = async (dx, dy) => {
    const b = await stageBox(page)
    const at = (i) => [{ x: Math.round(b.cx - 60 + dx * i), y: Math.round(b.y + 150 + dy * i) }]
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(0) })
    for (let i = 1; i <= 12; i++) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(i) })
      await page.waitForTimeout(16)
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await rest(page)
    return { ...(await state(page)), scroll: await page.evaluate(() => scrollY) }
  }
  let s = await swipe(0, -14)
  check(s.scroll > 50 && s.yaw === -24 && s.on === 'Voucher · Front', `vertical swipe scrolls the page (${Math.round(s.scroll)} px) and leaves the piece alone (${s.yaw}°)`)
  await page.evaluate(() => scrollTo(0, 0))
  s = await swipe(14, 0)
  check(s.scroll === 0 && s.on === 'Voucher · Back', `horizontal swipe turns it, the page stays (${s.yaw}°)`)
  await page.touchscreen.tap(b0.cx - 60, b0.y + 120)
  await rest(page)
  check((await state(page)).on === 'Voucher · Front', 'tap turns it over')
  await ctx.close()
}

check(errors.length === 0, `no console errors${errors.length ? `: ${errors.join(' | ')}` : ''}`)
await browser.close()
console.log(failures ? `${failures} failed` : 'all passed')
process.exit(failures ? 1 : 0)
