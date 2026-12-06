<script setup lang="ts">
/**
 * StvPhoneFrame (FigCraft "Phone Frame"): a phone screenshot with --radius-phone (22 px, 19 on mobile) and a
 * 1.5 px line-on-ink outline, on ink. It fills the width of its parent and keeps the phone ratio
 * (824 × 1830 by default); the image is cropped to it.
 */
withDefaults(
  defineProps<{
    src: string
    /** What the screen shows; '' marks a decorative image. */
    alt: string
    /** Intrinsic size of the screenshot (sets the frame ratio and avoids layout shift). */
    width?: number
    height?: number
    loading?: 'lazy' | 'eager'
  }>(),
  { width: 824, height: 1830, loading: 'lazy' },
)
</script>

<template>
  <div class="stv-phone" :style="{ aspectRatio: `${width} / ${height}` }">
    <img class="stv-phone__img" :src="src" :alt="alt" :width="width" :height="height" :loading="loading" decoding="async" />
  </div>
</template>

<style>
.stv-phone {
  box-sizing: border-box;
  width: 100%;
  overflow: hidden;
  border-radius: var(--radius-phone);
  outline: var(--border-tag) solid var(--color-line-on-ink);
  background: var(--color-ink);
}
.stv-phone__img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
}
</style>
