<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import ViewerIcon from '../viewer/ViewerIcon.vue'
import { useViewerFullscreen } from '../viewer/fullscreen'
import { stvPrintViewerLabels } from '../print/labels'
import {
  AUTO_ROTATE, clampTilt, extent, isBack, jump, LEAN, lift, light, NARROW, nearestFront, nearestSide, place, REST, softTilt,
  spring, step, stepBack,
} from '../print/motion'
import { fill } from '../stl/labels'
import type { StvPrintFact, StvPrintItem, StvPrintSide, StvPrintViewerLabels } from '../types'

/**
 * StvPrintViewer (FigCraft "Print Viewer"): a printed, two-sided piece (voucher, business card) as an object to drag,
 * turn over and swap, on the stage of StvSTLViewer with the same hints, toolbar and caption row. CSS 3D only.
 *
 * Sizes and the resting pose are CSS (container units), so the server-rendered markup already shows the front; the
 * script takes over the transforms once mounted and runs frames only while something moves.
 *
 * Stage: one tab stop. While it has focus: ← → turn 15°, ↑ ↓ tilt 7°, Enter turns over, 1 2 … choose the piece, 0 resets,
 * A auto-rotate, F fullscreen. Touch: horizontal swipes turn, vertical ones scroll the page (free in fullscreen).
 */
const props = withDefaults(
  defineProps<{
    /** The pieces, best one or two; a single one has no tabs. */
    items: StvPrintItem[]
    /** The paper row under the stage (piece, format, sides, or the item's `facts`). */
    caption?: boolean
    /** Stage height in px at every width; default 600, below 768 px 400. */
    height?: number | null
    /** Locale for the format (85.6 × 54 mm) and the list of names in the stage's label. */
    locale?: string
    /** Any built-in string; English defaults in `stvPrintViewerLabels`. */
    labels?: Partial<StvPrintViewerLabels>
  }>(),
  { caption: true, height: null, locale: 'en-US', labels: () => ({}) },
)

/** v-model:active, the index of the piece in front. */
const active = defineModel<number>('active', { default: 0 })
/** v-model:side, the side the active piece shows. Each piece keeps its side while another one is active. */
const side = defineModel<StvPrintSide>('side', { default: 'front' })
/** v-model:autoRotate; off by default and under reduced motion; stops at the first touch. */
const autoRotate = defineModel<boolean>('autoRotate', { default: false })

const emit = defineEmits<{
  /** Entered or left fullscreen. */
  fullscreen: [on: boolean]
}>()

const L = computed<StvPrintViewerLabels>(() => ({ ...stvPrintViewerLabels, ...props.labels }))
const helpId = `stv-print-help-${useId()}`

const root = ref<HTMLElement | null>(null)
const stage = ref<HTMLElement | null>(null)
const scene = ref<HTMLElement | null>(null)
const fsButton = ref<HTMLButtonElement | null>(null)
/** False in server-rendered markup: the controls are there but disabled until the script runs. */
const ready = ref(false)
const reduced = ref(false)
const dragging = ref(false)
const live = ref('')

// ---- state ---------------------------------------------------------------------------------------------------
interface Piece {
  yaw: ReturnType<typeof spring>
  pitch: ReturnType<typeof spring>
  leanX: ReturnType<typeof spring>
  leanY: ReturnType<typeof spring>
  x: ReturnType<typeof spring>
  y: ReturnType<typeof spring>
  z: ReturnType<typeof spring>
}
const newPiece = (back = false): Piece => ({
  yaw: spring(REST.yaw + (back ? 180 : 0)),
  pitch: spring(REST.pitch),
  leanX: spring(0),
  leanY: spring(0),
  x: spring(0),
  y: spring(0),
  z: spring(0),
})
const clampIndex = (i: number) => Math.max(0, Math.min(props.items.length - 1, Math.trunc(i) || 0))
// The moving state is plain data (it changes every frame); `sync` writes what the template and the models need.
let current = clampIndex(active.value)
let turning = false
let pieces: Piece[] = props.items.map((_, i) => newPiece(i === current && side.value === 'back'))
/** The models' last known values: a bound model only reads its new value after the parent has rendered. */
const told = { active: active.value, side: side.value, autoRotate: autoRotate.value }
const shown = ref({ active: current, sides: pieces.map(sideOf) })

