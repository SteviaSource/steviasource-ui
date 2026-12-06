<script setup lang="ts">
/**
 * StvIconTile (FigCraft "Skill Tile"): a --size-tile square (64 px, 56 on mobile) with a 1.5 px paper outline
 * and --radius-tile, label in UI/Tile. On ink. The short label is hidden from screen readers; they read
 * `title` (e.g. "Vue.js" for "Vue"). Renders a `<li>` by default: put tiles in a `<ul>`.
 */
withDefaults(
  defineProps<{
    /** Short visible label, e.g. "Vue". */
    label: string
    /** Full name for screen readers; defaults to the label. */
    title?: string
    as?: 'li' | 'div' | 'span'
  }>(),
  { title: '', as: 'li' },
)
</script>

<template>
  <component :is="as" class="stv-skill-tile text-ui-tile">
    <span aria-hidden="true">{{ label }}</span>
    <span class="stv-visually-hidden">{{ title || label }}</span>
  </component>
</template>

<style>
.stv-skill-tile {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: var(--size-tile);
  height: var(--size-tile);
  margin: 0;
  padding: 0;
  list-style: none;
  border: var(--border-tag) solid var(--color-paper);
  border-radius: var(--radius-tile);
  color: var(--color-paper);
  white-space: nowrap;
}
</style>
