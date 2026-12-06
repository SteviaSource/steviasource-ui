<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

/**
 * StvAnimatedHeading: a heading whose word changes every few seconds ("HALLO," → "HELLO," → "HI," …), for a
 * greeting. Decorative motion, seen once per visit: each new word rises letter by letter into a clipped line box
 * (--duration-word, --ease-out, 0–100 ms stagger with shrinking gaps) while the old word slides up and fades.
 *
 * - No layout shift: every word sits in the same grid cell, so the heading always has the size of the widest word.
 * - Screen readers read `label` once (visually hidden); the changing words are aria-hidden, nothing is live.
 * - Still: under prefers-reduced-motion, with `paused` and with one word, only the first word shows.
 * - Pauses while off-screen and while the tab is hidden; the first change comes `interval` ms after the page has
 *   loaded, and after a pause the word is held a full `interval` again.
 */
const props = withDefaults(
  defineProps<{
    /** The words, in order; the first one is the start word (and the one reduced motion shows). */
    words: readonly string[]
    /** Text after every word, e.g. ",". */
    suffix?: string
    /** Heading level. */
    as?: 'h1' | 'h2' | 'h3' | 'h4'
    /** How long each word stays, in ms. */
    interval?: number
    /** What screen readers read; default the first word + suffix. */
    label?: string
    /** Stop on the current word (and stay still from the start). */
    paused?: boolean
  }>(),
  { suffix: '', as: 'h2', interval: 2800, label: undefined, paused: false },
)

/** Letter delays: gaps that shrink (30, 24, 18, 14 ms, then 14), capped at 100 ms: six letters fit before the cap. */
const GAPS = [30, 24, 18, 14]
const MAX_DELAY = 100
function delayFor(i: number): number {
  let d = 0
  for (let k = 0; k < i; k++) d += GAPS[Math.min(k, GAPS.length - 1)] ?? 0
  return Math.min(d, MAX_DELAY)
}

const root = ref<HTMLElement | null>(null)
const index = ref(0)
const leaving = ref<number | null>(null)
const reduced = ref(false)
const visible = ref(false)
const tabVisible = ref(true)
const settled = ref(false)

const accessibleLabel = computed(() => props.label ?? `${props.words[0] ?? ''}${props.suffix}`)
const still = computed(() => reduced.value || props.words.length < 2)
/** Still: only the first word (no letters to animate, nothing reserved). */
const shown = computed(() => (still.value ? props.words.slice(0, 1) : props.words))
const running = computed(
  () => !still.value && !props.paused && visible.value && tabVisible.value && settled.value,
)

function lettersOf(word: string): string[] {
  return Array.from(word + props.suffix)
}
function stateOf(i: number): 'in' | 'out' | 'wait' {
  if (i === index.value) return 'in'
  return i === leaving.value ? 'out' : 'wait'
}

function durationMs(): number {
  if (!root.value) return 300
  const v = getComputedStyle(root.value).getPropertyValue('--duration-word').trim()
  const n = Number.parseFloat(v)
  return Number.isFinite(n) ? (v.endsWith('ms') ? n : v.endsWith('s') ? n * 1000 : n) : 300
}

let holdTimer: number | undefined
let leaveTimer: number | undefined

function advance() {
  const n = props.words.length
  if (n < 2) return
  leaving.value = index.value
  index.value = (index.value + 1) % n
  window.clearTimeout(leaveTimer)
  leaveTimer = window.setTimeout(() => (leaving.value = null), durationMs() + MAX_DELAY + 50)
  hold()
}
function hold() {
  window.clearTimeout(holdTimer)
  if (running.value) holdTimer = window.setTimeout(advance, Math.max(props.interval, 600))
}

watch(running, hold)
watch(still, (s) => {
  if (!s) return
  index.value = 0
  leaving.value = null
})
watch(
  () => props.words,
  () => {
    if (index.value >= props.words.length) index.value = 0
    leaving.value = null
  },
)

let io: IntersectionObserver | null = null
let motionQuery: MediaQueryList | null = null
const onMotion = () => (reduced.value = !!motionQuery?.matches)
const onVisibility = () => (tabVisible.value = !document.hidden)
const onLoad = () => (settled.value = true)

onMounted(() => {
  motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  onMotion()
  motionQuery.addEventListener('change', onMotion)
  onVisibility()
  document.addEventListener('visibilitychange', onVisibility)
  if (document.readyState === 'complete') settled.value = true
  else window.addEventListener('load', onLoad, { once: true })
  if ('IntersectionObserver' in window && root.value) {
    io = new IntersectionObserver((entries) => {
      for (const e of entries) visible.value = e.isIntersecting
    })
    io.observe(root.value)
  } else {
    visible.value = true
  }
})

onBeforeUnmount(() => {
  window.clearTimeout(holdTimer)
  window.clearTimeout(leaveTimer)
  io?.disconnect()
  motionQuery?.removeEventListener('change', onMotion)
  document.removeEventListener('visibilitychange', onVisibility)
  window.removeEventListener('load', onLoad)
})
</script>

<template>
  <component :is="as" ref="root" class="stv-animated-heading text-heading-h3" :data-index="index" :data-running="running ? '' : undefined">
    <span class="stv-visually-hidden">{{ accessibleLabel }}</span>
    <span class="stv-animated-heading__stage" aria-hidden="true">
      <span v-for="(word, i) in shown" :key="i" class="stv-animated-heading__word" :data-state="stateOf(i)">
        <span
          v-for="(ch, k) in lettersOf(word)"
          :key="k"
          class="stv-animated-heading__letter"
          :style="k ? { '--stv-letter-delay': `${delayFor(k)}ms` } : undefined"
          >{{ ch }}</span
        >
      </span>
    </span>
  </component>
</template>

<style>
/* Every word in one grid cell: the cell has the size of the widest word, so nothing moves when the word changes.
   The clip is the line box (with room to the sides): letters rise in from below it and the old word leaves above. */
.stv-animated-heading__stage {
  display: grid;
  justify-items: start;
  clip-path: inset(0 -0.5em);
}
.stv-animated-heading__word {
  grid-area: 1 / 1;
  white-space: nowrap;
}
.stv-animated-heading__letter {
  display: inline-block;
  white-space: pre;
}
/* Out and wait jump: no transition (and so no inherited letter delay) on the letters, or a word put back in place
   would show its old letters for their delay before they hide. */
.stv-animated-heading__word:not([data-state='in']) .stv-animated-heading__letter {
  transition: none;
}
.stv-animated-heading__word[data-state='wait'] {
  visibility: hidden;
}
.stv-animated-heading__word[data-state='wait'] .stv-animated-heading__letter {
  opacity: 0;
  transform: translateY(100%);
}
.stv-animated-heading__word[data-state='out'] {
  opacity: 0;
  transform: translateY(-100%);
}

@media (prefers-reduced-motion: no-preference) {
  /* In: each letter rises from below the line, with its own short delay (--stv-letter-delay, set per letter, only
     read here). */
  .stv-animated-heading__word[data-state='in'] .stv-animated-heading__letter {
    transition:
      transform var(--duration-word) var(--ease-out) var(--stv-letter-delay, 0ms),
      opacity var(--duration-word) var(--ease-out) var(--stv-letter-delay, 0ms);
  }
  /* Out: the whole word at once, upwards, the way the new one goes. */
  .stv-animated-heading__word[data-state='out'] {
    transition:
      transform var(--duration-word) var(--ease-out),
      opacity var(--duration-word) var(--ease-out);
  }
}
</style>