function sideOf(p: Piece): StvPrintSide {
  return isBack(p.yaw.to) ? 'back' : 'front'
}
function sync() {
  const sides = pieces.map(sideOf)
  if (shown.value.active !== current || shown.value.sides.join() !== sides.join()) shown.value = { active: current, sides }
  if (told.active !== current) active.value = told.active = current
  const s = sides[current]
  if (s && told.side !== s) side.value = told.side = s
  if (told.autoRotate !== turning) autoRotate.value = told.autoRotate = turning
}

// ---- drawing -------------------------------------------------------------------------------------------------
interface PieceEls {
  root: HTMLElement
  turn: HTMLElement
  shadow: HTMLElement
  shades: HTMLElement[]
  glows: HTMLElement[]
}
let els: PieceEls[] = []
/** Stage width and px per mm, read from the CSS that sizes the pieces. */
let stageWidth = 0
let mm = 0

function measure() {
  const el = scene.value
  if (!el) return
  const all = <T extends HTMLElement>(parent: Element, sel: string) => [...parent.querySelectorAll<T>(sel)]
  const shadows = all(el, '.stv-print__shadow')
  els = all(el, '.stv-print__piece').map((r, i) => ({
    root: r,
    turn: r.querySelector<HTMLElement>('.stv-print__turn')!,
    shadow: shadows[i]!,
    shades: all(r, '.stv-print__shade'),
    glows: all(r, '.stv-print__glow'),
  }))
  stageWidth = el.clientWidth
  const face = el.querySelector('.stv-print__face')
  // Faces are laid out at twice their size, see the styles.
  mm = face && stageWidth ? parseFloat(getComputedStyle(face).width) / 2 / props.items[0]!.width : 0
}
function layout(at: 'glide' | 'jump') {
  if (!mm) return
  const tallest = extent(props.items).height
  pieces.forEach((p, i) => {
    const to = place(props.items, i, current, stageWidth < NARROW)
    p.x.to = to.x * stageWidth
    p.y.to = ((tallest - props.items[i]!.height) / 2) * mm + to.y - 14
    p.z.to = to.z
    if (at === 'jump') [p.x, p.y, p.z].forEach((s) => jump(s))
  })
}
function draw() {
  if (!mm) return
  const floor = (extent(props.items).height * mm) / 2 - (stageWidth < NARROW ? 26 : 4)
  pieces.forEach((p, i) => {
    const el = els[i]
    if (!el) return
    const yaw = p.yaw.x + p.leanX.x
    const pitch = p.pitch.x + p.leanY.x
    const width = props.items[i]!.width * mm
    const z = p.z.x - stepBack(yaw, width)
    el.root.style.transform = `translate3d(${p.x.x}px, ${p.y.x - lift(yaw, pitch) * width}px, ${z}px)`
    el.turn.style.transform = `rotateX(${-pitch}deg) rotateY(${yaw}deg)`
    el.shadow.style.transform = `translate3d(${p.x.x - width * 0.48}px, ${floor - 13}px, ${z}px) rotateY(${yaw}deg) rotateX(90deg)`
    for (const n of [0, 1]) {
      const l = light(yaw, n === 1)
      el.shades[n]!.style.opacity = String(l.shade)
      el.glows[n]!.style.opacity = String(l.glow)
      el.glows[n]!.style.transform = `translate(${l.glowX}%, -18%)`
    }
  })
}

let raf = 0
let last = 0
let onScreen = true
function tick(now: number) {
  const dt = Math.min(0.032, (now - last) / 1000 || 0.016)
  last = now
  const turns = turning && onScreen && !drag
  let busy = turns
  pieces.forEach((p, i) => {
    if (turns && i === current) p.yaw.to += AUTO_ROTATE * dt
    for (const s of Object.values(p) as Piece[keyof Piece][]) {
      if (reduced.value) jump(s)
      else for (let k = 0; k < 4; k++) busy = step(s, dt / 4) || busy
    }
  })
  if (turns) sync()
  draw()
  raf = busy ? requestAnimationFrame(tick) : 0
}
function wake() {
  if (raf || !ready.value) return
  last = performance.now()
  raf = requestAnimationFrame(tick)
}

