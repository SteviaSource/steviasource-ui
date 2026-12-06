<script setup lang="ts">
import { computed } from 'vue'
import { useStvLink } from '../link'

/**
 * StvPager (FigCraft "Next Project"): the full-width ink link cell at the end of a case study.
 * Label "NEXT PROJECT · 02" (Label/Caps grey-300), the title in Display/Section and a big →.
 * Hover underlines the title and moves the arrow 6 px; keyboard focus shows the ring inside the cell.
 */
const props = withDefaults(
  defineProps<{
    title: string
    /** Plain link to the next project. */
    href?: string
    /** Location in the app, routed with vue-router; wins over `href`. */
    to?: string
    /** Label text before the index. */
    label?: string
    /** Index of the next project, e.g. "02"; '' hides it. */
    index?: string
  }>(),
  { href: undefined, to: undefined, label: 'Next project', index: '' },
)

const { href: linkHref, onClick } = useStvLink(() => props.to, () => props.href)
const labelText = computed(() => (props.index ? `${props.label} · ${props.index}` : props.label))
</script>

<template>
  <a class="stv-next" :href="linkHref" @click="onClick">
    <span class="stv-next__text">
      <span class="stv-next__label text-label-caps">{{ labelText }}<span class="stv-visually-hidden">:</span></span>
      <span class="stv-next__title text-display-section">{{ title }}</span>
    </span>
    <span class="stv-next__arrow text-display-section" aria-hidden="true">→</span>
  </a>
</template>

<style>
.stv-next {
  box-sizing: border-box;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
  width: 100%;
  padding: var(--space-cell-lg);
  background: var(--color-ink);
  color: var(--color-paper);
  text-decoration: none;
  -webkit-tap-highlight-color: transparent;
}
.stv-next__text {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}
.stv-next__label {
  color: var(--color-grey-300);
}
.stv-next__title {
  overflow-wrap: anywhere;
}
@media (hover: hover) and (pointer: fine) {
  .stv-next:hover .stv-next__title {
    text-decoration: underline;
    text-decoration-thickness: 3px;
    text-underline-offset: 8px;
  }
}
.stv-next__arrow {
  flex: none;
}
/* The 6 px nudge is hover motion: pointer devices only. Reduced motion: it still moves, without a slide. */
@media (hover: hover) and (pointer: fine) {
  .stv-next:hover .stv-next__arrow {
    transform: translateX(6px);
  }
}
@media (prefers-reduced-motion: no-preference) {
  .stv-next__arrow {
    transition: transform var(--duration-hover) var(--ease-out);
  }
}
.stv-next:focus {
  outline: none;
}
.stv-next:focus-visible {
  outline: var(--border-focus) solid var(--color-state-focus-on-ink);
  outline-offset: -4px;
}
</style>
