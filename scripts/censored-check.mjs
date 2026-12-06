// Checks that a censored StvCard leaks nothing: the real title, description, index, year, media and link
// targets must not be in its DOM or in the accessibility tree; aria-label, aria-hidden bars, no tab stops.
// Usage: CHROMIUM_PATH=... node scripts/censored-check.mjs <storybook-url>
import { chromium } from 'playwright'

const base = process.argv[2] ?? 'http://localhost:6006'
// The secrets passed to the censored card in each story (see stories/StvCard.stories.ts).
const secrets = {
  title: 'Secret Client App',
  description: 'Confidential project for a client',
  media: 'Secret screens',
  storyMedia: 'App screens',
  link1Href: '#secret-case-study',
  link2Href: 'secret-client-app',
  heading: 'project-05',
}
const stories = [
  ['components-stvcard--censored', 1440, ['index 05', /\b05\b/], ['year', /2026/]],
  ['components-stvcard--censored-mobile', 390, ['index 05', /\b05\b/], ['year', /2026/]],
  ['components-stvcard--row', 1440, ['index 05', /\b05\b/]],
]
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
const page = await browser.newPage()
let failures = 0
const check = (ok, msg) => {
  if (!ok) failures++
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`)
}
for (const [id, width, ...patterns] of stories) {
  await page.setViewportSize({ width, height: 900 })
  await page.goto(`${base}/iframe.html?id=${id}&viewMode=story`, { waitUntil: 'networkidle' })
  await page.waitForSelector('#storybook-root > *')
  const card = page.locator('.stv-project-card.is-censored')
  check((await card.count()) === 1, `${id}: one censored card`)
  const html = await card.evaluate((el) => el.outerHTML)
  const text = await card.evaluate((el) => el.textContent)
  // Media (Story) uses a different secret than the Row; test every one that the story passes.
  for (const [name, value] of Object.entries(secrets)) check(!html.includes(value), `${id}: ${name} not in the DOM`)
  for (const [name, re] of patterns) check(!re.test(text), `${id}: ${name} not in the text`)
  check(!html.includes('href'), `${id}: no href in the card`)
  const a = await card.evaluate((el) => ({
    label: el.getAttribute('aria-label'),
    labelledby: el.getAttribute('aria-labelledby'),
    disabled: el.getAttribute('aria-disabled'),
    headings: el.querySelectorAll('h1, h2, h3, h4, h5, h6').length,
    media: el.querySelectorAll('.stv-project-card__media-inner, img, svg, video').length,
    bars: [...el.querySelectorAll('.stv-project-card__bar')].length,
    barsHidden: [...el.querySelectorAll('.stv-project-card__bar')].every((b) => b.closest('[aria-hidden="true"]')),
    focusable: el.querySelectorAll('a, button, input, select, textarea, [tabindex]').length,
    tags: [...el.querySelectorAll('.stv-tag')].map((t) => t.textContent.trim()),
  }))
  check(a.label === 'Project in progress, coming soon' && !a.labelledby, `${id}: aria-label "${a.label}"`)
  check(a.disabled === 'true', `${id}: aria-disabled`)
  check(a.headings === 0 && a.media === 0, `${id}: no heading, no media (${a.headings}, ${a.media})`)
  check(a.bars === 6 && a.barsHidden, `${id}: 6 redaction bars, all aria-hidden`)
  check(a.focusable === 0, `${id}: nothing focusable (${a.focusable})`)
  // Accessibility tree: the label, the tags and "Coming soon"; none of the secrets.
  const tree = await card.ariaSnapshot()
  check(tree.includes('Project in progress, coming soon'), `${id}: tree has the label`)
  check(a.tags.length > 0 && a.tags.every((t) => tree.toLowerCase().includes(t.toLowerCase())), `${id}: tree has the tags ${a.tags.join(', ')}`)
  check(!Object.values(secrets).some((v) => tree.includes(v)) && !/2026|\b05\b/.test(tree), `${id}: no secrets in the tree`)
  // Bars: sizes from the design.
  const sizes = await card.evaluate((el) => {
    const body = el.querySelector('.stv-project-card__body')
    const cs = getComputedStyle(body)
    const inner = body.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
    const r = (s) => [...el.querySelectorAll(s)].map((b) => { const x = b.getBoundingClientRect(); return [Math.round(x.width), Math.round(x.height)] })
    return { inner, pad: cs.paddingLeft, index: r('.stv-project-card__bar--index'), year: r('.stv-project-card__bar--year'), title: r('.stv-project-card__bar--title'), text: r('.stv-project-card__bar--text') }
  })
  const near = (v, t) => Math.abs(v - t) <= 1
  check(near(sizes.index[0][0], 18) && sizes.index[0][1] === 10 && near(sizes.year[0][0], 34) && sizes.year[0][1] === 10, `${id}: index / year bars ${JSON.stringify([sizes.index, sizes.year])}`)
  check(near(sizes.title[0][0], sizes.inner * 0.62) && sizes.title[0][1] === 22, `${id}: title bar ${sizes.title[0]} (inner ${sizes.inner})`)
  check([1, 0.94, 0.58].every((f, i) => near(sizes.text[i][0], sizes.inner * f) && sizes.text[i][1] === 13), `${id}: text bars ${JSON.stringify(sizes.text)}`)
  check(sizes.pad === (width < 768 ? '20px' : '32px'), `${id}: body padding ${sizes.pad}`)
}
await browser.close()
console.log(failures ? `${failures} failures` : 'all ok')
process.exit(failures ? 1 : 0)