// ---- actions -------------------------------------------------------------------------------------------------
const straighten = (p: Piece) => {
  p.leanX.to = p.leanY.to = 0
}
/** Comes to rest on the side nearest to where a throw with `speed` (degrees per second) would end. */
function settle(p: Piece, speed = 0) {
  p.yaw.to = nearestSide(p.yaw.x + speed * 0.18)
  p.pitch.to = REST.pitch
}
function setAutoRotate(on: boolean) {
  on &&= !reduced.value && pieces.length > 0
  const p = pieces[current]
  if (turning && !on && p) settle(p)
  turning = on
  sync()
  wake()
}
function flip() {
  const p = pieces[current]
  if (!p) return
  if (turning) setAutoRotate(false)
  p.yaw.to += 180
  sync()
  wake()
}
function showSide(s: StvPrintSide) {
  const p = pieces[current]
  if (!p) return
  if (turning) setAutoRotate(false)
  if (sideOf(p) !== s) flip()
}
function choose(i: number) {
  if (i === current || !pieces[i]) return
  if (turning) setAutoRotate(false)
  straighten(pieces[current]!)
  current = i
  layout('glide')
  sync()
  wake()
}
function reset() {
  const p = pieces[current]
  if (!p) return
  if (turning) setAutoRotate(false)
  p.yaw.to = nearestFront(p.yaw.x)
  p.pitch.to = REST.pitch
  straighten(p)
  sync()
  wake()
}

// Changes from outside; what `sync` wrote comes back here too and is already known.
watch([active, side, autoRotate], ([a, s, on]) => {
  const was = { ...told }
  Object.assign(told, { active: a, side: s, autoRotate: on })
  if (a !== was.active) choose(clampIndex(a))
  if (s !== was.side) showSide(s)
  if (on !== was.autoRotate) setAutoRotate(on)
  sync()
})
// Pieces keep their angle when the list changes (or is only a new array).
watch(
  () => props.items,
  (items) => {
    pieces = items.map((_, i) => pieces[i] ?? newPiece())
    current = clampIndex(current)
    sync()
    measure()
    layout('jump')
    wake()
  },
  { deep: true, flush: 'post' },
)

// ---- pointer -------------------------------------------------------------------------------------------------
interface Drag {
  id: number
  x: number
  y: number
  yaw: number
  pitch: number
  /** Speed in degrees per second, from the last move at `t`, `px`. */
  speed: number
  px: number
  t: number
  hit: number
  /** Not a click any more. */
  far: boolean
}
let drag: Drag | null = null

function onPointerDown(e: PointerEvent) {
  const p = pieces[current]
  if (drag || e.button || !p) return
  const hit = (e.target as Element).closest<HTMLElement>('[data-piece]')
  if (turning) setAutoRotate(false)
  drag = {
    id: e.pointerId, x: e.clientX, y: e.clientY, yaw: p.yaw.x, pitch: p.pitch.x, speed: 0, px: e.clientX, t: performance.now(),
    hit: hit ? Number(hit.dataset.piece) : -1, far: false,
  }
  scene.value!.setPointerCapture(e.pointerId)
}
function onPointerMove(e: PointerEvent) {
  const p = pieces[current]
  if (!p) return
  if (!drag) {
    if (e.pointerType !== 'mouse' || reduced.value) return
    const b = scene.value!.getBoundingClientRect()
    p.leanX.to = (((e.clientX - b.left) / b.width) * 2 - 1) * LEAN
    p.leanY.to = -(((e.clientY - b.top) / b.height) * 2 - 1) * LEAN * 0.7
    return wake()
  }
  if (e.pointerId !== drag.id) return
  const dx = e.clientX - drag.x
  const dy = e.clientY - drag.y
  if (!dragging.value) {
    if (Math.hypot(dx, dy) < 5) return
    drag.far = true
    // A finger moving up or down is scrolling the page.
    if (e.pointerType === 'touch' && !isFullscreen.value && Math.abs(dy) > Math.abs(dx)) return
    dragging.value = true
    straighten(p)
  }
  const now = performance.now()
  if (now - drag.t > 8) {
    drag.speed = ((e.clientX - drag.px) / (now - drag.t)) * 1000 * 0.45
    drag.px = e.clientX
    drag.t = now
  }
  jump(p.yaw, drag.yaw + dx * 0.45)
  jump(p.pitch, softTilt(drag.pitch - dy * 0.25))
  sync()
  wake()
}
function endDrag(e: PointerEvent, cancelled: boolean) {
  if (!drag || e.pointerId !== drag.id) return
  const { hit, far, speed, t } = drag
  const p = pieces[current]
  drag = null
  if (dragging.value && p) {
    dragging.value = false
    // No throw after holding still, when the browser took the gesture over, or with reduced motion.
    const v = cancelled || reduced.value || performance.now() - t > 80 ? 0 : speed
    p.yaw.v = v
    settle(p, v)
    sync()
    wake()
  } else if (!cancelled && !far && hit >= 0) {
    if (hit === current) flip()
    else choose(hit)
  }
}
function onPointerLeave() {
  const p = pieces[current]
  if (drag || !p) return
  straighten(p)
  wake()
}

