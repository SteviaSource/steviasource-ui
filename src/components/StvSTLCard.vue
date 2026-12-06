<script setup lang="ts">
import { computed, ref, shallowRef, useId } from 'vue'
import StvGridCell from './StvGridCell.vue'
import StvLink from './StvLink.vue'
import StvBadge from './StvBadge.vue'
import StvSTLViewer from './StvSTLViewer.vue'
import { formatCount, formatMb, formatSize, stvSTLCardLabels } from '../stl/labels'
import type { StvSTLCardLabels, StvSTLStats } from '../types'

/**
 * StvSTLCard (FigCraft "STL Viewer", compact): a 3D model as one grid column, in the StvCard rhythm.
 * Media (260 px, 220 on mobile) is a compact StvSTLViewer with the "3D · STL" badge and only the Fullscreen control;
 * below it the file name and size, the title, a text and the links Open viewer ( + ) and Download ( ↓ ).
 * Without `viewerHref`, Open viewer is a button that opens the model fullscreen.
 * Without `description`, the text is the bounding box and triangle count plus `labels.cardHint`.
 * The media stays draggable, so unlike StvCard the card is not one big link.
 */
const props = withDefaults(
  defineProps<{
    /** URL of the STL file. */
    src: string
    title: string
    /** Card text; generated from the model when empty. */
    description?: string
    fileName?: string
    /** File size in bytes; read from the response when not set. */
    fileSize?: number | null
    /** Target of Open viewer (e.g. a page with the full viewer); without it the button opens fullscreen. */
    viewerHref?: string | null
    /** Target of Download; defaults to `src`. */
    downloadHref?: string | null
    locale?: string
    /** Any built-in string of the card and its viewer; English defaults in `stvSTLCardLabels`. */
    labels?: Partial<StvSTLCardLabels>
  }>(),
  {
    description: '',
    fileName: undefined,
    fileSize: null,
    viewerHref: null,
    downloadHref: null,
    locale: 'en-US',
    labels: () => ({}),
  },
)

const emit = defineEmits<{ load: [stats: StvSTLStats]; error: [error: Error] }>()

const L = computed<StvSTLCardLabels>(() => ({ ...stvSTLCardLabels, ...props.labels }))
const name = computed(() => props.fileName ?? decodeURIComponent((props.src.split(/[?#]/)[0] ?? '').split('/').pop() || 'model.stl'))
const headingId = `stv-stl-card-${useId()}`
const viewer = ref<InstanceType<typeof StvSTLViewer> | null>(null)
const stats = shallowRef<StvSTLStats | null>(null)
const bytes = computed(() => props.fileSize ?? stats.value?.bytes ?? null)

const text = computed(() => {
  if (props.description) return props.description
  if (!stats.value) return L.value.cardHint
  const s = stats.value
  return `${formatSize(s.size, props.locale)}, ${formatCount(s.triangles, props.locale)} ${L.value.triangles}. ${L.value.cardHint}`
})

function onLoad(s: StvSTLStats) {
  stats.value = s
  emit('load', s)
}
</script>

<template>
  <StvGridCell as="article" pad="none" class="stv-stl-card" :aria-labelledby="headingId">
    <div class="stv-stl-card__media">
      <StvSTLViewer
        ref="viewer"
        variant="compact"
        :src="src"
        :file-name="name"
        :file-size="fileSize"
        :download-href="downloadHref"
        :locale="locale"
        :labels="L"
        @load="onLoad"
        @error="emit('error', $event)"
      />
      <StvBadge variant="inverse" class="stv-stl-card__badge" :label="L.badge" />
    </div>
    <div class="stv-stl-card__body">
      <p class="stv-stl-card__meta text-mono-date">
        <span class="stv-stl-card__file">{{ name }}</span>
        <span v-if="bytes">{{ formatMb(bytes, locale) }}</span>
      </p>
      <h3 :id="headingId" class="stv-stl-card__title text-heading-h3">{{ title }}</h3>
      <p class="stv-stl-card__text text-body-m">{{ text }}</p>
    </div>
    <p class="stv-stl-card__foot">
      <StvLink v-if="viewerHref" :href="viewerHref" symbol="+">
        {{ L.openViewer }}<span class="stv-visually-hidden">: {{ title }}</span>
      </StvLink>
      <button v-else type="button" class="stv-marker stv-marker--link stv-marker--paper stv-stl-card__open" @click="viewer?.enterFullscreen()">
        <span class="stv-marker__label">{{ L.openViewer }}<span class="stv-visually-hidden">: {{ title }}</span></span>
        <span class="stv-marker__symbol" aria-hidden="true">( + )</span>
      </button>
      <StvLink :href="downloadHref ?? src" symbol="↓" download>
        {{ L.downloadShort }}<span class="stv-visually-hidden">: {{ name }}</span>
      </StvLink>
    </p>
  </StvGridCell>
</template>

<style>
.stv-cell.stv-stl-card {
  display: flex;
  flex-direction: column;
}
.stv-stl-card__media {
  position: relative;
  height: var(--size-media);
  overflow: hidden;
  background: var(--color-ink);
}
.stv-stl-card__badge.stv-tag {
  position: absolute;
  top: 16px;
  left: 16px;
  z-index: 4;
  pointer-events: none;
}
.stv-stl-card__body {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: var(--space-cell) var(--space-cell) 24px;
}
.stv-stl-card__meta {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 16px;
  margin: 0;
  color: var(--color-grey-500);
}
.stv-stl-card__file {
  min-width: 0;
  overflow-wrap: anywhere;
}
.stv-stl-card__title {
  margin: 0;
  color: var(--color-ink);
  overflow-wrap: anywhere;
}
.stv-stl-card__text {
  margin: 0;
  color: var(--color-body);
}
.stv-stl-card__foot {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 8px 28px;
  margin: auto 0 0;
  padding: 4px var(--space-cell) var(--space-cell);
}
/* Open viewer as a button: the marker link look without a link. */
.stv-stl-card__open {
  margin: 0;
  padding: 0;
  border: 0;
  background: none;
}
</style>
