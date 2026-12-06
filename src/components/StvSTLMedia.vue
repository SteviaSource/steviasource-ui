<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { StlScene } from '../stl/scene'
import type { StvSTLStats } from '../types'

/**
 * StvSTLMedia: an STL model turning slowly on ink, as a picture (e.g. in StvCard's #media slot). No toolbar, no
 * caption, no orbit or drag, nothing focusable: clicks go through to the card's link, and the card keeps its one tab
 * stop. The still `poster` (a render of the same start view) is an `<img>` with `alt` and stays the accessible
 * picture; the canvas over it is aria-hidden.
 *
 * Loading: three.js and the STL are fetched only when the media comes within `rootMargin` of the viewport; the heavy
 * steps (evaluating three.js, parsing the STL) wait for idle moments so they don't land mid-scroll. The canvas
 * fades in over the poster once its first frame with the model is drawn, so the box never changes size. Rendering
 * pauses while the media is off-screen or the tab is hidden. Without WebGL, on an error, and under
 * prefers-reduced-motion (or with `still`) the poster stays and nothing is loaded.
 * Rotation: constant (`turnSeconds` per turn, timed by the frame clock, so the same on 60 and 120 Hz), easing in
 * over its first half second.
 */
const props = withDefaults(
  defineProps<{
    /** URL of a binary or ASCII STL file. */
    src: string
    /** Still render shown until the model is drawn, and instead of it without WebGL or with reduced motion. */
    poster: string
    posterSrcset?: string
    posterSizes?: string
    /** Intrinsic size of the poster. */
    posterWidth?: number
    posterHeight?: number
    /** Accessible name of the picture (the poster's alt); empty = decorative. */
    alt?: string
    /** Always the poster, as under reduced motion (e.g. a "stop motion" setting of the page). */
    still?: boolean
    /** Start view, to match the poster: degrees around the model (35 = front right) and above the ground (26). */
    startAzimuth?: number
    startElevation?: number
    /** Part of the stage height the model fills in the start view (0.7). */
    fit?: number
    /** Strength of the ground grid lines, 0–1 (1 = as in StvSTLViewer). */
    grid?: number
    /** Seconds per full turn. */
    turnSeconds?: number
    /** Upper limit of the device pixel ratio the canvas renders at. */
    maxPixelRatio?: number
    /** How near the viewport the media must come before three.js and the STL are loaded. */
    rootMargin?: string
  }>(),
  {
    posterSrcset: undefined,
    posterSizes: undefined,
    posterWidth: undefined,
    posterHeight: undefined,
    alt: '',
    still: false,
    startAzimuth: undefined,
    startElevation: undefined,
    fit: undefined,
    grid: 1,
    turnSeconds: 40,
    maxPixelRatio: 2,
    rootMargin: '300px',
  },
)

const emit = defineEmits<{ load: [stats: StvSTLStats]; error: [error: Error] }>()

/** poster: nothing loaded; loading: three.js / STL on the way; live: the canvas is shown; error: poster for good. */
const state = ref<'poster' | 'loading' | 'live' | 'error'>('poster')
const root = ref<HTMLElement | null>(null)
const stage = ref<HTMLElement | null>(null)

let scene: StlScene | null = null
let abort: AbortController | null = null
let io: IntersectionObserver | null = null
let motionQuery: MediaQueryList | null = null
let disposed = false

/** Waits for an idle moment (at most `ms`), so the heavy steps (three.js, parsing, shaders) don't land mid-scroll. */
function idle(ms = 1000) {
  return new Promise<void>((resolve) => {
    if ('requestIdleCallback' in window) window.requestIdleCallback(() => resolve(), { timeout: ms })
    else setTimeout(resolve, 50)
  })
}

async function start() {
  if (disposed || state.value !== 'poster') return
  state.value = 'loading'
  abort = new AbortController()
  const signal = abort.signal
  const bufferP = fetch(props.src, { signal }).then((res) => {
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return res.arrayBuffer()
  })
  bufferP.catch(() => {}) // handled below
  try {
    await idle()
    if (signal.aborted) return
    const mod = await import('../stl/scene')
    await idle()
    if (signal.aborted) return
    let modelIn = false
    scene = mod.createStlScene(stage.value!, {
      reducedMotion: false,
      interactive: false,
      minPixelRatio: Math.min(2, props.maxPixelRatio),
      maxPixelRatio: props.maxPixelRatio,
      turnSeconds: props.turnSeconds,
      startAzimuth: props.startAzimuth,
      startElevation: props.startElevation,
      fit: props.fit,
      grid: props.grid,
      onView: () => {},
      onInteraction: () => {},
      onContextLost: () => fail(new Error('WebGL context lost')),
      onRender: () => {
        if (modelIn && state.value === 'loading') state.value = 'live'
      },
    })
    const buffer = await bufferP
    await idle()
    if (signal.aborted) return
    const stats = scene.load(buffer)
    modelIn = true
    scene.setAutoRotate(true)
    emit('load', stats)
  } catch (e) {
    if (!signal.aborted) fail(e as Error)
  }
}

/** Back to the poster and nothing running; `error` keeps it there. */
function stop(next: 'poster' | 'error') {
  abort?.abort()
  abort = null
  scene?.dispose()
  scene = null
  state.value = next
}
function fail(e: Error) {
  stop('error')
  emit('error', e)
}

function watchViewport() {
  if (!('IntersectionObserver' in window)) return void start()
  io = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return
      io?.disconnect()
      io = null
      start()
    },
    { rootMargin: props.rootMargin },
  )
  io.observe(root.value!)
}

/** Poster only: reduced motion or `still`. */
const isStill = () => props.still || !!motionQuery?.matches
const onMotion = () => {
  if (isStill()) {
    io?.disconnect()
    io = null
    if (state.value !== 'error') stop('poster')
  } else if (state.value === 'poster' && !io) watchViewport()
}

onMounted(() => {
  motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  motionQuery.addEventListener('change', onMotion)
  if (!isStill()) watchViewport()
})
watch(() => props.still, onMotion)
onBeforeUnmount(() => {
  disposed = true
  io?.disconnect()
  motionQuery?.removeEventListener('change', onMotion)
  abort?.abort()
  scene?.dispose()
  scene = null
})
</script>

<template>
  <div ref="root" class="stv-stl-media" :class="{ 'is-live': state === 'live' }" :data-state="state">
    <img
      class="stv-stl-media__poster"
      :src="poster"
      :srcset="posterSrcset"
      :sizes="posterSizes"
      :alt="alt"
      :width="posterWidth"
      :height="posterHeight"
      loading="lazy"
      decoding="async"
    />
    <div ref="stage" class="stv-stl-media__stage" aria-hidden="true" />
  </div>
</template>

<style>
.stv-stl-media {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: var(--color-ink);
  /* A picture: the click belongs to what it sits in (a card's stretched link). */
  pointer-events: none;
}
.stv-stl-media__poster,
.stv-stl-media__stage {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
}
.stv-stl-media__poster {
  object-fit: cover;
  background: var(--color-ink);
}
.stv-stl-media__stage {
  opacity: 0;
}
.stv-stl-media__stage canvas {
  display: block;
  width: 100%;
  height: 100%;
}
.stv-stl-media.is-live .stv-stl-media__stage {
  opacity: 1;
}
@media (prefers-reduced-motion: no-preference) {
  .stv-stl-media__stage {
    transition: opacity var(--duration-reveal) var(--ease-out);
  }
}
</style>