// ---- fullscreen and keyboard -----------------------------------------------------------------------------------
const { isFullscreen, pseudoFs, enterFullscreen, exitFullscreen, toggleFullscreen } = useViewerFullscreen(stage, fsButton)
watch(isFullscreen, (on) => emit('fullscreen', on))

function onKey(e: KeyboardEvent) {
  const p = pieces[current]
  if (e.altKey || e.ctrlKey || e.metaKey || !p) return
  const angle = (move: () => void) => () => {
    if (turning) setAutoRotate(false)
    move()
    sync()
    wake()
  }
  const once = (act: () => void) => () => {
    if (!e.repeat) act()
  }
  const keys: Record<string, () => void> = {
    arrowleft: angle(() => (p.yaw.to -= 15)),
    arrowright: angle(() => (p.yaw.to += 15)),
    arrowup: angle(() => (p.pitch.to = clampTilt(p.pitch.to + 7))),
    arrowdown: angle(() => (p.pitch.to = clampTilt(p.pitch.to - 7))),
    enter: once(flip),
    ' ': once(flip),
    '0': reset,
    a: once(() => setAutoRotate(!turning)),
    f: once(toggleFullscreen),
  }
  const k = e.key.toLowerCase()
  const before = altOf(current)
  if (keys[k]) keys[k]()
  else if (/^[1-9]$/.test(k) && Number(k) <= pieces.length) choose(Number(k) - 1)
  else return
  e.preventDefault()
  // The buttons announce themselves; on the stage the new side or piece is read out.
  const after = altOf(current)
  if (after !== before && !turning) live.value = after
}

defineExpose({ reset, flip, enterFullscreen, exitFullscreen })

// ---- lifecycle -----------------------------------------------------------------------------------------------
let motionQuery: MediaQueryList | null = null
let resize: ResizeObserver | null = null
let visibility: IntersectionObserver | null = null
function onMotion() {
  reduced.value = !!motionQuery?.matches
  if (reduced.value) {
    pieces.forEach(straighten)
    setAutoRotate(false)
  }
}
function relayout() {
  measure()
  layout('jump')
  draw()
}
onMounted(() => {
  ready.value = true
  motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  motionQuery.addEventListener('change', onMotion)
  reduced.value = motionQuery.matches
  relayout()
  resize = new ResizeObserver(relayout)
  resize.observe(scene.value!)
  visibility = new IntersectionObserver((entries) => {
    onScreen = entries.at(-1)!.isIntersecting
    if (onScreen && turning) wake()
  })
  visibility.observe(root.value!)
  setAutoRotate(autoRotate.value)
})
onBeforeUnmount(() => {
  ready.value = false
  cancelAnimationFrame(raf)
  resize?.disconnect()
  visibility?.disconnect()
  motionQuery?.removeEventListener('change', onMotion)
})

