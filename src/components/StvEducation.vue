<script setup lang="ts">
import type { RowLayout } from '../types'

/**
 * StvEducation (FigCraft "Education Item"): education and internships, a `<li>` with a 2 px rule on the
 * left, title (Body/Strong), dates (Mono/Date) and detail (Body/S). Inline puts the dates right of the title
 * and turns into Stacked below 768 px; Stacked puts the dates above the title. Put items in a `<ul>`.
 */
withDefaults(
  defineProps<{
    title: string
    dates: string
    detail?: string
    layout?: RowLayout
    /** Element of the title. */
    as?: 'h3' | 'h4' | 'h5' | 'p'
  }>(),
  { detail: '', layout: 'inline', as: 'h4' },
)
</script>

<template>
  <li :class="['stv-edu', `stv-edu--${layout}`]">
    <div class="stv-edu__head">
      <component :is="as" class="stv-edu__title text-body-strong">{{ title }}</component>
      <p class="stv-edu__dates text-mono-date">{{ dates }}</p>
    </div>
    <p v-if="detail || $slots.default" class="stv-edu__detail text-body-s"><slot>{{ detail }}</slot></p>
  </li>
</template>

<style>
.stv-edu {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 0;
  padding: 0 0 0 18px;
  list-style: none;
  border-left: 2px solid var(--color-ink);
  color: var(--color-ink);
}
.stv-edu__head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 16px;
}
.stv-edu__title {
  margin: 0;
  min-width: 0;
}
.stv-edu__dates {
  flex: none;
  margin: 0;
  color: var(--color-grey-500);
}
.stv-edu__detail {
  margin: 0;
  color: var(--color-grey-700);
}

/* Stacked: dates above the title, 14 px from the rule. */
.stv-edu--stacked {
  padding-left: 14px;
}
.stv-edu--stacked .stv-edu__head {
  flex-direction: column-reverse;
  align-items: flex-start;
  gap: 4px;
}
@media (max-width: 767.98px) {
  .stv-edu--inline {
    padding-left: 14px;
  }
  .stv-edu--inline .stv-edu__head {
    flex-direction: column-reverse;
    align-items: flex-start;
    gap: 4px;
  }
}
</style>
