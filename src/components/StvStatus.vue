<script setup lang="ts">
import { computed } from 'vue'
import type { StvStatusValue, Tone } from '../types'

/**
 * StvStatus: "● RUNNING" or "○ PLANNED" in Mono/Date. Running is in the main colour of its tone (ink on paper,
 * paper on ink), planned in grey-500. The dot is decoration (aria-hidden); the label is read.
 */
const props = withDefaults(
  defineProps<{
    status: StvStatusValue
    /** Paper on light cells, ink on ink cells. */
    tone?: Tone
    runningLabel?: string
    plannedLabel?: string
  }>(),
  { tone: 'paper', runningLabel: 'Running', plannedLabel: 'Planned' },
)

const running = computed(() => props.status === 'running')
</script>

<template>
  <span :class="['stv-status', `stv-status--${status}`, `stv-status--${tone}`, 'text-mono-date']">
    <span aria-hidden="true">{{ running ? '● ' : '○ ' }}</span>{{ running ? runningLabel : plannedLabel }}
  </span>
</template>

<style>
.stv-status--running {
  color: var(--color-ink);
}
.stv-status--running.stv-status--ink {
  color: var(--color-paper);
}
.stv-status--planned {
  color: var(--color-grey-500);
}
</style>
