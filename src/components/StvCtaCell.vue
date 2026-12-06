<script lang="ts">
/** Marks the component for StvGrid, which gives it the span that fills the last row. */
export default { __stvFill: true }
</script>

<script setup lang="ts">
import { computed } from 'vue'
import StvGridCell from './StvGridCell.vue'
import StvLink from './StvLink.vue'
import StvButton from './StvButton.vue'
import type { ButtonIcon, LinkSymbol } from '../types'

/**
 * StvCtaCell (FigCraft "Projekte mit 5 / 6 Karten", "Mehr auf GitHub"): the ink call-to-action cell after the last
 * card of a StvGrid. Index and marker at the top, the title (Display/Section) low, the text (Body/M, grey-300) and a
 * primary button below it. The whole cell is one link (the button is a stretched link, `.stv-card-link`): one tab
 * stop, hover wash, press.
 * As the last item of a StvGrid it fills the rest of the last row: StvGrid sets `span` (desktop) and `tabletSpan`
 * (768–1099 px). When the cards fill their rows exactly (`band` / `tabletBand`), it becomes a flat band over the
 * full width: from 1100 px index and title left, the text in the middle, the button right; from 768 to 1099 px the
 * text under the title and the button at the bottom right. Below 768 px it is a full-width cell with a full-width
 * button.
 * `titleLines` puts the title on two lines in a cell (one line in a band).
 */
const props = withDefaults(
  defineProps<{
    /** Index top left, e.g. "07". */
    index?: string
    /** The title; default: `titleLines` joined. */
    title?: string
    /** The title in lines: a line break in a cell, one line in a band. */
    titleLines?: readonly string[]
    text?: string
    /** Button label. */
    buttonLabel?: string
    /** Plain link of the cell (e.g. an external page). */
    href?: string
    /** Location in the app, routed with vue-router; wins over `href`. */
    to?: string
    /** Opens in a new tab (target _blank, rel noopener noreferrer) and says so to screen readers. */
    newTab?: boolean
    /** Screen-reader text after the button label when it opens a new tab. */
    newTabLabel?: string
    /** Marker top right. */
    symbol?: LinkSymbol
    /** Button arrow. */
    icon?: ButtonIcon | null
    /** Heading level of the title. */
    as?: 'h2' | 'h3' | 'h4'
    /** Desktop columns spanned (set by StvGrid). */
    span?: number
    /** Columns spanned from 768 to 1099 px (set by StvGrid). */
    tabletSpan?: number
    /** Flat band over the full width from 1100 px (set by StvGrid). */
    band?: boolean
    /** Flat band from 768 to 1099 px (set by StvGrid). */
    tabletBand?: boolean
  }>(),
  {
    index: '',
    title: undefined,
    titleLines: undefined,
    text: '',
    buttonLabel: 'Open',
    href: undefined,
    to: undefined,
    newTab: false,
    newTabLabel: '(opens in a new tab)',
    symbol: '↗',
    icon: '↗',
    as: 'h3',
    span: 1,
    tabletSpan: undefined,
    band: false,
    tabletBand: false,
  },
)

const lines = computed(() => (props.titleLines?.length ? props.titleLines : [props.title ?? '']))
const style = computed(() => ({ '--stv-cta-span': props.span, '--stv-cta-span-tablet': props.tabletSpan ?? props.span }))
</script>

<template>
  <StvGridCell
    tone="ink"
    :class="['stv-cta-cell', 'stv-card-link', { 'stv-cta-cell--band': band, 'stv-cta-cell--band-tablet': tabletBand }]"
    :style="style"
  >
    <div class="stv-cta-cell__head">
      <p class="stv-cta-cell__top">
        <span class="stv-cta-cell__index text-mono-date">{{ index }}</span>
        <StvLink :symbol="symbol" tone="ink" />
      </p>
      <component :is="as" class="stv-cta-cell__title text-display-section">
        <template v-for="(line, i) in lines" :key="i"><br v-if="i > 0" class="stv-cta-cell__br" />{{ i < lines.length - 1 ? `${line} ` : line }}</template>
      </component>
    </div>
    <p v-if="text" class="stv-cta-cell__text text-body-m">{{ text }}</p>
    <div class="stv-cta-cell__btn">
      <StvButton
        :icon="icon"
        :href="href"
        :to="to"
        variant="primary"
        tone="ink"
        :target="newTab ? '_blank' : undefined"
        :rel="newTab ? 'noopener noreferrer' : undefined"
        class="stv-card-link__target"
      >
        {{ buttonLabel }}<span v-if="newTab" class="stv-visually-hidden"> {{ newTabLabel }}</span>
      </StvButton>
    </div>
  </StvGridCell>
</template>

<style>
.stv-cell.stv-cta-cell {
  grid-column: span var(--stv-cta-span, 1);
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.stv-cta-cell :focus-visible {
  outline-color: var(--color-state-focus-on-ink);
}
.stv-cta-cell__head {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}
.stv-cta-cell__top {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 16px;
  margin: 0 0 auto;
}
.stv-cta-cell__index {
  color: var(--color-grey-300);
}
.stv-cta-cell__title {
  margin: 0;
  padding-top: 24px;
}
.stv-cta-cell__text {
  max-width: 440px;
  margin: 0;
  color: var(--color-grey-300);
}
.stv-cta-cell__btn {
  padding-top: 8px;
}

/* Band from 1100 px: index and title left, the text in the middle, the button right. */
@media (min-width: 1100px) {
  .stv-cell.stv-cta-cell--band {
    display: grid;
    grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr) auto;
    align-items: center;
    gap: 16px 48px;
  }
  .stv-cta-cell--band .stv-cta-cell__head {
    gap: 14px;
  }
  .stv-cta-cell--band .stv-cta-cell__top {
    justify-content: flex-start;
    margin-bottom: 0;
  }
  .stv-cta-cell--band .stv-cta-cell__title {
    padding-top: 0;
    white-space: nowrap;
  }
  .stv-cta-cell--band .stv-cta-cell__br {
    display: none;
  }
  .stv-cta-cell--band .stv-cta-cell__btn {
    padding-top: 0;
  }
}

/* 768 to 1099 px: the span of the tablet columns; as a band the text under the title, the button bottom right. */
@media (min-width: 768px) and (max-width: 1099.98px) {
  .stv-cell.stv-cta-cell {
    grid-column: span var(--stv-cta-span-tablet, 1);
  }
  .stv-cell.stv-cta-cell--band-tablet {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: end;
    gap: 16px 48px;
  }
  .stv-cta-cell--band-tablet .stv-cta-cell__top {
    justify-content: flex-start;
    margin-bottom: 0;
  }
  .stv-cta-cell--band-tablet .stv-cta-cell__title {
    padding-top: 0;
  }
  .stv-cta-cell--band-tablet .stv-cta-cell__btn {
    grid-column: 2;
    grid-row: 1 / span 2;
    padding-top: 0;
  }
}

@media (max-width: 767.98px) {
  .stv-cell.stv-cta-cell {
    grid-column: 1 / -1;
  }
  .stv-cta-cell__head {
    gap: 24px;
  }
  .stv-cta-cell__btn .stv-button {
    display: flex;
    width: 100%;
  }
}
</style>