// ---- template values -----------------------------------------------------------------------------------------
const several = computed(() => props.items.length > 1)
const altOf = (i: number, s: StvPrintSide = shown.value.sides[i] ?? 'front') => {
  const it = props.items[i]
  if (!it) return ''
  return s === 'back' ? (it.backAlt ?? fill(L.value.backAlt, { name: it.name })) : (it.frontAlt ?? fill(L.value.frontAlt, { name: it.name }))
}
const stageLabel = computed(() =>
  fill(L.value.stage, { names: new Intl.ListFormat(props.locale, { type: 'conjunction' }).format(props.items.map((i) => i.name)) }),
)
const facts = computed<StvPrintFact[]>(() => {
  const it = props.items[shown.value.active]
  if (!it) return []
  const n = (v: number) => v.toLocaleString(props.locale)
  return (
    it.facts ?? [
      { label: L.value.piece, value: it.name },
      { label: L.value.format, value: `${n(it.width)} × ${n(it.height)} mm` },
      { label: L.value.sides, value: L.value.frontAndBack },
    ]
  )
})
const pieceKeys = computed(() => props.items.slice(0, 9).map((_, i) => i + 1).join(' '))
const stageStyle = computed(() => ({
  '--print-height': props.height ? `${props.height}px` : undefined,
  '--_max-w': extent(props.items).width,
  '--_max-h': extent(props.items).height,
}))
/** The resting pose for the styles: what is on the page before (or without) the script. */
const poseStyle = (i: number) => {
  const it = props.items[i]!
  const wide = place(props.items, i, shown.value.active, false)
  const narrow = place(props.items, i, shown.value.active, true)
  const yaw = REST.yaw + (shown.value.sides[i] === 'back' ? 180 : 0)
  return {
    '--_w': it.width, '--_h': it.height, '--_yaw': `${yaw}deg`, '--_pitch': `${REST.pitch}deg`, '--_lift': lift(yaw, REST.pitch),
    '--_x': wide.x, '--_y': `${wide.y}px`, '--_z': `${wide.z}px`,
    '--_nx': narrow.x, '--_ny': `${narrow.y}px`, '--_nz': `${narrow.z}px`,
  }
}
const lightStyle = (i: number, s: StvPrintSide) => {
  const l = light(REST.yaw + (shown.value.sides[i] === 'back' ? 180 : 0), s === 'back')
  return { '--_shade': l.shade, '--_glow': l.glow, '--_glow-x': `${l.glowX}%` }
}
const SIDES = ['front', 'back'] as const
</script>

