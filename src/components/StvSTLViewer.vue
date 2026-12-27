<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, useId, watch } from 'vue'
import StvButton from './StvButton.vue'
import StvLink from './StvLink.vue'
import ViewerIcon from '../viewer/ViewerIcon.vue'
import { fill, formatCount, formatMb, formatSize, stvSTLViewerLabels } from '../stl/labels'
import { useViewerFullscreen } from '../viewer/fullscreen'
import type { InteractionKind, StlScene, ViewState } from '../stl/scene'
import type { StvSTLMode, StvSTLStats, StvSTLVariant, StvSTLViewerLabels } from '../types'

/**
 * StvSTLViewer (FigCraft "STL Viewer"): an STL file in 3D on an ink stage with a fading 5 mm ground grid and a soft
 * contact shadow, a toolbar bottom right (Reset view, Auto-rotate, Solid / Wire, Fullscreen) and a caption row with
 * file, bounding box and triangle count. three.js is loaded lazily (dynamic import) when the viewer comes near the
 * viewport, so pages without a viewer never load it. Renders only while something moves.
 *
 * Stage: one tab stop, role="img" with the file name and size. While it has focus: arrows orbit (15°, Shift 45°),
 * + / − zoom, 0 or R reset; A, W, F toggle auto-rotate, wireframe, fullscreen. Esc leaves fullscreen.
 * Touch inline: horizontal swipes orbit, pinch zooms, vertical swipes scroll the page (touch-action: pan-y);
 * fullscreen orbits freely. Auto-rotate is off by default, off under reduced motion, and stops on the first interaction.
 */
const props = withDefaults(
  defineProps<{
    /** URL of a binary or ASCII STL file. */
    src: string
    /** Shown in the caption and the stage's aria-label; defaults to the last part of `src`. */
    fileName?: string
    /** File size in bytes for the caption and the progress; read from the response when not set. */
    fileSize?: number | null
    /** The paper row under the stage (file, bounding box, triangles). Not shown in the compact variant. */
    caption?: boolean
    /** full: toolbar and caption. compact: media of a StvSTLCard, toolbar = Fullscreen only. */
    variant?: StvSTLVariant
    /** Stage height in px at every width; default 600 desktop / 340 below 768 px. Compact fills its parent. */
    height?: number | null
    /** Target of "Download file" in the error state; defaults to `src`. */
    downloadHref?: string | null
    /** Locale for numbers (24.6, 22,214). */
    locale?: string
    /** Any built-in string; English defaults in `stvSTLViewerLabels`. */
    labels?: Partial<StvSTLViewerLabels>
  }>(),
  {
    fileName: undefined,
    fileSize: null,
    caption: true,
    variant: 'full',
    height: null,
    downloadHref: null,
    locale: 'en-US',
    labels: () => ({}),
  },
)

/** v-model:mode, solid or wire. */
const mode = defineModel<StvSTLMode>('mode', { default: 'solid' })
/** v-model:autoRotate; off by default and under reduced motion; stops on the first interaction. */
const autoRotate = defineModel<boolean>('autoRotate', { default: false })

const emit = defineEmits<{
  /** The model is on screen; what was read from the file. */
  load: [stats: StvSTLStats]
  /** Loading failed, or WebGL is not available. */
  error: [error: Error]
  /** Entered or left fullscreen. */
  fullscreen: [on: boolean]
}>()

