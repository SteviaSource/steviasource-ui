<script setup lang="ts">
import type { Tone } from '../types'

/**
 * StvDivider: a 1 px hairline (`<hr>`) between groups inside a cell. Ink on paper, --color-line-on-ink on ink.
 * It is a thematic break for screen readers; add `aria-hidden="true"` when it is only decoration.
 */
withDefaults(defineProps<{ tone?: Tone }>(), { tone: 'paper' })
</script>

<template>
  <hr :class="['stv-divider', `stv-divider--${tone}`]" />
</template>

<style>
.stv-divider {
  height: 1px;
  border: 0;
  margin: 0;
  background: var(--color-ink);
}
.stv-divider--ink {
  background: var(--color-line-on-ink);
}
</style>