<template>
  <figure ref="root" class="stv-viewer stv-print">
    <div
      ref="stage"
      :class="['stv-viewer__stage stv-print__stage', { 'is-fullscreen': isFullscreen, 'is-pseudo-fullscreen': pseudoFs }]"
      :style="stageStyle"
    >
      <div
        ref="scene"
        :class="['stv-viewer__focus stv-print__scene', { 'is-dragging': dragging }]"
        role="group"
        :aria-label="stageLabel"
        :aria-describedby="ready ? helpId : undefined"
        :tabindex="ready ? 0 : undefined"
        @keydown.self="onKey"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="endDrag($event, false)"
        @pointercancel="endDrag($event, true)"
        @pointerleave="onPointerLeave"
      >
        <div class="stv-print__world">
          <div class="stv-print__floor" />
          <div v-for="(_, i) in items" :key="i" class="stv-print__shadow" :style="poseStyle(i)" />
          <div v-for="(item, i) in items" :key="i" class="stv-print__piece" :data-piece="i" :style="poseStyle(i)">
            <div class="stv-print__turn">
              <div
                v-for="s in SIDES"
                :key="s"
                :class="['stv-print__face', `stv-print__face--${s}`]"
                :style="lightStyle(i, s)"
                :aria-hidden="shown.sides[i] === s ? undefined : true"
              >
                <img :src="item[s]" :alt="altOf(i, s)" draggable="false" decoding="async" />
                <span class="stv-print__shade" />
                <span class="stv-print__glow" />
              </div>
              <span v-for="edge in ['top', 'bottom', 'left', 'right']" :key="edge" :class="['stv-print__edge', `stv-print__edge--${edge}`]" />
            </div>
          </div>
        </div>
      </div>
      <span :id="helpId" hidden>{{ several ? `${L.stageHelp} ${L.stageHelpPieces}` : L.stageHelp }}</span>
      <span class="stv-visually-hidden" aria-live="polite">{{ live }}</span>

      <p v-if="ready && !dragging" class="stv-viewer__hint text-ui-nav" aria-hidden="true">
        <span class="stv-viewer__hint-set stv-viewer__hint-set--pointer">
          <span class="stv-viewer__pair"><span class="stv-viewer__key">( {{ L.drag }} )</span> {{ L.turn }}</span>
          <span class="stv-viewer__pair"><span class="stv-viewer__key">( {{ L.click }} )</span> {{ L.turnOver }}</span>
        </span>
        <span class="stv-viewer__hint-set stv-viewer__hint-set--touch">
          <span class="stv-viewer__pair"><span class="stv-viewer__key">( {{ L.swipe }} )</span> {{ L.turn }}</span>
        </span>
      </p>
      <!-- Keyboard legend: takes the hint's place while the stage has keyboard focus (wide stages only). -->
      <p v-if="ready" class="stv-viewer__keys stv-print__keys text-ui-nav" aria-hidden="true">
        <span class="stv-viewer__pair"><span class="stv-viewer__key">( ← → ↑ ↓ )</span> {{ L.turn }}</span>
        <span class="stv-viewer__pair"><span class="stv-viewer__key">( {{ L.enterKey }} )</span> {{ L.turnOver }}</span>
        <span v-if="several" class="stv-viewer__pair"><span class="stv-viewer__key">( {{ pieceKeys }} )</span> {{ L.piece }}</span>
        <span class="stv-viewer__pair"><span class="stv-viewer__key">( 0 )</span> {{ L.resetShort }}</span>
      </p>

      <div v-if="several" class="stv-viewer__toolbar stv-print__pieces" role="group" :aria-label="L.pieces">
        <span class="stv-viewer__segment">
          <button
            v-for="(item, i) in items"
            :key="i"
            type="button"
            :class="['stv-viewer__tool stv-viewer__tool--text text-ui-button-s', { 'is-on': shown.active === i, 'stv-viewer__tool--last': i === items.length - 1 }]"
            :disabled="!ready"
            :aria-pressed="shown.active === i"
            @click="choose(i)"
          >{{ item.name }}</button>
          <span class="stv-viewer__tip" aria-hidden="true">{{ L.choosePiece }} <kbd>{{ pieceKeys }}</kbd></span>
        </span>
      </div>

      <div class="stv-viewer__toolbar stv-print__toolbar" role="group" :aria-label="L.controls">
        <button type="button" class="stv-viewer__tool stv-print__wide" :disabled="!ready" :aria-label="L.reset" @click="reset">
          <ViewerIcon name="reset" />
          <span class="stv-viewer__tip" aria-hidden="true">{{ L.reset }} <kbd>0</kbd></span>
        </button>
        <button
          type="button"
          :class="['stv-viewer__tool stv-print__wide', { 'is-on': ready && autoRotate }]"
          :disabled="!ready || reduced"
          :aria-pressed="autoRotate"
          :aria-label="L.autoRotate"
          @click="setAutoRotate(!autoRotate)"
        >
          <ViewerIcon name="autoRotate" />
          <span class="stv-viewer__tip" aria-hidden="true">{{ L.autoRotate }} <kbd>A</kbd></span>
        </button>
        <span class="stv-viewer__segment">
          <button
            v-for="s in SIDES"
            :key="s"
            type="button"
            :class="['stv-viewer__tool stv-viewer__tool--text text-ui-button-s', { 'is-on': shown.sides[shown.active] === s }]"
            :disabled="!ready"
            :aria-pressed="shown.sides[shown.active] === s"
            @click="showSide(s)"
          >{{ L[s] }}</button>
          <span class="stv-viewer__tip" aria-hidden="true">{{ L.turnOver }} <kbd>{{ L.enterKey }}</kbd></span>
        </span>
        <button
          ref="fsButton"
          type="button"
          class="stv-viewer__tool stv-viewer__tool--last stv-print__wide"
          :disabled="!ready"
          :aria-pressed="isFullscreen"
          :aria-label="L.fullscreen"
          @click="toggleFullscreen"
        >
          <ViewerIcon :name="isFullscreen ? 'exitFullscreen' : 'fullscreen'" />
          <span class="stv-viewer__tip" aria-hidden="true">{{ isFullscreen ? L.exitFullscreen : L.fullscreen }} <kbd>F</kbd></span>
        </button>
      </div>
    </div>

    <figcaption v-if="caption && facts.length" class="stv-viewer__caption">
      <dl class="stv-viewer__facts stv-print__facts" :style="{ '--_facts': facts.length }">
        <div v-for="f in facts" :key="f.label" class="stv-viewer__fact">
          <dt class="text-label-caps">{{ f.label }}</dt>
          <dd class="text-mono-value">{{ f.value }}</dd>
        </div>
      </dl>
    </figcaption>
  </figure>
