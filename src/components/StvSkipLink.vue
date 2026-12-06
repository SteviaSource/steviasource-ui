<script setup lang="ts">
/**
 * StvSkipLink: the first link of a page, "Skip to content". Hidden above the page until it gets keyboard focus,
 * then an ink label top left. Activating it moves focus to the element with id `target` (give it tabindex="-1")
 * without going through the URL, so a router does not see a hash change.
 */
const props = withDefaults(
  defineProps<{
    /** id of the main content. */
    target?: string
    label?: string
  }>(),
  { target: 'main', label: 'Skip to content' },
)

function skip() {
  document.getElementById(props.target)?.focus()
}
</script>

<template>
  <a class="stv-skip-link" :href="`#${target}`" @click.prevent="skip">{{ label }}</a>
</template>

<style>
.stv-skip-link {
  position: absolute;
  left: var(--space-gutter);
  top: -100px;
  z-index: 100;
  padding: 12px 16px;
  background: var(--color-ink);
  color: var(--color-paper);
  font: 700 13px/16px var(--font-mono);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  text-decoration: none;
}
.stv-skip-link:focus {
  top: 12px;
}
.stv-skip-link:focus-visible {
  outline: var(--border-focus) solid var(--color-state-focus);
  outline-offset: var(--border-focus-offset);
}
</style>
