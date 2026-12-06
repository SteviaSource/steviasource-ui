<script setup lang="ts">
import StvBadge from './StvBadge.vue'
import type { BadgeVariant } from '../types'

/**
 * StvBadgeList (FigCraft "Tag List"): a `<ul>` of StvBadge with an aria-label. Outline on paper (project cards,
 * timeline), inverse on ink (top skills). Wraps, 8 px apart.
 */
withDefaults(
  defineProps<{
    tags: readonly string[]
    variant?: BadgeVariant
    /** aria-label of the list. */
    label?: string
  }>(),
  { variant: 'outline', label: 'Tech stack' },
)
</script>

<template>
  <ul class="stv-tag-list" :aria-label="label">
    <li v-for="t in tags" :key="t" class="stv-tag-list__item"><StvBadge :label="t" :variant="variant" /></li>
  </ul>
</template>

<style>
.stv-tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.stv-tag-list__item {
  display: flex;
  margin: 0;
  padding: 0;
}
</style>
