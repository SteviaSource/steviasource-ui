<script setup lang="ts">
import { computed } from 'vue'
import type { EntryLayout } from '../types'

/**
 * StvTimelineEntry (FigCraft "Experience Entry"): one job in the timeline. Put it straight into a
 * 3-column StvGrid. Row (desktop): a date cell (period in Heading/H3 and dates) in the first column and a
 * content cell spanning the other two, on the sheet's columns (subgrid), so the sheet line runs between them.
 * Stacked (below 768 px, or `layout="stacked"`): one cell with period and dates on one line.
 * Content: company · place, role (Body/Strong), the `bullets` slot (StvBullet, rendered in a `<ul>`)
 * and the `tags` slot (StvBadgeList).
 */
const props = withDefaults(
  defineProps<{
    /** Big period in the date cell, e.g. "2026 — Now". */
    period: string
    /** Exact dates, e.g. "Feb 2026 — Present". */
    dates: string
    company: string
    place?: string
    role: string
    /** auto: row on desktop, stacked below 768 px. */
    layout?: EntryLayout
    /** Heading level of the period; the role is one level lower. */
    level?: 2 | 3 | 4 | 5
  }>(),
  { place: '', layout: 'auto', level: 3 },
)

defineSlots<{
  /** StvBullet elements; they are wrapped in a `<ul>`. */
  bullets?: () => unknown
  /** Tech stack, e.g. a StvBadgeList. */
  tags?: () => unknown
}>()

const periodTag = computed(() => `h${props.level}`)
const roleTag = computed(() => `h${props.level + 1}`)
</script>

<template>
  <article :class="['stv-exp', `stv-exp--${layout}`]">
    <header class="stv-exp__date">
      <component :is="periodTag" class="stv-exp__period text-heading-h3">{{ period }}</component>
      <p class="stv-exp__dates text-mono-date">{{ dates }}</p>
    </header>
    <div class="stv-exp__content">
      <p class="stv-exp__company">
        <span class="text-heading-cell">{{ company }}</span>
        <template v-if="place">
          <span class="stv-exp__grey text-heading-cell" aria-hidden="true">·</span>
          <span class="stv-visually-hidden">,</span>
          <span class="stv-exp__grey text-ui-nav">{{ place }}</span>
        </template>
      </p>
      <component :is="roleTag" class="stv-exp__role text-body-strong">{{ role }}</component>
      <ul v-if="$slots.bullets" class="stv-exp__bullets"><slot name="bullets" /></ul>
      <div v-if="$slots.tags" class="stv-exp__tags"><slot name="tags" /></div>
    </div>
  </article>
</template>

<style>
/* Row: the entry takes a whole sheet row and reuses the sheet's columns, so the gap is the grid line. */
.stv-exp {
  grid-column: 1 / -1;
  display: grid;
  grid-template-columns: subgrid;
  gap: var(--size-line);
  margin: 0;
  color: var(--color-ink);
}
@supports not (grid-template-columns: subgrid) {
  .stv-exp {
    grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
  }
}
.stv-exp__date,
.stv-exp__content {
  min-width: 0;
  padding: var(--space-cell-lg);
  background: var(--color-paper);
}
.stv-exp__date {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.stv-exp__content {
  grid-column: 2 / -1;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.stv-exp__period,
.stv-exp__dates,
.stv-exp__company,
.stv-exp__role {
  margin: 0;
}
.stv-exp__dates,
.stv-exp__grey {
  color: var(--color-grey-500);
}
.stv-exp__company {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 10px;
}
.stv-exp__bullets {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-width: 680px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.stv-exp__tags {
  padding-top: 6px;
}

/* Stacked: one cell, period and dates on one line. */
.stv-exp--stacked {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: var(--space-cell);
  background: var(--color-paper);
}
.stv-exp--stacked .stv-exp__date,
.stv-exp--stacked .stv-exp__content {
  padding: 0;
}
.stv-exp--stacked .stv-exp__date {
  flex-direction: row;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: baseline;
  gap: 4px 16px;
}
.stv-exp--stacked .stv-exp__content {
  gap: 12px;
}
.stv-exp--stacked .stv-exp__tags {
  padding-top: 4px;
}
@media (max-width: 767.98px) {
  .stv-exp--auto {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: var(--space-cell);
    background: var(--color-paper);
  }
  .stv-exp--auto .stv-exp__date,
  .stv-exp--auto .stv-exp__content {
    padding: 0;
  }
  .stv-exp--auto .stv-exp__date {
    flex-direction: row;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: baseline;
    gap: 4px 16px;
  }
  .stv-exp--auto .stv-exp__content {
    gap: 12px;
  }
  .stv-exp--auto .stv-exp__tags {
    padding-top: 4px;
  }
}
</style>
