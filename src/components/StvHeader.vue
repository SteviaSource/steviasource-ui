<script setup lang="ts">
import { computed } from 'vue'

/**
 * StvHeader (FigCraft "Section Header V2", Breakpoint Desktop / Mobile).
 * Opens every page section: ( index ) and title on the left, an optional meta line on the right.
 * Desktop is one row; below 768 px the title moves under index and meta, and `metaMobile` (when set)
 * replaces `meta`. `id` goes on the heading, so the section can use aria-labelledby. Not interactive.
 */
const props = withDefaults(
  defineProps<{
    /** 1 or "01" renders "( 01 )"; any other text is shown as it is. */
    index: number | string
    title: string
    /** Optional meta line; empty hides it. */
    meta?: string
    /** Shorter meta shown below 768 px instead of `meta`; empty = `meta` on mobile too. */
    metaMobile?: string
    /** id of the heading (for aria-labelledby on the section). */
    id?: string
    /** Heading level of the title. */
    as?: 'h1' | 'h2' | 'h3' | 'h4'
  }>(),
  { meta: '', metaMobile: '', id: undefined, as: 'h2' },
)

const indexText = computed(() => {
  const raw = String(props.index).trim()
  return /^\d+$/.test(raw) ? `( ${raw.padStart(2, '0')} )` : raw
})
</script>

<template>
  <header class="stv-section-header">
    <span class="stv-section-header__index text-mono-index">{{ indexText }}</span>
    <component :is="as" :id="id" class="stv-section-header__title text-display-section">{{ title }}</component>
    <span
      v-if="meta"
      :class="['stv-section-header__meta', 'text-ui-nav', { 'stv-section-header__meta--desktop': metaMobile }]"
    >{{ meta }}</span>
    <span
      v-if="metaMobile"
      class="stv-section-header__meta stv-section-header__meta--mobile text-ui-nav"
    >{{ metaMobile }}</span>
  </header>
</template>

<style>
/* Desktop: [index  title ........ meta] on one baseline. */
.stv-section-header {
  display: grid;
  grid-template-columns: auto 1fr auto;
  grid-template-areas: 'index title meta';
  column-gap: 20px;
  align-items: baseline;
  color: var(--color-ink);
}
.stv-section-header__index {
  grid-area: index;
  color: var(--color-grey-500);
  white-space: pre;
}
.stv-section-header__title {
  grid-area: title;
  margin: 0;
  min-width: 0;
}
.stv-section-header__meta {
  grid-area: meta;
  color: var(--color-grey-500);
  text-align: right;
}

.stv-section-header__meta--mobile {
  display: none;
}

/* Mobile: [index .... meta] above, title below, 10 px apart; metaMobile replaces meta. */
@media (max-width: 767.98px) {
  .stv-section-header__meta--desktop {
    display: none;
  }
  .stv-section-header__meta--mobile {
    display: inline;
  }
  .stv-section-header {
    grid-template-columns: 1fr auto;
    grid-template-areas: 'index meta' 'title title';
    row-gap: 10px;
  }
}
</style>
