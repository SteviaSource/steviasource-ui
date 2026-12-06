import type { Directive } from 'vue'

/**
 * vStvReveal: fade + rise items into view once, the first time they scroll in (styles in utilities.css,
 * tokens --duration-reveal, --reveal-distance, --ease-out).
 *
 *   <section v-stv-reveal>                               the element itself
 *   <div v-stv-reveal="':scope > *'">                    each matching item on its own
 *   <StvGrid v-stv-reveal.inner="':scope > *'">          each item's children (cells on an ink sheet: the grid
 *                                                        lines stay, only the content arrives)
 *   <StvGrid reveal>                                     the same with stvSheetItems (below)
 *
 * Choreography: one IntersectionObserver for the whole page. Items that come into view in the same frame (a
 * section header and the first row of cards) form one group and are staggered in document order with shrinking
 * gaps (0, 70, 125, 170, 210, 245, 275, 300 ms, then 300): the lead first, the rest as one wave, the whole group
 * inside ~300 ms plus the duration. Items scrolled to later start their own group, without waiting.
 *
 * Nothing is ever hidden unless all of this holds when the item mounts: IntersectionObserver exists,
 * prefers-reduced-motion is not "reduce", the URL has no hash (a jump to an anchor shows its target at once) and the
 * item starts below the fold. Items already on screen never wait. Keyboard focus inside a hidden item shows it at
 * once. When an item has finished, its attributes are removed, so no transition or transform is left behind.
 */

type RevealEl = HTMLElement & { __stvRevealItems?: HTMLElement[] }

/**
 * Which elements of a StvGrid arrive as one item (StvGrid `reveal`, or `v-stv-reveal.inner="stvSheetItems"`).
 * A sheet draws its lines with its ink background, so the items are its cells and the bands that sit directly on
 * it, and the `inner` modifier fades their content, never the cell itself:
 * - cells (.stv-cell) and the pager (.stv-next) on the sheet;
 * - the cells of a StvTimelineEntry (.stv-exp, a subgrid wrapper);
 * - cells one or two wrappers down (a subgrid row of cells, a section > list of cells);
 * - a StvMediaBand on the sheet, and the element on the sheet that holds a StvCarousel (e.g. its section).
 */
export const stvSheetItems = [
  ':scope > .stv-cell',
  ':scope > .stv-next',
  ':scope > .stv-exp > *',
  ':scope > :not(.stv-cell, .stv-exp, .stv-next) > .stv-cell',
  ':scope > :not(.stv-cell, .stv-exp, .stv-next) > :not(.stv-cell) > .stv-cell',
  ':scope > .stv-media-band',
  ':scope > :has(> .stv-strip)',
].join(', ')

const GAPS = [70, 55, 45, 40, 35, 30, 25]
const MAX_DELAY = 300
let io: IntersectionObserver | null = null

function delayFor(i: number): number {
  let d = 0
  for (let k = 0; k < i; k++) d += GAPS[Math.min(k, GAPS.length - 1)] ?? 0
  return Math.min(d, MAX_DELAY)
}

function durationMs(el: HTMLElement): number {
  const v = getComputedStyle(el).getPropertyValue('--duration-reveal').trim()
  const n = Number.parseFloat(v)
  return Number.isFinite(n) ? (v.endsWith('ms') ? n : v.endsWith('s') ? n * 1000 : n) : 420
}

function show(el: HTMLElement, delay: number) {
  io?.unobserve(el)
  if (el.dataset.stvReveal !== 'hidden') return
  el.style.setProperty('--stv-reveal-delay', `${delay}ms`)
  el.dataset.stvReveal = 'shown'
  window.setTimeout(() => clear(el), delay + durationMs(el) + 80)
}

function clear(el: HTMLElement) {
  delete el.dataset.stvReveal
  delete el.dataset.stvRevealInner
  el.style.removeProperty('--stv-reveal-delay')
}

function observer(): IntersectionObserver {
  if (io) return io
  io = new IntersectionObserver(
    (entries) => {
      const entering = entries
        .filter((e) => e.isIntersecting)
        .map((e) => e.target as HTMLElement)
        .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
      entering.forEach((el, i) => show(el, delayFor(i)))
    },
    // Start a little before the item is fully in: fast scrollers never see an empty slot for long.
    { rootMargin: '0px 0px -6% 0px', threshold: 0 },
  )
  return io
}

function canAnimate(): boolean {
  return (
    typeof window !== 'undefined' &&
    'IntersectionObserver' in window &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
    !window.location.hash
  )
}

function onFocusIn(e: FocusEvent) {
  const item = (e.target as Element | null)?.closest?.('[data-stv-reveal="hidden"]')
  if (item instanceof HTMLElement) show(item, 0)
}

function items(el: HTMLElement, selector: unknown): HTMLElement[] {
  if (typeof selector !== 'string' || !selector) return [el]
  return Array.from(el.querySelectorAll<HTMLElement>(selector))
}

export const vStvReveal: Directive<HTMLElement, string | undefined> = {
  mounted(el, binding) {
    if (!canAnimate()) return
    const list = items(el, binding.value)
    const fold = window.innerHeight
    const hidden: HTMLElement[] = []
    for (const item of list) {
      if (item.getBoundingClientRect().top < fold) continue // on screen now: never wait
      item.dataset.stvReveal = 'hidden'
      if (binding.modifiers.inner) item.dataset.stvRevealInner = ''
      observer().observe(item)
      hidden.push(item)
    }
    ;(el as RevealEl).__stvRevealItems = hidden
    if (hidden.length) el.addEventListener('focusin', onFocusIn)
  },
  beforeUnmount(el) {
    const hidden = (el as RevealEl).__stvRevealItems ?? []
    for (const item of hidden) {
      io?.unobserve(item)
      clear(item)
    }
    el.removeEventListener('focusin', onFocusIn)
  },
}
