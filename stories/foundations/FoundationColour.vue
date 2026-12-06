<script setup lang="ts">
import StvHeader from '../../src/components/StvHeader.vue'
import StvGrid from '../../src/components/StvGrid.vue'
import StvGridCell from '../../src/components/StvGridCell.vue'
import { base, state } from './data'
</script>

<template>
  <StvHeader index="01" title="Colour" meta="Collection Color · --color-*" />
  <StvGrid :columns="1">
    <StvGridCell>
      <div class="fd-stack fd-gap-20">
        <h3 class="text-heading-cell fd-h">Base</h3>
        <div class="fd-swatches">
          <figure v-for="c in base" :key="c.name" class="fd-swatch">
            <div class="fd-swatch__chip" :style="{ background: `var(${c.css})` }" />
            <figcaption>
              <div class="text-mono-value">{{ c.name }}</div>
              <div class="text-mono-date fd-grey">{{ c.hex }}</div>
              <div class="text-mono-date fd-grey">{{ c.css }}</div>
              <div class="text-body-s fd-grey-700">{{ c.use }}</div>
            </figcaption>
          </figure>
        </div>
        <p class="text-body-s fd-grey fd-p">
          CSS: --color-&lt;name&gt;, e.g. var(--color-ink). Running text uses --color-body; headings, lines and black
          cells use --color-ink.
        </p>
      </div>
    </StvGridCell>
    <StvGridCell>
      <div class="fd-stack fd-gap-16">
        <h3 class="text-heading-cell fd-h">States</h3>
        <div class="fd-table-wrap">
          <table class="fd-table">
            <thead>
              <tr class="text-label-caps"><th>Token</th><th>CSS</th><th>Alias of</th><th>Swatch</th><th>Use</th></tr>
            </thead>
            <tbody>
              <tr v-for="s in state" :key="s.name">
                <td class="text-mono-value">{{ s.name }}</td>
                <td class="text-mono-date fd-grey-700">{{ s.css }}</td>
                <td class="text-mono-date fd-grey-700">= {{ s.alias }}</td>
                <td><span class="fd-mini" :style="{ background: `var(${s.css})` }" /></td>
                <td class="text-body-s fd-grey-700">{{ s.use }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </StvGridCell>
  </StvGrid>
</template>
