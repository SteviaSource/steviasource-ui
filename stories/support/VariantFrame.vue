<script setup lang="ts">
/**
 * One variant on an "All states" board: a Label/Caps caption above a frame. `width` caps the frame
 * (390 = a phone with its 16 px gutters), `tone` paints it (grey = the FigCraft variant-set background).
 */
withDefaults(defineProps<{ label: string; width?: number; tone?: 'none' | 'paper' | 'ink' | 'grey'; minHeight?: number }>(), {
  width: undefined,
  tone: 'none',
  minHeight: undefined,
})
</script>

<template>
  <figure class="vf">
    <figcaption class="vf__label text-label-caps">{{ label }}</figcaption>
    <div
      :class="['vf__frame', `vf__frame--${tone}`]"
      :style="{ maxWidth: width ? `${width}px` : undefined, minHeight: minHeight ? `${minHeight}px` : undefined }"
    >
      <slot />
    </div>
  </figure>
</template>

<style>
.vf {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
  margin: 0;
}
.vf__label {
  color: var(--color-grey-500);
}
.vf__frame {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
}
.vf__frame--paper {
  background: var(--color-paper);
  outline: 1px solid var(--color-grey-200);
}
.vf__frame--ink {
  background: var(--color-ink);
  color: var(--color-paper);
}
.vf__frame--grey {
  background: #e6e6e6;
}
/* Several frames side by side, wrapping on narrow canvases. */
.vf-row {
  display: flex;
  flex-wrap: wrap;
  gap: 40px;
  align-items: flex-start;
}
.vf-row > .vf {
  flex: 1 1 300px;
}
.vf-pad {
  padding: 24px;
}
.vf-pad-ink {
  padding: 32px;
  background: var(--color-ink);
}
</style>