</template>

<style>
/* Stage, hints, toolbar and caption row are shared with StvSTLViewer: src/styles/viewer.css (.stv-viewer__*). */
.stv-print__stage {
  height: var(--print-height, 600px);
  container-type: size; /* the pieces are sized in cqw and cqh */
}
@media (max-width: 767.98px) {
  .stv-print__stage {
    height: var(--print-height, 400px);
  }
}
.stv-print__stage.is-fullscreen {
  height: 100%;
}
.stv-print__stage.is-pseudo-fullscreen {
  height: auto;
}

/* The scene. --_mm is one millimetre of paper: an A6 voucher (148 × 105) is at most 570 px wide, on a narrow stage
   289 px, and always leaves room for the piece beside it. Below 700 px the narrow places apply (NARROW in motion.ts). */
.stv-print__scene {
  overflow: hidden;
  perspective: 1700px;
  perspective-origin: 50% 12%;
  touch-action: pan-y; /* a vertical swipe scrolls the page */
  user-select: none;
  -webkit-user-select: none;
  -webkit-tap-highlight-color: transparent;
  cursor: grab;
}
.stv-print__scene.is-dragging {
  cursor: grabbing;
}
.is-fullscreen > .stv-print__scene {
  touch-action: none;
}
.stv-print__world {
  --_mm: min(569.8px / var(--_max-w), 100cqw * 148 / 318 / var(--_max-w), 100cqh * 105 / 156 / var(--_max-h));
  --_floor: calc(var(--_max-h) / 2 * var(--_mm) - 4px);
  position: absolute;
  top: 50%;
  left: 50%;
  transform-style: preserve-3d;
}
.stv-print__shadow,
.stv-print__piece {
  --_px: calc(var(--_x) * 100cqw);
  --_py: var(--_y);
  --_pz: var(--_z);
}
@container stv-viewer-stage (max-width: 699.98px) {
  .stv-print__world {
    --_mm: min(288.6px / var(--_max-w), 100cqw * 148 / 182 / var(--_max-w), 100cqh / 1.9 / var(--_max-h));
    --_floor: calc(var(--_max-h) / 2 * var(--_mm) - 26px);
  }
  .stv-print__shadow,
  .stv-print__piece {
    --_px: calc(var(--_nx) * 100cqw);
    --_py: var(--_ny);
    --_pz: var(--_nz);
  }
}
/* A faint grid that fades out, like the ground of StvSTLViewer. */
.stv-print__floor {
  position: absolute;
  top: -1500px;
  left: -1500px;
  width: 3000px;
  height: 3000px;
  background:
    repeating-linear-gradient(0deg, var(--color-paper) 0 1.5px, transparent 1.5px 90px),
    repeating-linear-gradient(90deg, var(--color-paper) 0 1.5px, transparent 1.5px 90px);
  mask: radial-gradient(closest-side, var(--color-ink) 15%, transparent 62%);
  opacity: 0.13;
  transform: translateY(var(--_floor)) rotateX(90deg);
  pointer-events: none;
}
.stv-print__shadow {
  position: absolute;
  width: calc(var(--_w) * var(--_mm) * 0.96);
  height: 26px;
  background: black; /* darkens the ink ground and its lines, as the contact shadow of StvSTLViewer does */
  filter: blur(16px);
  opacity: 0.9;
  transform: translate3d(calc(var(--_px) - var(--_w) * var(--_mm) * 0.48), calc(var(--_floor) - 13px), var(--_pz)) rotateY(var(--_yaw)) rotateX(90deg);
  pointer-events: none;
}
.stv-print__piece {
  position: absolute;
  transform: translate3d(
    var(--_px),
    calc(((var(--_max-h) - var(--_h)) / 2 - var(--_lift) * var(--_w)) * var(--_mm) - 14px + var(--_py)),
    var(--_pz)
  );
  transform-style: preserve-3d;
}
.stv-print__turn {
  position: absolute;
  transform: rotateX(calc(-1 * var(--_pitch))) rotateY(var(--_yaw));
  transform-style: preserve-3d;
}

