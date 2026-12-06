<script setup lang="ts">
import { computed } from 'vue'
import StvHeader from './StvHeader.vue'
import StvGrid from './StvGrid.vue'
import { vStvReveal } from '../reveal'

/**
 * StvSection: one section of a page. A `<section>` in the page container (`.stv-container`) with
 * --space-section above it, a StvHeader (index, title, meta) and, --space-head below it, a StvGrid holding the
 * default slot. The section is labelled by its heading (`headingId`, default "<id>-title"). With `reveal` (on by
 * default) the header and the sheet's items rise into view once as they scroll in (vStvReveal, stvSheetItems).
 * `grid: false` puts the slot straight under the header.
 */
const props = withDefaults(
  defineProps<{
    /** id of the section (the anchor, e.g. "projects"). */
    id: string
    /** StvHeader: 1 or "01" renders "( 01 )". */
    index: number | string
    title: string
    meta?: string
    /** Shorter meta below 768 px. */
    metaMobile?: string
    /** id of the heading; default "<id>-title". */
    headingId?: string
    /** Heading level of the title. */
    as?: 'h1' | 'h2' | 'h3' | 'h4'
    /** Put the slot in a StvGrid (default) or straight under the header. */
    grid?: boolean
    /** StvGrid: desktop columns. */
    columns?: number
    /** StvGrid: columns from 768 to 1099 px. */
    tabletColumns?: number
    /** Class of the StvGrid (for a layout of its own, e.g. grid areas). */
    gridClass?: string | string[] | Record<string, boolean>
    /** Scroll reveal of the header and the sheet's items. */
    reveal?: boolean
  }>(),
  {
    meta: '',
    metaMobile: '',
    headingId: undefined,
    as: 'h2',
    grid: true,
    columns: 3,
    tabletColumns: undefined,
    gridClass: undefined,
    reveal: true,
  },
)

const titleId = computed(() => props.headingId ?? `${props.id}-title`)
</script>

<template>
  <section :id="id" class="stv-section stv-container" :aria-labelledby="titleId">
    <StvHeader
      v-if="reveal"
      v-stv-reveal
      :id="titleId"
      :index="index"
      :title="title"
      :meta="meta"
      :meta-mobile="metaMobile"
      :as="as"
    />
    <StvHeader v-else :id="titleId" :index="index" :title="title" :meta="meta" :meta-mobile="metaMobile" :as="as" />
    <StvGrid v-if="grid" :class="gridClass" :columns="columns" :tablet-columns="tabletColumns" :reveal="reveal">
      <slot />
    </StvGrid>
    <slot v-else />
  </section>
</template>

<style>
.stv-section {
  padding-top: var(--space-section);
}
.stv-section > .stv-section-header {
  margin-bottom: var(--space-head);
}
</style>
