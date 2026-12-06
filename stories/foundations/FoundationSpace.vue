<script setup lang="ts">
import StvHeader from '../../src/components/StvHeader.vue'
import StvGrid from '../../src/components/StvGrid.vue'
import StvGridCell from '../../src/components/StvGridCell.vue'
import { layout, space } from './data'
</script>

<template>
  <StvHeader index="03" title="Space & layout" meta="Collections Layout · Space" />
  <StvGrid :columns="3">
    <StvGridCell :span="2">
      <div class="fd-stack fd-gap-16">
        <h3 class="text-heading-cell fd-h">Layout · Desktop / Mobile</h3>
        <div class="fd-table-wrap">
          <table class="fd-table">
            <thead>
              <tr class="text-label-caps"><th>Token</th><th>Desktop</th><th>Mobile</th><th>CSS</th><th>Use</th></tr>
            </thead>
            <tbody>
              <tr v-for="l in layout" :key="l.name">
                <td class="text-mono-value">{{ l.name }}</td>
                <td class="text-mono-value">{{ l.desktop }}</td>
                <td class="text-mono-value">{{ l.mobile }}</td>
                <td class="text-mono-date fd-grey-700">{{ l.css }}</td>
                <td class="text-body-s fd-grey-700">{{ l.use }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="text-body-s fd-grey fd-p">
          Mobile values apply below 768 px (one media query in tokens.css). --type-* sizes are listed with the text
          styles.
        </p>
      </div>
    </StvGridCell>
    <StvGridCell>
      <div class="fd-stack fd-gap-12">
        <h3 class="text-heading-cell fd-h">Space scale · --space-*</h3>
        <div v-for="n in space" :key="n" class="fd-space">
          <span class="text-mono-date fd-grey-700 fd-space__token">--space-{{ n }}</span>
          <span class="fd-space__bar" :style="{ width: `calc(var(--space-${n}) * 4)` }" />
          <span class="text-mono-date fd-grey">{{ n }}</span>
        </div>
        <p class="text-body-s fd-grey fd-p">
          Gaps inside components step on this 4 px scale; cell and page spacing use the Layout tokens.
        </p>
      </div>
    </StvGridCell>
  </StvGrid>
</template>
