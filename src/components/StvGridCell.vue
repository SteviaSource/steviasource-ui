<script setup lang="ts">
import { computed } from 'vue'
import type { CellPad, Tone } from '../types'
import { useStvLink } from '../link'

/**
 * Cell (FigCraft "Cell", 6 variants): every box on the site is a cell inside a StvGrid.
 * Paper by default, ink to merge with the lines. Padding --space-cell (md), --space-cell-lg
 * (lg: hero and contact) or none (media). Hover and focus only when the whole cell is one
 * link (`href`, or `as="button"`), e.g. a project card.
 */
const props = withDefaults(
  defineProps<{
    tone?: Tone
    pad?: CellPad
    /** Desktop columns this cell spans; on mobile every cell is full width. */
    span?: number
    /** Makes the whole cell a link. */
    href?: string
    /** Location in the app: the whole cell is a link routed with vue-router; wins over `href`. */
    to?: string
    /** Element to render when not a link (e.g. 'article', 'button'). */
    as?: string
  }>(),
  { tone: 'paper', pad: 'md', span: 1, href: undefined, to: undefined, as: 'div' },
)

const isLink = computed(() => props.href !== undefined || props.to !== undefined)
const { href: linkHref, onClick } = useStvLink(() => props.to, () => props.href)
const isAction = computed(() => isLink.value || props.as === 'button')
const tag = computed(() => (isLink.value ? 'a' : props.as))
const style = computed(() => (props.span > 1 ? { '--cell-span': String(props.span) } : undefined))
</script>

<template>
  <component
    :is="tag"
    :href="isLink ? linkHref : undefined"
    :type="as === 'button' && !isLink ? 'button' : undefined"
    :class="['stv-cell', `stv-cell--${tone}`, `stv-cell--pad-${pad}`, { 'stv-cell--link': isAction }]"
    :style="style"
    @click="isLink ? onClick($event) : undefined"
  >
    <slot />
  </component>
</template>

<style>
.stv-cell {
  --_wash: var(--color-state-hover);
  --_ring: var(--color-state-focus);
  box-sizing: border-box;
  display: block;
  grid-column: span var(--cell-span, 1);
  min-width: 0;
  margin: 0;
  border: 0;
  border-radius: var(--radius-none);
  background: var(--color-paper);
  color: var(--color-ink);
  text-align: left;
  font: inherit;
}
.stv-cell--ink {
  --_wash: var(--color-state-hover-on-ink);
  --_ring: var(--color-state-focus-on-ink);
  background: var(--color-ink);
  color: var(--color-paper);
}
.stv-cell--pad-md {
  padding: var(--space-cell);
}
.stv-cell--pad-lg {
  padding: var(--space-cell-lg);
}
.stv-cell--pad-none {
  padding: 0;
}

/* Link cells: hover wash, focus ring 2 px inside (offset -4 px). */
.stv-cell--link {
  text-decoration: none;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
@media (hover: hover) and (pointer: fine) {
  .stv-cell--link:hover {
    background: var(--_wash);
  }
}
.stv-cell--link:focus {
  outline: none;
}
.stv-cell--link:focus-visible {
  outline: var(--border-focus) solid var(--_ring);
  outline-offset: -4px;
}

/* Press: a link cell shrinks to --scale-press-card while held (large target, so less than a button). */
@media (prefers-reduced-motion: no-preference) {
  .stv-cell--link {
    transition: transform var(--duration-press) var(--ease-out);
  }
  .stv-cell--link:active {
    transform: scale(var(--scale-press-card));
  }
}

@media (max-width: 767.98px) {
  .stv-cell {
    grid-column: auto;
  }
}
</style>
