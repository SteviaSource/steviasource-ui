<script setup lang="ts">
/**
 * StvComment (FigCraft "Skill Group"): a `<dt>` / `<dd>` pair on ink, the group label in Label/Caps grey-300
 * and the items as "// a · b · c" in Mono/Skill paper. Put groups in a `<dl>`.
 */
defineProps<{
  group: string
  items: readonly string[]
}>()
</script>

<template>
  <div class="stv-skill-group">
    <dt class="stv-skill-group__label text-label-caps">{{ group }}</dt>
    <dd class="stv-skill-group__items text-mono-skill"><span aria-hidden="true">// </span>{{ items.join(' · ') }}</dd>
  </div>
</template>

<style>
.stv-skill-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 0;
}
.stv-skill-group__label {
  margin: 0;
  color: var(--color-grey-300);
}
.stv-skill-group__items {
  margin: 0;
  color: var(--color-paper);
}
</style>
