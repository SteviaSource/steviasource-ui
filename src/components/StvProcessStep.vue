<script setup lang="ts">
import { computed } from 'vue'
import StvStatus from './StvStatus.vue'
import type { StvStatusValue } from '../types'

/**
 * StvProcessStep: one step of a StvProcess. A box with a 2 px ink border: the number ("Step" for screen readers)
 * and an optional status top right, the title (Heading/Cell), the text (Body/S) and an optional tech line (Mono).
 * A running step is an ink box, a planned or plain one a bordered paper box.
 */
const props = withDefaults(
  defineProps<{
    /** Step number: 1 or "01" renders "01". */
    index: number | string
    title: string
    text?: string
    /** Tech of the step, e.g. "whisper.cpp · Android". */
    tech?: string
    /** Running (ink box) or planned; none = a plain step. */
    status?: StvStatusValue | null
    /** Heading level of the title. */
    as?: 'h3' | 'h4' | 'h5'
    /** Screen-reader text before the number. */
    stepLabel?: string
    runningLabel?: string
    plannedLabel?: string
  }>(),
  {
    text: '',
    tech: '',
    status: null,
    as: 'h3',
    stepLabel: 'Step',
    runningLabel: 'Running',
    plannedLabel: 'Planned',
  },
)

const num = computed(() => {
  const raw = String(props.index).trim()
  return /^\d+$/.test(raw) ? raw.padStart(2, '0') : raw
})
const ink = computed(() => props.status === 'running')
</script>

<template>
  <li :class="['stv-process-step', { 'stv-process-step--running': ink }]">
    <p class="stv-process-step__meta text-mono-date">
      <span class="stv-process-step__num"><span class="stv-visually-hidden">{{ stepLabel }} </span>{{ num }}</span>
      <StvStatus
        v-if="status"
        :status="status"
        :tone="ink ? 'ink' : 'paper'"
        :running-label="runningLabel"
        :planned-label="plannedLabel"
      />
    </p>
    <component :is="as" class="stv-process-step__title text-heading-cell">{{ title }}</component>
    <p v-if="text" class="stv-process-step__text text-body-s">{{ text }}</p>
    <p v-if="tech" class="stv-process-step__tech text-mono-date">{{ tech }}</p>
    <slot />
  </li>
</template>

<style>
.stv-process-step {
  position: relative;
  box-sizing: border-box;
  flex: 1 1 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 16px;
  border: var(--size-line) solid var(--color-ink);
  color: var(--color-ink);
}
.stv-process-step--running {
  background: var(--color-ink);
  color: var(--color-paper);
}
.stv-process-step > * {
  margin: 0;
}
.stv-process-step__meta {
  display: flex;
  justify-content: space-between;
  gap: 8px;
}
.stv-process-step__num,
.stv-process-step__tech {
  color: var(--color-grey-500);
}
.stv-process-step__text {
  color: var(--color-grey-700);
}
.stv-process-step--running .stv-process-step__num,
.stv-process-step--running .stv-process-step__text,
.stv-process-step--running .stv-process-step__tech {
  color: var(--color-grey-300);
}
.stv-process-step--running :focus-visible {
  outline-color: var(--color-state-focus-on-ink);
}
</style>
