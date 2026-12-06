<script setup lang="ts">
import { computed } from 'vue'
import StvBadgeList from './StvBadgeList.vue'

/**
 * StvPageTitle: the header of a project page. The name in Display/Name, shrunk to the container width when it is
 * long (sized by its number of characters: Hack glyphs are 0.602 em wide), then the tags (StvBadgeList) on the left
 * and the kind of project (Display/Section) on the right, which wrap under each other when they meet; below 768 px
 * the kind comes first.
 * `lines` breaks the name into lines: below 768 px only (`linesAt: 'mobile'`, the name then takes Display/Section)
 * or on every width (`'always'`, sized by its longest line). `kindOnMobile: false` leaves the kind out below 768 px.
 */
const props = withDefaults(
  defineProps<{
    /** The name; default: the `lines` joined with spaces. */
    title?: string
    /** The name in lines (e.g. ["Der", "Zeitungsjunge"]). */
    lines?: readonly string[]
    /** Where `lines` break: below 768 px only, or on every width. */
    linesAt?: 'mobile' | 'always'
    /** id of the heading (for aria-labelledby). */
    id?: string
    /** Heading level. */
    as?: 'h1' | 'h2'
    /** Tech stack shown as badges. */
    tags?: readonly string[]
    /** aria-label of the badge list; default StvBadgeList's. */
    tagsLabel?: string
    /** Kind of project, e.g. "Android app"; empty hides it. */
    kind?: string
    /** Show the kind below 768 px too. */
    kindOnMobile?: boolean
  }>(),
  {
    title: undefined,
    lines: undefined,
    linesAt: 'mobile',
    id: undefined,
    as: 'h1',
    tags: () => [],
    tagsLabel: undefined,
    kind: '',
    kindOnMobile: true,
  },
)

const name = computed(() => props.title ?? (props.lines ?? []).join(' '))
const chars = computed(() =>
  props.lines?.length && props.linesAt === 'always' ? Math.max(...props.lines.map((l) => l.length)) : name.value.length,
)
const badgeAttrs = computed(() => (props.tagsLabel ? { label: props.tagsLabel } : {}))
</script>

<template>
  <header class="stv-page-title">
    <component
      :is="as"
      :id="id"
      :class="[
        'stv-page-title__name',
        'text-display-name',
        { 'stv-page-title__name--lines': lines?.length, 'stv-page-title__name--lines-always': lines?.length && linesAt === 'always' },
      ]"
      :style="{ '--chars': chars }"
    >
      <template v-if="lines?.length">
        <template v-for="(line, i) in lines" :key="i">{{ i > 0 ? ' ' : '' }}<span class="stv-page-title__line">{{ line }}</span></template>
      </template>
      <template v-else>{{ name }}</template>
    </component>
    <div v-if="tags.length || kind" class="stv-page-title__sub">
      <StvBadgeList v-if="tags.length" :tags="tags" class="stv-page-title__tags" v-bind="badgeAttrs" />
      <p v-if="kind" :class="['stv-page-title__kind', 'text-display-section', { 'stv-page-title__kind--wide': !kindOnMobile }]">{{ kind }}</p>
    </div>
  </header>
</template>

<style>
.stv-page-title {
  /* Width of the page container with its gutters (the whole viewport below 768 px). */
  --_page: calc(var(--size-container) + 2 * var(--space-gutter));
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 18px 0 44px;
}
.stv-page-title .stv-page-title__name {
  margin: 0;
  font-size: min(var(--type-name), calc((min(100vw, var(--_page)) - 2 * var(--space-gutter)) / (var(--chars) * 0.602)));
  line-height: 1;
  overflow-wrap: anywhere;
}
.stv-page-title__line {
  white-space: nowrap;
}
.stv-page-title__name--lines-always .stv-page-title__line {
  display: block;
}
.stv-page-title__sub {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 16px 32px;
}
.stv-page-title__tags {
  padding-bottom: 14px;
}
.stv-page-title__kind {
  margin: 0;
}

@media (max-width: 767.98px) {
  .stv-page-title {
    --_page: 100vw;
    gap: 16px;
    padding: 4px 0 24px;
  }
  .stv-page-title__sub {
    flex-direction: column-reverse;
    align-items: flex-start;
  }
  .stv-page-title__tags {
    padding-bottom: 0;
  }
  /* Lines: Display/Section, one line per entry. */
  .stv-page-title .stv-page-title__name--lines {
    font-size: var(--type-section);
    line-height: var(--type-section-lh);
  }
  .stv-page-title__name--lines .stv-page-title__line {
    display: block;
  }
  .stv-page-title__kind--wide {
    display: none;
  }
}
</style>
