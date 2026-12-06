<script setup lang="ts">
import { computed } from 'vue'
import StvGridCell from './StvGridCell.vue'
import StvLink from './StvLink.vue'
import StvBadge from './StvBadge.vue'

/**
 * StvCard (FigCraft "Project Card"): one project tile in a StvGrid.
 * A StvGridCell (pad none) with media on ink at the top, index and year, title, description and tags,
 * and the links pinned to the bottom so the cards of one row line up.
 * `disabled` shows a project that is not ready yet: no links, nothing focusable, dimmed media
 * and the `disabledText` ("Coming soon") in place of the links and as a pill on the media.
 * `censored` shows a project that can't be shown yet: it implies disabled, the media is solid ink with the badge,
 * index, year, title and description become ink redaction bars and only the tags stay.
 * With links, the whole card opens the first one (stretched link, `.stv-card-link` in utilities.css): a click
 * anywhere on the card follows it, the link stays the only tab stop for it, and the second link keeps working on
 * its own. Hover washes the card, a press scales it to --scale-press-card. Disabled and censored cards never do. The real content is not
 * rendered at all (not in the DOM, not in the accessibility tree); the article is labelled by `censoredLabel`.
 */
const props = withDefaults(
  defineProps<{
    /** Index shown top left of the body, e.g. "01". Also used for the heading id. */
    index: string
    year: string
    title: string
    description: string
    /** Label of the first link (to the case study, on the site). */
    link1?: string
    /** Target of the first link; no link without it. */
    link1Href?: string | null
    /** Location in the app for the first link, routed with vue-router (plain href without it); wins over `link1Href`. */
    link1To?: string | null
    /** Label of the second link (to the code, external). */
    link2?: string
    /** Target of the second link, opens in a new tab; no link without it. */
    link2Href?: string | null
    /** Not ready yet: no links, no hover, not focusable; shows `disabledText`. */
    disabled?: boolean
    /** Text shown instead of the links and on the media when disabled. */
    disabledText?: string
    /** Can't be shown yet: implies `disabled`; content replaced by redaction bars and not rendered, tags stay. */
    censored?: boolean
    /** aria-label of the article when censored, e.g. "Projekt in Arbeit, demnächst verfügbar". */
    censoredLabel?: string
    /** Screen-reader text after the second link, e.g. "(öffnet in neuem Tab)". */
    newTabLabel?: string
  }>(),
  {
    link1: 'Case study',
    link1Href: null,
    link1To: null,
    link2: 'Code',
    link2Href: null,
    disabled: false,
    disabledText: 'Coming soon',
    censored: false,
    censoredLabel: 'Project in progress, coming soon',
    newTabLabel: '(opens in a new tab)',
  },
)

defineSlots<{
  /** Project image or illustration, on ink, 260 px high (220 on mobile), cropped. */
  media?: () => unknown
  /** Tech stack, e.g. a row of StvBadge (outline). */
  tags?: () => unknown
}>()

const headingId = computed(() => `project-${props.index}`)
const isDisabled = computed(() => props.disabled || props.censored)
const firstTarget = computed(() => props.link1To || props.link1Href)
const hasLinks = computed(() => !isDisabled.value && (!!firstTarget.value || !!props.link2Href))
/** The whole card opens the first link (the case study), or the second when there is no first. */
const primary = computed(() => (!hasLinks.value ? 0 : firstTarget.value ? 1 : 2))
/** Description redaction bars, widths as in the design (Body/M line rhythm). */
const textBars = [100, 94, 58]
</script>

