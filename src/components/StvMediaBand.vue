<script setup lang="ts">
import { computed } from 'vue'
import type { StvMediaBandImage } from '../types'

/**
 * StvMediaBand: a full-width ink band on a StvGrid sheet with a heading (Heading/Cell, paper), an optional note
 * (Body/S, grey-300) and images with captions (Label/Caps, grey-300), lazily loaded.
 * - `layout="screens"`: 16:10 screenshots, cropped from the top left, three in a row (two below 1100 px, one below
 *   768 px), outlined with --color-line-on-ink.
 * - `layout="pages"`: whole pages of different ratios (`kind` page or phone) at one height: the columns follow the
 *   width / height ratio of each image, so nothing is cropped. All in one row; below 1100 px the pages left and the
 *   phone pages right.
 * The default slot replaces the image list (other media in the same band).
 */
const props = withDefaults(
  defineProps<{
    title: string
    /** Note next to the heading; empty hides it. */
    note?: string
    /** id of the heading (the band is labelled by it). */
    headingId?: string
    images?: readonly StvMediaBandImage[]
    layout?: 'screens' | 'pages'
    /** Heading level. */
    as?: 'h2' | 'h3'
  }>(),
  { note: '', headingId: undefined, images: () => [], layout: 'screens', as: 'h2' },
)

const ratio = (img: StvMediaBandImage) => (img.width / img.height).toFixed(4)
/** pages: one column per image in one row (wide), and one per kind (pages, then phones) below 1100 px (narrow). */
const columns = computed(() => {
  if (props.layout !== 'pages') return undefined
  const page = props.images.find((i) => (i.kind ?? 'page') === 'page')
  const phone = props.images.find((i) => i.kind === 'phone')
  return {
    '--stv-band-wide': props.images.map((i) => `${ratio(i)}fr`).join(' '),
    '--stv-band-narrow': [page, phone].filter((i) => !!i).map((i) => `${ratio(i!)}fr`).join(' '),
  }
})
</script>

<template>
  <section class="stv-media-band" :aria-labelledby="headingId">
    <div class="stv-media-band__head">
      <component :is="as" :id="headingId" class="stv-media-band__title text-heading-cell">{{ title }}</component>
      <p v-if="note" class="stv-media-band__note text-body-s">{{ note }}</p>
    </div>
    <slot>
      <ul :class="['stv-media-band__list', `stv-media-band__list--${layout}`]" :style="columns">
        <li v-for="(img, i) in images" :key="i" v-bind="layout === 'pages' ? { class: `stv-media-band__li--${img.kind ?? 'page'}` } : {}">
          <figure class="stv-media-band__item">
            <img
              :class="['stv-media-band__img', layout === 'pages' ? `stv-media-band__img--${img.kind ?? 'page'}` : undefined]"
              :src="img.src"
              :srcset="img.srcset"
              :sizes="img.sizes"
              :alt="img.alt"
              :width="img.width"
              :height="img.height"
              loading="lazy"
              decoding="async"
            />
            <figcaption class="stv-media-band__caption text-label-caps">{{ img.caption }}</figcaption>
          </figure>
        </li>
      </ul>
    </slot>
  </section>
</template>

<style>
.stv-media-band {
  box-sizing: border-box;
  grid-column: 1 / -1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding: 40px 32px;
  background: var(--color-ink);
  color: var(--color-paper);
}
.stv-media-band :focus-visible {
  outline-color: var(--color-state-focus-on-ink);
}
.stv-media-band__head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 8px 32px;
}
.stv-media-band__title {
  margin: 0;
  color: var(--color-paper);
}
.stv-media-band__note {
  margin: 0;
  color: var(--color-grey-300);
}
.stv-media-band__list {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 32px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.stv-media-band__list--pages {
  grid-template-columns: var(--stv-band-wide);
  gap: 24px;
  align-items: start;
}
.stv-media-band__item {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 0;
}
.stv-media-band__caption {
  color: var(--color-grey-300);
}
.stv-media-band__img {
  display: block;
  max-width: 100%;
  width: 100%;
  height: auto;
  aspect-ratio: 16 / 10;
  object-fit: cover;
  object-position: top left;
  border-radius: 4px;
  outline: 1.5px solid var(--color-line-on-ink);
  background: var(--color-ink);
}
.stv-media-band__img--page,
.stv-media-band__img--phone {
  aspect-ratio: auto;
  object-fit: fill;
}
.stv-media-band__img--page {
  border-radius: 3px;
}
.stv-media-band__img--phone {
  border-radius: 12px;
}

@media (max-width: 1099.98px) {
  .stv-media-band__list {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  /* Two columns: the printed pages left, the phone pages right (dense: each fills its column from the top). */
  .stv-media-band__list--pages {
    grid-template-columns: var(--stv-band-narrow);
    grid-auto-flow: row dense;
    max-width: 720px;
  }
  .stv-media-band__li--page {
    grid-column: 1;
  }
  .stv-media-band__li--phone {
    grid-column: 2;
  }
}

@media (max-width: 767.98px) {
  .stv-media-band {
    padding: 24px 20px 28px;
  }
  .stv-media-band__list {
    grid-template-columns: minmax(0, 1fr);
    gap: 24px;
  }
  .stv-media-band__head {
    flex-direction: column;
  }
  .stv-media-band__list--pages {
    grid-template-columns: var(--stv-band-narrow);
    gap: 24px 16px;
  }
  .stv-media-band__img--phone {
    border-radius: 8px;
  }
}
</style>
