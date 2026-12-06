<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import StvPhoneFrame from './StvPhoneFrame.vue'
import type { CarouselScreen } from '../types'

/**
 * StvCarousel (FigCraft "Screen Strip"): phone screenshots (StvPhoneFrame) with captions on ink.
 * 1100 px and wider: all screens in one row. Below 1100 px: a horizontal strip that snaps per screen,
 * with a scroll hint; while it can scroll it is a tab stop (arrow keys scroll it) named by `label`.
 */
withDefaults(
  defineProps<{
    screens: readonly CarouselScreen[]
    /** aria-label of the strip, e.g. "App screens". */
    label: string
    /** Text of the scroll hint below the strip (narrow screens only). */
    hint?: string
  }>(),
  { hint: 'Scroll' },
)

const track = ref<HTMLElement | null>(null)
const scrollable = ref(false)
let observer: ResizeObserver | undefined

function measure() {
  const el = track.value
  scrollable.value = !!el && el.scrollWidth > el.clientWidth + 1
}
onMounted(() => {
  measure()
  if (typeof ResizeObserver !== 'undefined' && track.value) {
    observer = new ResizeObserver(measure)
    observer.observe(track.value)
  }
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div class="stv-strip">
    <ul
      ref="track"
      class="stv-strip__track"
      role="list"
      :aria-label="label"
      :tabindex="scrollable ? 0 : undefined"
    >
      <li v-for="s in screens" :key="s.src" class="stv-strip__item">
        <figure class="stv-strip__screen">
          <StvPhoneFrame :src="s.src" :alt="s.alt" />
          <figcaption class="stv-strip__caption text-label-caps">{{ s.caption }}</figcaption>
        </figure>
      </li>
    </ul>
    <p class="stv-strip__hint" aria-hidden="true">
      <span class="text-mono-value">( ← → )</span>
      <span class="text-label-caps">{{ hint }}</span>
    </p>
  </div>
</template>

<style>
.stv-strip {
  background: var(--color-ink);
  color: var(--color-paper);
}
/* Row: phones up to 214 px (five fill 1306 px, 40 px apart), spread out, padding 48 / 40 / 40. */
.stv-strip__track {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 214px);
  justify-content: space-between;
  gap: 20px;
  margin: 0;
  padding: 48px var(--space-cell-lg) 40px;
  list-style: none;
}
.stv-strip__item {
  min-width: 0;
  margin: 0;
}
.stv-strip__screen {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  margin: 0;
}
.stv-strip__caption {
  color: var(--color-grey-300);
  text-align: center;
}
.stv-strip__hint {
  display: none;
  margin: 0;
  color: var(--color-grey-300);
}
.stv-strip__track:focus {
  outline: none;
}
.stv-strip__track:focus-visible {
  outline: var(--border-focus) solid var(--color-state-focus-on-ink);
  outline-offset: -4px;
}

/* Scroll: below 1100 px the strip scrolls sideways and snaps per screen. */
@media (max-width: 1099.98px) {
  .stv-strip__track {
    grid-auto-columns: 200px;
    justify-content: start;
    gap: 20px;
    padding: 40px var(--space-cell-lg) 20px;
    overflow-x: auto;
    overscroll-behavior-x: contain;
    scroll-snap-type: x mandatory;
    scroll-padding-inline: var(--space-cell-lg);
    scrollbar-color: var(--color-line-on-ink) transparent;
    scrollbar-width: thin;
  }
  .stv-strip__item {
    scroll-snap-align: start;
  }
  .stv-strip__screen {
    gap: 12px;
  }
  .stv-strip__hint {
    display: flex;
    align-items: baseline;
    gap: 10px;
    padding: 0 var(--space-cell-lg) 24px;
  }
}
/* Mobile: 180 px phones, about two visible at 390 px, so the strip reads as scrollable. */
@media (max-width: 767.98px) {
  .stv-strip__track {
    grid-auto-columns: min(180px, 46vw);
    padding: 32px var(--space-cell) 14px;
    scroll-padding-inline: var(--space-cell);
  }
  .stv-strip__hint {
    padding: 0 var(--space-cell) 24px;
  }
}
</style>
