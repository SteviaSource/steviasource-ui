<script setup lang="ts">
import { computed } from 'vue'
import type { BadgeVariant } from '../types'

/**
 * Tag (FigCraft "Tag", 5 variants).
 * Outline: tech stack on cards and in the timeline. Inverse: skill pills on ink.
 * Tags are plain labels; hover, focus and selected only apply when `interactive`
 * (it then renders a toggle `<button>` with `aria-pressed`, e.g. to filter projects by stack).
 */
const props = withDefaults(
  defineProps<{
    variant?: BadgeVariant
    /** Selected look (ink fill). Only shown when interactive. */
    selected?: boolean
    /** Renders a toggle button with hover, focus and selected states. */
    interactive?: boolean
    /** Label text; the default slot overrides it. */
    label?: string
  }>(),
  { variant: 'outline', selected: false, interactive: false, label: 'Tag' },
)

defineEmits<{ click: [event: MouseEvent] }>()

const classes = computed(() => [
  'stv-tag',
  `stv-tag--${props.variant}`,
  { 'is-interactive': props.interactive, 'is-selected': props.interactive && props.selected },
])
</script>

<template>
  <button
    v-if="interactive"
    type="button"
    :class="classes"
    :aria-pressed="selected"
    @click="$emit('click', $event)"
  >
    <slot>{{ label }}</slot>
  </button>
  <span v-else :class="classes"><slot>{{ label }}</slot></span>
</template>

<style>
/* 26 px pill: padding 6 / 10, 1.5 px outline (--border-tag) inside, UI/Tag. */
.stv-tag {
  --_ring: var(--color-state-focus);
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  min-height: 26px;
  margin: 0;
  padding: calc(6px - var(--border-tag)) calc(10px - var(--border-tag));
  border: var(--border-tag) solid transparent;
  border-radius: var(--radius-pill);
  font-family: var(--font-mono);
  font-weight: 700;
  font-size: 12px;
  line-height: 14px;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  white-space: nowrap;
}
.stv-tag--outline {
  background: var(--color-paper);
  border-color: var(--color-ink);
  color: var(--color-ink);
}
.stv-tag--inverse {
  --_ring: var(--color-state-focus-on-ink);
  background: var(--color-paper);
  color: var(--color-ink);
}

/* States only when interactive. */
.stv-tag.is-interactive {
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
@media (hover: hover) and (pointer: fine) {
  .stv-tag.is-interactive:hover {
    background: var(--color-state-hover);
  }
}
.stv-tag.is-interactive:focus {
  outline: none;
}
.stv-tag.is-interactive:focus-visible {
  outline: var(--border-focus) solid var(--_ring);
  outline-offset: var(--border-focus-offset);
}
.stv-tag.is-selected,
.stv-tag.is-selected:hover {
  background: var(--color-ink);
  border-color: var(--color-ink);
  color: var(--color-paper);
}
/* Press (interactive only): the toggle shrinks to --scale-press while held; selected fill switches instantly. */
@media (prefers-reduced-motion: no-preference) {
  .stv-tag.is-interactive {
    transition: transform var(--duration-press) var(--ease-out);
  }
  .stv-tag.is-interactive:active {
    transform: scale(var(--scale-press));
  }
}
/* Inverse selected is not in the design: the pill turns into an outline on ink. */
.stv-tag--inverse.is-selected,
.stv-tag--inverse.is-selected:hover {
  background: var(--color-ink);
  border-color: var(--color-paper);
  color: var(--color-paper);
}
</style>
