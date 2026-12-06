<script setup lang="ts">
import StvHeader from '../../src/components/StvHeader.vue'
import StvGrid from '../../src/components/StvGrid.vue'
import StvGridCell from '../../src/components/StvGridCell.vue'
import { text } from './data'

const families = [
  {
    name: 'Hack',
    styles: 'Bold · Regular',
    font: 'var(--font-mono)',
    weight: 700,
    use: 'Name, headings, labels, buttons, tags, dates, // skill lines',
    sample: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ\n0123456789 ( + ) ( ↗ ) ( ↓ ) → // ·',
  },
  {
    name: 'Fira Sans',
    styles: 'Regular · SemiBold',
    font: 'var(--font-sans)',
    weight: 400,
    use: 'Running text: intros, descriptions, bullets, roles',
    sample: 'Aa Bb Cc Dd Ee Ff Gg Hh Ii Jj Kk Ll Mm\nNn Oo Pp Qq Rr Ss Tt Uu Vv Ww Xx Yy Zz 0123456789',
  },
]
const columns = [text.slice(0, 9), text.slice(9)]
const fluid = [
  { css: '--type-name', mobile: '76 / 76', clamp: 'clamp(76px, 9.44vw, 136px)', lh: '= size' },
  { css: '--type-title', mobile: '26 / 30', clamp: 'clamp(26px, 3.33vw, 48px)', lh: 'size × 52 / 48' },
  { css: '--type-section', mobile: '36 / 40', clamp: 'clamp(36px, 3.33vw, 48px)', lh: 'size × 52 / 48' },
  { css: '--type-footer', mobile: '44 / 46', clamp: 'clamp(44px, 4.44vw, 64px)', lh: 'size × 68 / 64' },
]
</script>

<template>
  <StvHeader index="02" title="Type" :meta="`Hack + Fira Sans · ${text.length} text styles`" />
  <StvGrid :columns="2">
    <StvGridCell v-for="f in families" :key="f.name">
      <div class="fd-stack fd-gap-12">
        <div class="fd-family-head">
          <span class="fd-aa" :style="{ fontFamily: f.font, fontWeight: f.weight }">Aa</span>
          <div class="fd-stack fd-gap-4">
            <span class="text-heading-cell">{{ f.name }}</span>
            <span class="text-mono-date fd-grey">{{ f.styles }}</span>
          </div>
        </div>
        <p class="text-body-m fd-p">{{ f.use }}</p>
        <p class="fd-p fd-alphabet" :style="{ fontFamily: f.font }">{{ f.sample }}</p>
      </div>
    </StvGridCell>
    <StvGridCell :span="2">
      <div class="fd-type-cols">
        <div v-for="(col, ci) in columns" :key="ci" class="fd-stack">
          <div v-for="t in col" :key="t.name" class="fd-style">
            <div class="fd-style__head">
              <span class="text-mono-value">{{ t.name }}</span>
              <span class="text-mono-date fd-grey">{{ t.spec }}</span>
            </div>
            <div :class="t.cls">{{ t.sample }}</div>
            <code class="text-mono-date fd-grey">.{{ t.cls }}</code>
          </div>
        </div>
      </div>
    </StvGridCell>
    <StvGridCell :span="2">
      <div class="fd-stack fd-gap-12">
        <h3 class="text-heading-cell fd-h">Fluid display sizes</h3>
        <div class="fd-table-wrap">
          <table class="fd-table">
            <thead>
              <tr class="text-label-caps"><th>Token</th><th>Below 768</th><th>From 768 px</th><th>Line height</th></tr>
            </thead>
            <tbody>
              <tr v-for="f in fluid" :key="f.css">
                <td class="text-mono-value">{{ f.css }}</td>
                <td class="text-mono-value">{{ f.mobile }}</td>
                <td class="text-mono-date fd-grey-700">{{ f.clamp }}</td>
                <td class="text-mono-date fd-grey-700">{{ f.lh }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="text-body-s fd-grey fd-p">
          The display sizes keep their 1440 px values but scale with the viewport between 768 and 1440 px, so
          HENRIK HOPPE never overflows at tablet widths. Below 768 px the Mobile values apply.
        </p>
      </div>
    </StvGridCell>
  </StvGrid>
</template>
