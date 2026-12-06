<script setup lang="ts">
/**
 * StvProcess: numbered steps (StvProcessStep) in a row with → between them; below 1100 px one under the other with
 * ↓ between them. An `<ol>`, so the order is read; the arrows are decoration.
 */
</script>

<template>
  <ol class="stv-process">
    <slot />
  </ol>
</template>

<style>
.stv-process {
  --_arrow-gap: 42px; /* 16 + the 10 px arrow + 16 */
  display: flex;
  gap: var(--_arrow-gap);
  margin: 0;
  padding: 0;
  list-style: none;
}
.stv-process > .stv-process-step + .stv-process-step::before {
  content: '→' / '';
  position: absolute;
  top: calc(-1 * var(--size-line));
  left: calc(-1 * var(--_arrow-gap) - var(--size-line));
  width: var(--_arrow-gap);
  text-align: center;
  font-family: var(--font-mono);
  font-size: 15px;
  line-height: 24px;
  color: var(--color-grey-500);
}
/* Five boxes in a row get too narrow: one under the other, ↓ between them. */
@media (max-width: 1099.98px) {
  .stv-process {
    --_arrow-gap: 48px; /* 12 + the 24 px arrow line + 12 */
    flex-direction: column;
  }
  .stv-process > .stv-process-step + .stv-process-step::before {
    content: '↓' / '';
    top: calc(-1 * var(--_arrow-gap) + 12px - var(--size-line));
    left: calc(-1 * var(--size-line));
    width: calc(100% + 2 * var(--size-line));
  }
}
</style>
