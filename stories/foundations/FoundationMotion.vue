<script setup lang="ts">
import { ref } from 'vue'
import StvHeader from '../../src/components/StvHeader.vue'
import StvGrid from '../../src/components/StvGrid.vue'
import StvGridCell from '../../src/components/StvGridCell.vue'
import StvButton from '../../src/components/StvButton.vue'
import StvBadge from '../../src/components/StvBadge.vue'

const tokens = [
  { css: '--ease-out', value: 'cubic-bezier(0.23, 1, 0.32, 1)', use: 'Everything that enters or responds: press, nudges, the menu panel' },
  { css: '--ease-in-out', value: 'cubic-bezier(0.77, 0, 0.175, 1)', use: 'Movement on screen (reserved, nothing uses it yet)' },
  { css: '--duration-press', value: '160ms', use: 'Press: buttons and filter tags scale to --scale-press while held' },
  { css: '--duration-hover', value: '150ms', use: 'Hover nudge: arrow of text buttons (4 px) and StvPager (6 px)' },
  { css: '--duration-panel', value: '200ms', use: 'Nav menu panel reveal out of the bar (clip-path); closing is instant' },
  { css: '--scale-press', value: '0.97', use: 'Pressed size of buttons and filter tags' },
  { css: '--scale-press-card', value: '0.985', use: 'Pressed size of whole-card links (StvCard, .stv-card-link)' },
  { css: '--duration-reveal', value: '420ms', use: 'Scroll reveal (vStvReveal): fade + rise, once, staggered 0 / 70 / 125 / 170 … ≤ 300 ms' },
  { css: '--reveal-distance', value: '16px', use: 'Scroll reveal: how far an item rises' },
]
const rules = [
  { head: 'Instant', text: 'Colour and state changes (hover inversion, wash, selected, underline), focus rings, closing the menu.' },
  { head: 'Reduced motion', text: 'Nothing scales, slides or reveals; the menu panel fades. Hover nudges still apply, without the slide.' },
  { head: 'Touch', text: 'All hover styles only on devices with a fine pointer that can hover; touch gets the press instead.' },
  { head: 'Never waits', text: 'Content on screen at load, after an anchor jump or without JavaScript is never hidden by the scroll reveal.' },
]
const selected = ref(false)
</script>

<template>
  <StvHeader index="06" title="Motion" meta="--ease-* --duration-* --scale-press" />
  <StvGrid :columns="3">
    <StvGridCell :span="2">
      <div class="fd-stack fd-gap-16">
        <h3 class="text-heading-cell fd-h">Tokens</h3>
        <div class="fd-table-wrap">
          <table class="fd-table">
            <thead>
              <tr class="text-label-caps"><th>CSS</th><th>Value</th><th>Use</th></tr>
            </thead>
            <tbody>
              <tr v-for="t in tokens" :key="t.css">
                <td class="text-mono-value">{{ t.css }}</td>
                <td class="text-mono-date fd-grey-700">{{ t.value }}</td>
                <td class="text-body-s fd-grey-700">{{ t.use }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="text-body-s fd-grey fd-p">
          Motion is feedback, not decoration: the interface answers a press or a hover, shows where the menu came
          from and lets content arrive once as it scrolls in. Transforms, opacity and one clip-path only.
        </p>
      </div>
    </StvGridCell>
    <StvGridCell>
      <div class="fd-stack fd-gap-12">
        <h3 class="text-heading-cell fd-h">What stays still</h3>
        <div v-for="r in rules" :key="r.head" class="fd-stack fd-gap-4">
          <span class="text-mono-value">{{ r.head }}</span>
          <p class="text-body-s fd-grey-700 fd-p">{{ r.text }}</p>
        </div>
      </div>
    </StvGridCell>
    <StvGridCell :span="3">
      <div class="fd-stack fd-gap-16">
        <h3 class="text-heading-cell fd-h">Try it: hold, hover</h3>
        <div class="fd-motion-demo">
          <StvButton label="Primary" />
          <StvButton variant="secondary" label="Secondary" />
          <StvButton variant="text" label="Text" icon="→" />
          <StvBadge interactive :selected="selected" label="Vue" @click="selected = !selected" />
        </div>
      </div>
    </StvGridCell>
  </StvGrid>
</template>

<style>
.fd-motion-demo {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px 24px;
}
</style>
