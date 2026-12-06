<script setup lang="ts">
import { computed } from 'vue'
import { useStvLink } from '../link'

/**
 * StvBreadcrumb: the row above a project page's title. A back link "← BACK" (UI/Link; on hover the arrow nudges
 * 4 px the way it points, like the text buttons) on the left, and where the page sits in its list, "PROJECT 02 / 06"
 * (UI/Nav, grey-500), on the right. A `<nav>` labelled by `label`. `to` is routed with vue-router when the app has
 * it (a plain href otherwise); `href` is always a plain link.
 */
const props = withDefaults(
  defineProps<{
    /** Text of the back link. */
    backLabel?: string
    /** Location in the app of the back link (e.g. "/#projects"), routed with vue-router; wins over `href`. */
    to?: string
    /** Plain link of the back link. */
    href?: string
    /** aria-label of the `<nav>`. */
    label?: string
    /** Text before the position. */
    positionLabel?: string
    /** Position of this page, e.g. 2 or "02"; no position without it. */
    index?: number | string
    /** Number of pages in the list, e.g. 6. */
    total?: number | string
  }>(),
  {
    backLabel: 'Back',
    to: undefined,
    href: undefined,
    label: 'Breadcrumb',
    positionLabel: 'Project',
    index: undefined,
    total: undefined,
  },
)

const { href: backHref, onClick } = useStvLink(() => props.to, () => props.href)

/** 2 → "02"; any other text is shown as it is. */
const pad = (v: number | string) => (/^\d+$/.test(String(v).trim()) ? String(v).trim().padStart(2, '0') : String(v))
const position = computed(() => {
  if (props.index === undefined || props.index === '') return ''
  const of = props.total === undefined || props.total === '' ? '' : ` / ${pad(props.total)}`
  return `${props.positionLabel} ${pad(props.index)}${of}`
})
</script>

<template>
  <nav class="stv-crumb" :aria-label="label">
    <a :href="backHref" class="stv-crumb__back text-ui-link" @click="onClick"><span class="stv-crumb__arrow" aria-hidden="true">←</span> {{ backLabel }}</a>
    <p v-if="position" class="stv-crumb__position text-ui-nav">{{ position }}</p>
  </nav>
</template>

<style>
.stv-crumb {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  min-height: 40px;
  margin-top: 12px;
}
.stv-crumb__back {
  display: inline-flex;
  gap: 8px;
  white-space: nowrap;
  color: inherit;
  text-decoration: none;
  -webkit-tap-highlight-color: transparent;
}
.stv-crumb__position {
  margin: 0;
  color: var(--color-grey-500);
}
.stv-crumb__arrow {
  display: inline-block;
}
/* Hover (pointer devices only): the label underlines and the arrow nudges 4 px back (tokens --duration-hover,
   --ease-out). Reduced motion: it still moves, without a slide. */
@media (hover: hover) and (pointer: fine) {
  .stv-crumb__back:hover {
    text-decoration: underline;
    text-decoration-thickness: 1.5px;
    text-underline-offset: 4px;
  }
  .stv-crumb__back:hover .stv-crumb__arrow {
    transform: translateX(-4px);
  }
}
@media (prefers-reduced-motion: no-preference) {
  .stv-crumb__arrow {
    transition: transform var(--duration-hover) var(--ease-out);
  }
}
.stv-crumb__back:focus {
  outline: none;
}
.stv-crumb__back:focus-visible {
  outline: var(--border-focus) solid var(--color-state-focus);
  outline-offset: var(--border-focus-offset);
}
@media (max-width: 767.98px) {
  .stv-crumb {
    margin-top: 4px;
  }
}
</style>
