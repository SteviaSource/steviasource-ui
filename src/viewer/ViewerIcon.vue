<script setup lang="ts">
/** Toolbar icons shared by the viewers (internal, not exported). Styled by `.stv-viewer__tool svg`. */
const paths = {
  reset: ['M7.4 4.6a6 6 0 1 0 4.4-.3', 'M7 1.9 9.4 4.4 6.9 6.9'],
  autoRotate: [
    'M10 2.8v8.4M7.4 4.2h5.2',
    'M13.6 10.4c2 .5 3.4 1.3 3.4 2.3 0 1.6-3.1 2.8-7 2.8s-7-1.2-7-2.8c0-1 1.4-1.8 3.4-2.3',
    'M11.2 13.6 13 15.5l-1.9 1.7',
  ],
  fullscreen: ['M3.5 7.5v-4h4M12.5 3.5h4v4M16.5 12.5v4h-4M7.5 16.5h-4v-4'],
  exitFullscreen: ['M7.5 3.5v4h-4M16.5 7.5h-4v-4M12.5 16.5v-4h4M3.5 12.5h4v4'],
}
defineProps<{ name: keyof typeof paths }>()
</script>

<template>
  <svg viewBox="0 0 20 20" aria-hidden="true"><path v-for="d in paths[name]" :key="d" :d="d" /></svg>
</template>
