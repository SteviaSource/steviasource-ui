<script setup lang="ts">
/**
 * Bullet (FigCraft "Bullet"): a list item with the CV's grey ">" marker and Body/M text.
 * Wrapped lines hang under the text, not under the marker. Put it in a `<ul>`.
 */
withDefaults(
  defineProps<{
    /** The sentence; the default slot overrides it. */
    text?: string
  }>(),
  { text: '' },
)
</script>

<template>
  <li class="stv-bullet">
    <span class="stv-bullet__marker text-mono-value" aria-hidden="true">&gt;</span>
    <span class="stv-bullet__text text-body-m"><slot>{{ text }}</slot></span>
  </li>
</template>

<style>
.stv-bullet {
  display: flex;
  align-items: baseline;
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.stv-bullet__marker {
  flex: none;
  color: var(--color-grey-500);
}
.stv-bullet__text {
  min-width: 0;
  color: var(--color-body);
  text-wrap: pretty;
}
</style>