const L = computed<StvSTLViewerLabels>(() => ({ ...stvSTLViewerLabels, ...props.labels }))
const name = computed(() => props.fileName ?? decodeURIComponent((props.src.split(/[?#]/)[0] ?? '').split('/').pop() || 'model.stl'))

type Status = 'idle' | 'loading' | 'ready' | 'error'
const status = ref<Status>('idle')
const errorKind = ref<'load' | 'webgl'>('load')
const loaded = ref(0)
const total = ref<number | null>(null)
const stats = shallowRef<StvSTLStats | null>(null)

const root = ref<HTMLElement | null>(null)
const stage = ref<HTMLElement | null>(null)
const focusEl = ref<HTMLElement | null>(null)
const fsButton = ref<HTMLButtonElement | null>(null)
let scene: StlScene | null = null
let abort: AbortController | null = null
let started = false
let disposed = false

const uid = useId()
const helpId = `stv-stl-help-${uid}`

// ---- numbers for the UI ------------------------------------------------------------------------------------
const fileBytes = computed(() => props.fileSize ?? total.value)
const sizeText = computed(() => (stats.value ? formatSize(stats.value.size, props.locale) : ''))
const percent = computed(() => (total.value ? Math.min(100, Math.round((loaded.value / total.value) * 100)) : null))
const mbNumber = (b: number) => (b / 1e6).toLocaleString(props.locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
const progressText = computed(() =>
  total.value ? `${mbNumber(loaded.value)} / ${mbNumber(total.value)} MB` : `${mbNumber(loaded.value)} MB`,
)
const stageLabel = computed(() =>
  stats.value ? fill(L.value.stageWithSize, { file: name.value, size: sizeText.value }) : fill(L.value.stage, { file: name.value }),
)

// ---- interaction readout -----------------------------------------------------------------------------------
const view = ref<ViewState>({ azimuth: 0, elevation: 26, zoom: 1 })
const pointerKind = ref<InteractionKind | null>(null)
const keyKind = ref<InteractionKind | null>(null)
const recentKind = ref<InteractionKind | null>(null)
let recentTimer = 0
const readoutKind = computed(() => pointerKind.value ?? keyKind.value ?? recentKind.value)
const showHint = computed(() => status.value === 'ready' && !readoutKind.value)
const deg = (n: number) => `${Math.round(n) < 0 ? '−' : ''}${Math.abs(Math.round(n))}°`
const zoomText = computed(() => `${view.value.zoom.toLocaleString(props.locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}×`)

function onView(v: ViewState) {
  if (!readoutKind.value) return
  view.value = v
}
function onInteraction(kind: InteractionKind | null) {
  clearTimeout(recentTimer)
  if (kind) {
    keyKind.value = null
    // A pinch stays a zoom until every finger is up (lifting one finger restarts a one-finger orbit).
    pointerKind.value = kind === 'orbit' && pointerKind.value === 'zoom' ? 'zoom' : kind
    recentKind.value = null
    autoRotate.value = false
    return
  }
  recentKind.value = pointerKind.value
  pointerKind.value = null
  recentTimer = window.setTimeout(() => (recentKind.value = null), 1200)
}

// ---- reduced motion ----------------------------------------------------------------------------------------
const reduced = ref(false)
let motionQuery: MediaQueryList | null = null
const onMotion = () => {
  reduced.value = !!motionQuery?.matches
  scene?.setReducedMotion(reduced.value)
}

// ---- loading -----------------------------------------------------------------------------------------------
async function fetchStl(signal: AbortSignal) {
  const res = await fetch(props.src, { signal })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const length = Number(res.headers.get('content-length')) || 0
  total.value = props.fileSize ?? (length || null)
  if (!res.body) {
    const buf = await res.arrayBuffer()
    loaded.value = buf.byteLength
    return buf
  }
  const reader = res.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    chunks.push(value)
    size += value.byteLength
    loaded.value = size
  }
  const out = new Uint8Array(size)
  let at = 0
  for (const c of chunks) {
    out.set(c, at)
    at += c.byteLength
  }
  if (!total.value) total.value = size
  return out.buffer
}

async function start() {
  if (disposed) return
  started = true
  abort?.abort()
  abort = new AbortController()
  const signal = abort.signal
  status.value = 'loading'
  loaded.value = 0
  stats.value = null
  // The scene (and its ground grid) comes up while the file is still downloading.
  const bufferP = fetchStl(signal)
  bufferP.catch(() => {}) // handled below, after the scene
  try {
    if (!scene) {
      const mod = await import('../stl/scene')
      if (disposed || signal.aborted) return
      try {
        scene = mod.createStlScene(focusEl.value!, {
          reducedMotion: reduced.value,
          onView,
          onInteraction,
          onContextLost: () => fail(new Error('WebGL context lost'), 'webgl'),
        })
      } catch (e) {
        abort.abort()
        return fail(e as Error, 'webgl')
      }
      scene.setMode(mode.value)
      scene.setFullscreen(isFullscreen.value)
    }
    const buffer = await bufferP
    if (disposed || signal.aborted) return
    stats.value = scene.load(buffer)
    status.value = 'ready'
    scene.setAutoRotate(autoRotate.value)
    emit('load', stats.value)
  } catch (e) {
    if (signal.aborted || disposed) return
    fail(e as Error, 'load')
  }
}
function fail(e: Error, kind: 'load' | 'webgl') {
  errorKind.value = kind
  status.value = 'error'
  autoRotate.value = false
  emit('error', e)
}
function retry() {
  if (errorKind.value === 'webgl') {
    scene?.dispose()
    scene = null
  }
  start()
}

watch(mode, (m) => scene?.setMode(m))
watch(autoRotate, (on) => {
  if (status.value === 'ready') scene?.setAutoRotate(on)
})
watch(() => props.src, () => started && start())

// ---- fullscreen --------------------------------------------------------------------------------------------
const { isFullscreen, pseudoFs, enterFullscreen, exitFullscreen, toggleFullscreen } = useViewerFullscreen(stage, fsButton)
watch(isFullscreen, (on) => {
  scene?.setFullscreen(on)
  emit('fullscreen', on)
})

// ---- keyboard ----------------------------------------------------------------------------------------------
function keyInteraction(kind: InteractionKind) {
  autoRotate.value = false
  keyKind.value = kind
}
function onKey(e: KeyboardEvent) {
  if (e.altKey || e.ctrlKey || e.metaKey || status.value !== 'ready' || !scene) return
  const s = scene
  const onStage = e.target === focusEl.value
  const step = e.shiftKey ? 45 : 15
  const stageKeys: Record<string, () => void> = {
    ArrowLeft: () => s.orbitBy(step, 0),
    ArrowRight: () => s.orbitBy(-step, 0),
    ArrowUp: () => s.orbitBy(0, step),
    ArrowDown: () => s.orbitBy(0, -step),
    '+': () => s.zoomBy(1.25),
    '=': () => s.zoomBy(1.25),
    '-': () => s.zoomBy(1 / 1.25),
    _: () => s.zoomBy(1 / 1.25),
  }
  const k = e.key
  if (onStage && stageKeys[k]) {
    keyInteraction(k.startsWith('Arrow') ? 'orbit' : 'zoom')
    stageKeys[k]()
  } else if (k === '0' || k === 'r' || k === 'R') resetView()
  else if (k === 'a' || k === 'A') autoRotate.value = !autoRotate.value
  else if (k === 'w' || k === 'W') mode.value = mode.value === 'wire' ? 'solid' : 'wire'
  else if (k === 'f' || k === 'F') toggleFullscreen()
  else return
  e.preventDefault()
}
function onStageBlur() {
  keyKind.value = null
}
function resetView() {
  autoRotate.value = false
  scene?.reset()
}

defineExpose({ reset: resetView, enterFullscreen, exitFullscreen, retry })

// ---- lifecycle ---------------------------------------------------------------------------------------------
let io: IntersectionObserver | null = null
onMounted(() => {
  motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  reduced.value = motionQuery.matches
  motionQuery.addEventListener('change', onMotion)
  if (reduced.value && autoRotate.value) autoRotate.value = false
  if (!('IntersectionObserver' in window)) return void start()
  io = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return
      io?.disconnect()
      io = null
      start()
    },
    { rootMargin: '300px' },
  )
  io.observe(root.value!)
})
onBeforeUnmount(() => {
  disposed = true
  io?.disconnect()
  abort?.abort()
  clearTimeout(recentTimer)
  motionQuery?.removeEventListener('change', onMotion)
  scene?.dispose()
  scene = null
})

const busy = computed(() => status.value !== 'ready')
const compactBar = computed(() => props.variant === 'compact' && !isFullscreen.value)
const stageStyle = computed(() => (props.height ? { '--stl-height': `${props.height}px` } : undefined))
</script>

<template>
  <figure
    ref="root"
    :class="['stv-viewer stv-stl', `stv-stl--${variant}`, `is-${status}`, { 'has-caption': caption && variant === 'full' }]"
  >
    <div
      ref="stage"
      :class="['stv-viewer__stage stv-stl__stage', { 'is-fullscreen': isFullscreen, 'is-pseudo-fullscreen': pseudoFs }]"
      :style="stageStyle"
      @keydown="onKey"
    >
      <div
        ref="focusEl"
        class="stv-viewer__focus stv-stl__focus"
        role="img"
        :aria-label="stageLabel"
        :aria-describedby="status === 'ready' ? helpId : undefined"
        :tabindex="status === 'ready' ? 0 : undefined"
        @blur="onStageBlur"
      />
      <span :id="helpId" class="stv-visually-hidden">{{ L.stageHelp }}</span>

      <!-- Hint (top left) until the first interaction; the readout replaces it while interacting. -->
      <p v-if="showHint && (variant === 'full' || isFullscreen)" class="stv-viewer__hint stv-stl__hint text-ui-nav" aria-hidden="true">
        <span class="stv-viewer__hint-set stv-stl__hint-set stv-viewer__hint-set--pointer stv-stl__hint-set--pointer">
          <span class="stv-viewer__pair stv-stl__pair"><span class="stv-viewer__key stv-stl__key">( {{ L.drag }} )</span> {{ L.orbit }}</span>
          <span class="stv-viewer__pair stv-stl__pair"><span class="stv-viewer__key stv-stl__key">( {{ L.scroll }} )</span> {{ L.zoom }}</span>
          <span class="stv-viewer__pair stv-stl__pair"><span class="stv-viewer__key stv-stl__key">( {{ L.rightDrag }} )</span> {{ L.pan }}</span>
        </span>
        <span class="stv-viewer__hint-set stv-stl__hint-set stv-viewer__hint-set--touch stv-stl__hint-set--touch">
          <span class="stv-viewer__pair stv-stl__pair"><span class="stv-viewer__key stv-stl__key">( {{ L.swipe }} )</span> {{ L.rotate }}</span>
          <span class="stv-viewer__pair stv-stl__pair"><span class="stv-viewer__key stv-stl__key">( {{ L.pinch }} )</span> {{ L.zoom }}</span>
        </span>
      </p>
      <p v-else-if="readoutKind && status === 'ready'" class="stv-stl__readout text-ui-nav" aria-hidden="true">
        <template v-if="readoutKind === 'orbit'">
          <span class="stv-stl__readout-title">{{ L.orbit }}</span>
          <span><span class="stv-viewer__key stv-stl__key">{{ L.azimuth }}</span> <span class="stv-stl__val">{{ deg(view.azimuth) }}</span></span>
          <span><span class="stv-viewer__key stv-stl__key">{{ L.elevation }}</span> <span class="stv-stl__val">{{ deg(view.elevation) }}</span></span>
          <span><span class="stv-viewer__key stv-stl__key">{{ L.zoom }}</span> <span class="stv-stl__val">{{ zoomText }}</span></span>
        </template>
        <span v-else><span class="stv-stl__readout-title">{{ L.zoom }}</span> <span class="stv-stl__val">{{ zoomText }}</span></span>
      </p>
      <!-- Keyboard legend, bottom left, while the stage has keyboard focus (wide stages only). -->
      <p v-if="status === 'ready'" class="stv-viewer__keys stv-stl__keys text-ui-nav" aria-hidden="true">
        <span class="stv-viewer__pair stv-stl__pair"><span class="stv-viewer__key stv-stl__key">( ← → ↑ ↓ )</span> {{ L.orbit }}</span>
        <span class="stv-viewer__pair stv-stl__pair"><span class="stv-viewer__key stv-stl__key">( + − )</span> {{ L.zoom }}</span>
        <span class="stv-viewer__pair stv-stl__pair"><span class="stv-viewer__key stv-stl__key">( 0 )</span> {{ L.resetShort }}</span>
      </p>

      <div v-if="status === 'idle' || status === 'loading'" class="stv-stl__overlay stv-stl__loading">
        <div
          class="stv-stl__progress"
          role="progressbar"
          :aria-label="L.loading"
          aria-valuemin="0"
          aria-valuemax="100"
          :aria-valuenow="percent ?? undefined"
        >
          <span class="stv-stl__progress-label text-ui-nav" aria-hidden="true">{{ L.loading }}</span>
          <span class="stv-stl__bar" aria-hidden="true"><span class="stv-stl__bar-fill" :style="{ transform: `scaleX(${(percent ?? 0) / 100})` }" /></span>
          <span class="stv-stl__progress-row text-mono-date" aria-hidden="true">
            <span class="stv-stl__progress-pct">{{ percent !== null ? `${percent} %` : '' }}</span>
            <span class="stv-stl__progress-mb">{{ status === 'loading' && (loaded || total) ? progressText : '' }}</span>
          </span>
        </div>
      </div>

      <div v-else-if="status === 'error'" class="stv-stl__overlay stv-stl__error" role="alert">
        <p class="stv-stl__error-mark text-mono-value" aria-hidden="true">( ! )</p>
        <p class="stv-stl__error-title text-heading-cell">{{ L.errorTitle }}</p>
        <p class="stv-stl__error-text text-body-s">{{ fill(errorKind === 'webgl' ? L.webglText : L.errorText, { file: name }) }}</p>
        <p class="stv-stl__error-actions">
          <StvButton variant="secondary" tone="ink" size="s" :icon="null" @click="retry">
            {{ L.retry }} <span class="stv-stl__retry-icon" aria-hidden="true">↻</span>
          </StvButton>
          <StvLink :href="downloadHref ?? src" symbol="↓" tone="ink" download>{{ L.download }}</StvLink>
        </p>
      </div>

      <div v-if="status !== 'error'" class="stv-viewer__toolbar stv-stl__toolbar" role="group" :aria-label="L.controls">
        <template v-if="!compactBar">
          <button type="button" class="stv-viewer__tool stv-stl__tool" :disabled="busy" :aria-label="L.reset" aria-keyshortcuts="R" @click="resetView">
            <ViewerIcon name="reset" />
            <span class="stv-viewer__tip stv-stl__tip" aria-hidden="true">{{ L.reset }} <kbd>R</kbd></span>
          </button>
          <button
            type="button"
            :class="['stv-viewer__tool stv-stl__tool', { 'is-on': autoRotate }]"
            :disabled="busy"
            :aria-pressed="autoRotate"
            :aria-label="L.autoRotate"
            aria-keyshortcuts="A"
            @click="autoRotate = !autoRotate"
          >
            <ViewerIcon name="autoRotate" />
            <span class="stv-viewer__tip stv-stl__tip" aria-hidden="true">{{ L.autoRotate }} <kbd>A</kbd></span>
          </button>
          <span class="stv-viewer__segment stv-stl__segment">
            <button
              type="button"
              :class="['stv-viewer__tool stv-stl__tool', 'stv-viewer__tool--text stv-stl__tool--text', 'text-ui-button-s', { 'is-on': mode === 'solid' }]"
              :disabled="busy"
              :aria-pressed="mode === 'solid'"
              aria-keyshortcuts="W"
              @click="mode = 'solid'"
            >{{ L.solid }}</button>
            <button
              type="button"
              :class="['stv-viewer__tool stv-stl__tool', 'stv-viewer__tool--text stv-stl__tool--text', 'text-ui-button-s', { 'is-on': mode === 'wire' }]"
              :disabled="busy"
              :aria-pressed="mode === 'wire'"
              aria-keyshortcuts="W"
              @click="mode = 'wire'"
            >{{ L.wire }}</button>
            <span class="stv-viewer__tip stv-stl__tip" aria-hidden="true">{{ L.wireframe }} <kbd>W</kbd></span>
          </span>
        </template>
        <button
          ref="fsButton"
          type="button"
          class="stv-viewer__tool stv-stl__tool stv-viewer__tool--last stv-stl__tool--last"
          :disabled="busy"
          :aria-pressed="isFullscreen"
          :aria-label="L.fullscreen"
          aria-keyshortcuts="F"
          @click="toggleFullscreen"
        >
          <ViewerIcon :name="isFullscreen ? 'exitFullscreen' : 'fullscreen'" />
          <span class="stv-viewer__tip stv-stl__tip" aria-hidden="true">{{ isFullscreen ? L.exitFullscreen : L.fullscreen }} <kbd>F</kbd></span>
        </button>
      </div>
    </div>

    <figcaption v-if="caption && variant === 'full'" class="stv-viewer__caption stv-stl__caption">
      <dl class="stv-viewer__facts stv-stl__facts">
        <div class="stv-viewer__fact stv-stl__fact">
          <dt class="text-label-caps">{{ L.file }}</dt>
          <dd class="text-mono-value">
            <span class="stv-stl__value">{{ name }}</span>
            <span v-if="status === 'error'" class="stv-stl__extra stv-stl__extra--file">{{ L.notLoaded }}</span>
            <span v-else-if="fileBytes" class="stv-stl__extra stv-stl__extra--file">{{ formatMb(fileBytes, locale) }}</span>
          </dd>
        </div>
        <div class="stv-viewer__fact stv-stl__fact">
          <dt class="text-label-caps">{{ L.size }}</dt>
          <dd class="text-mono-value">
            <template v-if="stats">
              <span class="stv-stl__value">{{ sizeText }}</span>
              <span class="stv-stl__extra">{{ L.boundingBox }}</span>
            </template>
            <span v-else class="stv-stl__value">—</span>
          </dd>
        </div>
        <div class="stv-viewer__fact stv-stl__fact">
          <dt class="text-label-caps">{{ L.mesh }}</dt>
          <dd class="text-mono-value">
            <template v-if="stats">
              <span class="stv-stl__value">{{ formatCount(stats.triangles, locale) }} {{ L.triangles }}</span>
              <span class="stv-stl__extra">{{ stats.format === 'binary' ? L.binary : L.ascii }}</span>
            </template>
            <span v-else class="stv-stl__value">—</span>
          </dd>
        </div>
      </dl>
    </figcaption>
  </figure>
</template>

<style>
/* Stage, hints, toolbar and caption row are shared with StvPrintViewer: src/styles/viewer.css (.stv-viewer__*). */
.stv-stl.stv-stl--compact {
  --_inset: 12px;
  height: 100%;
  padding: 0;
}
.stv-stl__stage {
  height: var(--stl-height, 600px);
}
.stv-stl--compact .stv-stl__stage {
  height: 100%;
}
@media (max-width: 767.98px) {
  .stv-stl__stage {
    height: var(--stl-height, 340px);
  }
}
.stv-stl__stage.is-fullscreen {
  height: 100%;
}
.stv-stl__stage.is-pseudo-fullscreen {
  height: auto;
}
.stv-stl__gl {
  display: block;
  width: 100%;
  height: 100%;
  /* OrbitControls sets touch-action inline: pan-y inline (vertical swipes scroll the page), none in fullscreen. */
  -webkit-tap-highlight-color: transparent;
}

/* Readout in the hint's place while interacting. */
.stv-stl__readout {
  position: absolute;
  top: var(--_inset);
  left: var(--_inset);
  z-index: 2;
  display: flex;
  flex-wrap: wrap;
  gap: 4px 16px;
  max-width: calc(100% - 2 * var(--_inset));
  margin: 0;
  color: var(--color-grey-300);
  pointer-events: none;
  white-space: nowrap;
}
.stv-stl__val {
  color: var(--color-paper);
}
.stv-stl__readout-title {
  color: var(--color-grey-300);
}

/* Loading and error, centred on the stage. */
.stv-stl__overlay {
  position: absolute;
  inset: 0;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--_inset);
  text-align: center;
}
.stv-stl__loading {
  pointer-events: none;
}
.stv-stl__progress {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: min(280px, 100%);
  text-align: left;
}
.stv-stl__progress-label {
  color: var(--color-grey-300);
}
.stv-stl__bar {
  display: block;
  height: 2px;
  overflow: hidden;
  background: var(--color-line-on-ink);
}
.stv-stl__bar-fill {
  display: block;
  height: 100%;
  background: var(--color-paper);
  transform-origin: left center;
}
@media (prefers-reduced-motion: no-preference) {
  .stv-stl__bar-fill {
    transition: transform var(--duration-hover) linear;
  }
}
.stv-stl__progress-row {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  min-height: 20px;
  color: var(--color-grey-300);
}
.stv-stl__progress-pct {
  color: var(--color-paper);
}
.stv-stl__error {
  gap: 0;
}
.stv-stl__error-mark {
  margin: 0 0 12px;
  color: var(--color-grey-300);
}
.stv-stl__error-title {
  margin: 0 0 12px;
  color: var(--color-paper);
}
.stv-stl__error-text {
  max-width: 460px;
  margin: 0 0 24px;
  color: var(--color-grey-300);
}
.stv-stl__error-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 12px 24px;
  margin: 0;
}
.stv-stl__retry-icon {
  margin-left: 6px;
}
/* Narrow stage: Try again above Download file. */
@container stv-viewer-stage (max-width: 479.98px) {
  .stv-stl__error-actions {
    flex-direction: column;
    gap: 16px;
  }
}

/* Caption: the second, grey value of a cell; on a narrow viewer only the file size stays. */
.stv-stl__extra {
  font-size: 13px;
  line-height: 20px;
  color: var(--color-grey-500);
}
@container stv-viewer (max-width: 600px) {
  .stv-stl__extra {
    display: none;
  }
  .stv-stl__extra--file {
    display: inline;
    font: inherit;
    color: inherit;
  }
  .stv-stl__extra--file::before {
    content: '\00a0·\00a0';
  }
}
</style>
