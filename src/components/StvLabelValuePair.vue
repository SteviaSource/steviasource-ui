<script setup lang="ts">
import { computed } from 'vue'
import type { RowLayout } from '../types'

/**
 * StvLabelValuePair (FigCraft "Contact Row"): a label / value pair (`<dt>` / `<dd>`) for contact cells and facts.
 * Put rows in a `<dl>`. Inline has a 96 px label column; stacked puts the label above.
 * With `href` the value is an underlined link (external http(s) links open in a new tab).
 */
const props = withDefaults(
  defineProps<{
    label: string
    /** Value text; the default slot replaces it (and the link). */
    value?: string
    /** Makes the value a link. */
    href?: string | null
    layout?: RowLayout
    /** Screen-reader text after an external link, e.g. "(öffnet in neuem Tab)". */
    newTabLabel?: string
  }>(),
  { value: '', href: null, layout: 'inline', newTabLabel: '(opens in a new tab)' },
)

const external = computed(() => !!props.href && /^https?:\/\//.test(props.href))
</script>

<template>
  <div :class="['stv-contact-row', `stv-contact-row--${layout}`]">
    <dt class="stv-contact-row__label text-label-caps">{{ label }}</dt>
    <dd class="stv-contact-row__value text-mono-value">
      <slot>
        <a
          v-if="href"
          class="stv-contact-row__link"
          :href="href"
          :target="external ? '_blank' : undefined"
          :rel="external ? 'noopener noreferrer' : undefined"
        >{{ value }}<span v-if="external" class="stv-visually-hidden"> {{ newTabLabel }}</span></a>
        <template v-else>{{ value }}</template>
      </slot>
    </dd>
  </div>
</template>

<style>
.stv-contact-row {
  margin: 0;
  color: var(--color-ink);
}
.stv-contact-row--inline {
  display: grid;
  grid-template-columns: 96px minmax(0, 1fr);
  align-items: baseline;
}
.stv-contact-row--stacked {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.stv-contact-row__label {
  margin: 0;
  color: var(--color-grey-500);
}
.stv-contact-row__value {
  margin: 0;
  min-width: 0;
  overflow-wrap: anywhere;
}
/* Link: underlined 1 px, 4 px offset; hover 2 px; focus ring on keyboard focus. */
.stv-contact-row__link {
  color: inherit;
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 4px;
  -webkit-tap-highlight-color: transparent;
}
@media (hover: hover) and (pointer: fine) {
  .stv-contact-row__link:hover {
    text-decoration-thickness: 2px;
  }
}
.stv-contact-row__link:focus {
  outline: none;
}
.stv-contact-row__link:focus-visible {
  outline: var(--border-focus) solid var(--color-state-focus);
  outline-offset: var(--border-focus-offset);
}
</style>