/* Paper: two faces 3 px apart and four edges. The faces are laid out at twice their size and scaled down, so the print
   stays sharp when a piece comes nearer. */
.stv-print__face {
  --_half-w: calc(var(--_w) * var(--_mm) / 2);
  --_half-h: calc(var(--_h) * var(--_mm) / 2);
  position: absolute;
  top: 0;
  left: 0;
  width: calc(var(--_w) * var(--_mm) * 2);
  height: calc(var(--_h) * var(--_mm) * 2);
  overflow: hidden;
  background: var(--color-paper);
  transform-origin: 0 0;
  backface-visibility: hidden;
}
.stv-print__face--front {
  transform: translate3d(calc(-1 * var(--_half-w)), calc(-1 * var(--_half-h)), 1.5px) scale(0.5);
}
.stv-print__face--back {
  transform: translate3d(var(--_half-w), calc(-1 * var(--_half-h)), -1.5px) rotateY(180deg) scale(0.5);
}
.stv-print__face img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  pointer-events: none;
}
.stv-print__shade {
  position: absolute;
  inset: 0;
  background: var(--color-ink);
  opacity: var(--_shade);
}
.stv-print__glow {
  position: absolute;
  inset: -50%;
  background: radial-gradient(closest-side, color-mix(in srgb, var(--color-paper) 55%, transparent), transparent 60%);
  opacity: var(--_glow);
  transform: translate(var(--_glow-x), -18%);
}
.stv-print__edge {
  position: absolute;
  background: var(--color-grey-200);
}
.stv-print__edge--top,
.stv-print__edge--bottom {
  left: calc(var(--_w) * var(--_mm) / -2);
  width: calc(var(--_w) * var(--_mm));
  height: 3px;
  transform: rotateX(90deg);
}
.stv-print__edge--left,
.stv-print__edge--right {
  top: calc(var(--_h) * var(--_mm) / -2);
  width: 3px;
  height: calc(var(--_h) * var(--_mm));
  background: var(--color-grey-300);
  transform: rotateY(90deg);
}
.stv-print__edge--top {
  top: calc(var(--_h) * var(--_mm) / -2 - 1.5px);
}
.stv-print__edge--bottom {
  top: calc(var(--_h) * var(--_mm) / 2 - 1.5px);
}
.stv-print__edge--left {
  left: calc(var(--_w) * var(--_mm) / -2 - 1.5px);
}
.stv-print__edge--right {
  left: calc(var(--_w) * var(--_mm) / 2 - 1.5px);
}

/* The tabs are bottom left, so the keyboard legend is where the hint was. */
.stv-print__keys {
  top: var(--_inset);
  bottom: auto;
}
.stv-print__pieces {
  right: auto;
  left: var(--_inset);
}
.stv-print__facts {
  grid-template-columns: repeat(var(--_facts), minmax(0, 1fr));
}

/* Narrow stage: two full-width strips, the pieces above the sides; reset, auto-rotate and fullscreen stay on the keys. */
@container stv-viewer-stage (max-width: 699.98px) {
  .stv-print__pieces,
  .stv-print__toolbar {
    right: var(--_inset);
    left: var(--_inset);
  }
  .stv-print__pieces {
    bottom: calc(var(--_inset) + 56px);
  }
  .stv-print__wide {
    display: none;
  }
  .stv-print__stage .stv-viewer__segment,
  .stv-print__stage .stv-viewer__tool--text {
    flex: 1;
  }
  .stv-print__toolbar .stv-viewer__tool--text:nth-of-type(2) {
    border-right: 0;
  }
}
@container stv-viewer (max-width: 600px) {
  .stv-print__facts {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