<template>
  <StvGridCell
    as="article"
    pad="none"
    :class="['stv-project-card', { 'is-disabled': isDisabled, 'is-censored': censored, 'stv-card-link': primary > 0 }]"
    :aria-labelledby="censored ? undefined : headingId"
    :aria-label="censored ? censoredLabel : undefined"
    :aria-disabled="isDisabled ? 'true' : undefined"
  >
    <div class="stv-project-card__media">
      <div v-if="!censored" class="stv-project-card__media-inner" :inert="disabled || undefined"><slot name="media" /></div>
      <StvBadge v-if="isDisabled" variant="inverse" class="stv-project-card__badge" :label="disabledText" />
    </div>
    <div v-if="censored" class="stv-project-card__body">
      <div class="stv-project-card__meta stv-project-card__redacted" aria-hidden="true">
        <span class="stv-project-card__bar stv-project-card__bar--index" />
        <span class="stv-project-card__bar stv-project-card__bar--year" />
      </div>
      <div class="stv-project-card__redacted stv-project-card__redacted--title" aria-hidden="true">
        <span class="stv-project-card__bar stv-project-card__bar--title" />
      </div>
      <div class="stv-project-card__redacted stv-project-card__redacted--text" aria-hidden="true">
        <span v-for="w in textBars" :key="w" class="stv-project-card__line">
          <span class="stv-project-card__bar stv-project-card__bar--text" :style="{ width: `${w}%` }" />
        </span>
      </div>
      <div v-if="$slots.tags" class="stv-project-card__tags"><slot name="tags" /></div>
    </div>
    <div v-else class="stv-project-card__body">
      <p class="stv-project-card__meta text-mono-date">
        <span>{{ index }}</span>
        <span>{{ year }}</span>
      </p>
      <h3 :id="headingId" class="stv-project-card__title text-heading-h3">{{ title }}</h3>
      <p class="stv-project-card__text text-body-m">{{ description }}</p>
      <div v-if="$slots.tags" class="stv-project-card__tags"><slot name="tags" /></div>
    </div>
    <p v-if="isDisabled" class="stv-project-card__foot stv-project-card__soon">
      <span class="text-ui-link">{{ disabledText }}</span>
      <StvLink symbol="○" class="stv-project-card__soon-marker" />
    </p>
    <p v-else-if="hasLinks" class="stv-project-card__foot stv-project-card__links">
      <StvLink v-if="link1To || link1Href" :href="link1Href ?? undefined" :to="link1To ?? undefined" symbol="+" :class="{ 'stv-card-link__target': primary === 1 }">
        {{ link1 }}<span class="stv-project-card__sr">: {{ title }}</span>
      </StvLink>
      <StvLink
        v-if="link2Href"
        :href="link2Href"
        symbol="↗"
        target="_blank"
        rel="noopener noreferrer"
        :class="{ 'stv-card-link__target': primary === 2 }"
      >
        {{ link2 }}<span class="stv-project-card__sr">: {{ title }} {{ newTabLabel }}</span>
      </StvLink>
    </p>
  </StvGridCell>
</template>

<style>
.stv-cell.stv-project-card {
  display: flex;
  flex-direction: column;
}
.stv-project-card__media {
  position: relative;
  height: var(--size-media);
  overflow: hidden;
  container-type: inline-size;
  background: var(--color-ink);
  color: var(--color-paper);
}
.stv-project-card__media-inner {
  height: 100%;
}
.stv-project-card__body {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: var(--space-cell) var(--space-cell) 24px;
}
.stv-project-card__meta {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 16px;
  margin: 0;
  color: var(--color-grey-500);
}
.stv-project-card__title {
  margin: 0;
  color: var(--color-ink);
  overflow-wrap: anywhere;
}
.stv-project-card__text {
  margin: 0;
  color: var(--color-body);
}
.stv-project-card__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
/* Links row (or the disabled text) at the bottom of the cell: cards in one row line up. */
.stv-project-card__foot {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 8px 28px;
  margin: auto 0 0;
  padding: 4px var(--space-cell) var(--space-cell);
}
.stv-project-card__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}

/* Disabled: "COMING SOON ( ○ )" in grey, dimmed media, disabled colours, nothing interactive. */
.stv-project-card__soon {
  gap: 8px;
  color: var(--color-state-disabled-text);
  min-width: 0;
}
.stv-project-card__soon .text-ui-link {
  min-width: 0;
  overflow-wrap: anywhere;
}
/* Same size as the marker in a link, so the row lines up with the links of the cards next to it. */
.stv-project-card__soon-marker.stv-marker {
  font-size: 13px;
  line-height: 16px;
}
.stv-project-card__badge.stv-tag {
  position: absolute;
  top: 16px;
  left: 16px;
  max-width: calc(100% - 32px);
  white-space: normal;
  overflow-wrap: anywhere;
}
.stv-project-card.is-disabled .stv-project-card__media-inner {
  filter: grayscale(1);
  opacity: 0.4;
}
.stv-project-card.is-disabled .stv-project-card__title,
.stv-project-card.is-disabled .stv-project-card__text {
  color: var(--color-state-disabled-text);
}
.stv-project-card.is-disabled:not(.is-censored) .stv-project-card__tags .stv-tag--outline {
  border-color: var(--color-state-disabled);
  color: var(--color-state-disabled-text);
}
.stv-project-card.is-disabled .stv-project-card__body {
  pointer-events: none;
}

/* Censored: content replaced by square ink redaction bars; the tags stay ink and readable.
   Each bar sits centred in the line box of the text style it replaces (Mono/Date 20, H3, Body/M). */
.stv-project-card__redacted {
  display: flex;
}
.stv-project-card__meta.stv-project-card__redacted {
  align-items: center;
  height: 20px;
}
.stv-project-card__redacted--title {
  align-items: center;
  height: var(--type-h3-lh);
}
.stv-project-card__redacted--text {
  flex-direction: column;
}
.stv-project-card__line {
  display: flex;
  align-items: center;
  height: var(--type-body-m-lh);
}
.stv-project-card__bar {
  display: block;
  flex: none;
  height: 10px;
  background: var(--color-ink);
}
.stv-project-card__bar--index {
  width: 18px;
}
.stv-project-card__bar--year {
  width: 34px;
}
.stv-project-card__bar--title {
  width: 62%;
  height: 22px;
}
.stv-project-card__bar--text {
  height: 13px;
}
</style>
