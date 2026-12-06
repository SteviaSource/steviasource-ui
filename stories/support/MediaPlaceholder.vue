<script setup lang="ts">
/** Placeholder for the project card media slot: an ink block with a centred label and a faint grid. */
withDefaults(defineProps<{ label?: string }>(), { label: 'Media' })
</script>

<template>
  <div class="media-ph">
    <span class="media-ph__label text-label-caps">{{ label }}</span>
  </div>
</template>

<style>
.media-ph {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  background-color: var(--color-ink);
  background-image:
    linear-gradient(var(--color-line-on-ink) 1px, transparent 1px),
    linear-gradient(90deg, var(--color-line-on-ink) 1px, transparent 1px);
  background-size: 40px 40px;
  background-position: center;
}
.media-ph__label {
  padding: 8px 12px;
  background: var(--color-ink);
  color: var(--color-grey-300);
}
</style>
