<script setup lang="ts">
import { computed, useSlots } from 'vue'
import type { LinkSymbol, Tone } from '../types'
import { useStvLink } from '../link'

/**
 * Marker (FigCraft "Marker", 8 variants): the CV's ( + ) ( ↗ ) ( ↓ ) ( → ).
 * Alone it sits in cell headers (Mono/Value, grey). With a label (prop or default slot)
 * it is a text link "LABEL ( + )" (UI/Link) with hover and focus states.
 * `to` is a location in the app: routed when the app has vue-router, a plain href otherwise (see link.ts).
 */
const props = withDefaults(
  defineProps<{
    symbol?: LinkSymbol
    /** Link text; setting it (or using the default slot) makes the marker a link. */
    label?: string
    /** Link target when labelled (plain link). */
    href?: string
    /** Location in the app ("/projects/todoz", "#process"), routed with vue-router; wins over `href`. */
    to?: string
    tone?: Tone
  }>(),
  { symbol: '+', label: '', href: undefined, to: undefined, tone: 'paper' },
)

const slots = useSlots()
const { href: linkHref, onClick } = useStvLink(() => props.to, () => props.href)
const isLink = computed(() => !!props.label || !!slots.default)
/* Non-breaking spaces keep "( + )" on one line. */
const markerText = computed(() => `( ${props.symbol} )`)
</script>

<template>
  <a v-if="isLink" :href="linkHref" :class="['stv-marker', 'stv-marker--link', `stv-marker--${tone}`]" @click="onClick">
    <span class="stv-marker__label"><slot>{{ label }}</slot></span>
    <span class="stv-marker__symbol" aria-hidden="true">{{ markerText }}</span>
  </a>
  <span v-else :class="['stv-marker', `stv-marker--${tone}`]" aria-hidden="true">{{ markerText }}</span>
</template>

<style>
.stv-marker {
  --_main: var(--color-ink);
  --_grey: var(--color-grey-500);
  --_ring: var(--color-state-focus);
  font-family: var(--font-mono);
  font-weight: 400;
  font-size: 15px;
  line-height: 24px;
  color: var(--_grey);
  white-space: nowrap;
}
.stv-marker--ink {
  --_main: var(--color-paper);
  --_grey: var(--color-grey-300);
  --_ring: var(--color-state-focus-on-ink);
}

/* Label (link): UI/Link, label in the main colour, marker grey, 8 px apart. */
.stv-marker--link {
  display: inline-flex;
  align-items: baseline;
  gap: 8px;
  font-weight: 700;
  font-size: 13px;
  line-height: 16px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  text-decoration: none;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
.stv-marker__label {
  color: var(--_main);
}
/* Hover: label underlined (2 px, 5 px offset), marker in the main colour. */
@media (hover: hover) and (pointer: fine) {
  .stv-marker--link:hover .stv-marker__label {
    text-decoration: underline;
    text-decoration-thickness: 2px;
    text-underline-offset: 5px;
  }
}
@media (hover: hover) and (pointer: fine) {
  .stv-marker--link:hover .stv-marker__symbol {
    color: var(--_main);
  }
}
.stv-marker--link:focus {
  outline: none;
}
.stv-marker--link:focus-visible {
  outline: var(--border-focus) solid var(--_ring);
  outline-offset: var(--border-focus-offset);
}
</style>
