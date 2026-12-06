<script setup lang="ts">
import StvHeader from '../../src/components/StvHeader.vue'
import StvGrid from '../../src/components/StvGrid.vue'
import StvGridCell from '../../src/components/StvGridCell.vue'
import { shape } from './data'

const radii = [
  ...shape.filter((s) => s.name.startsWith('radius/')),
  { name: 'radius/phone', value: 22, css: '--radius-phone', use: 'Phone screenshots (19 on mobile)' },
]
const borders = [
  { name: 'border/hairline', css: '--border-hairline', note: '1 px · dividers inside cells' },
  { name: 'border/tag', css: '--border-tag', note: '1.5 px · tag outline' },
  { name: 'size/line', css: '--size-line', note: '2 px / 1.5 px · grid lines, button outline' },
  { name: 'border/focus', css: '--border-focus', note: '2 px ring, 2 px offset' },
]
const states = [
  {
    head: 'Hover',
    text: 'Filled and outlined controls invert (ink ↔ paper). Text links drop the underline and the arrow moves 4 px. Clickable cells and filter tags get the hover wash.',
  },
  {
    head: 'Focus',
    text: 'A 2 px ring 2 px outside the element (cells: inside), ink on paper and paper on ink. Only for keyboard focus (:focus-visible).',
  },
  { head: 'Disabled', text: 'Grey-200 outline and grey-500 label on paper; line-on-ink and grey-300 on ink. No hover.' },
]
</script>

<template>
  <StvHeader index="04" title="Shape & states" meta="Collection Shape · --radius-* --border-*" />
  <StvGrid :columns="3">
    <StvGridCell>
      <div class="fd-stack fd-gap-20">
        <h3 class="text-heading-cell fd-h">Radius</h3>
        <div class="fd-shapes">
          <div v-for="r in radii" :key="r.name" class="fd-stack fd-gap-8">
            <div
              class="fd-shape"
              :style="{ borderRadius: `var(${r.css})`, width: r.name === 'radius/pill' ? '112px' : '72px', height: r.name === 'radius/pill' ? '36px' : '72px' }"
            />
            <span class="text-mono-date">{{ r.name }}</span>
            <code class="text-mono-date fd-grey">{{ r.css }}</code>
            <span class="text-mono-date fd-grey">{{ r.value >= 999 ? '999 (pill)' : r.name === 'radius/phone' ? '22 / 19 px' : `${r.value} px` }}</span>
          </div>
        </div>
        <p class="text-body-s fd-grey-700 fd-p">
          Cells, sheets and buttons stay square, like the CV. Only tags, skill tiles and phone screenshots are rounded.
        </p>
      </div>
    </StvGridCell>
    <StvGridCell>
      <div class="fd-stack fd-gap-16">
        <h3 class="text-heading-cell fd-h">Border</h3>
        <div v-for="b in borders" :key="b.name" class="fd-stack fd-gap-8">
          <span class="fd-line" :style="{ height: `var(${b.css})` }" />
          <div class="fd-row-between">
            <span class="text-mono-date">{{ b.css }}</span>
            <span class="text-mono-date fd-grey">{{ b.note }}</span>
          </div>
        </div>
      </div>
    </StvGridCell>
    <StvGridCell>
      <div class="fd-stack fd-gap-12">
        <h3 class="text-heading-cell fd-h">States</h3>
        <div v-for="s in states" :key="s.head" class="fd-stack fd-gap-4">
          <span class="text-mono-value">{{ s.head }}</span>
          <p class="text-body-s fd-grey-700 fd-p">{{ s.text }}</p>
        </div>
      </div>
    </StvGridCell>
  </StvGrid>
</template>
