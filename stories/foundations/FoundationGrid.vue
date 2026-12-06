<script setup lang="ts">
import StvHeader from '../../src/components/StvHeader.vue'
import StvGrid from '../../src/components/StvGrid.vue'
import StvGridCell from '../../src/components/StvGridCell.vue'

const rules = [
  'A sheet is an ink box with gap and padding --size-line; cells are paper, or ink to merge with the lines.',
  'Desktop container 1310 px (gutter 65): three equal columns of 434 px. Every section lines up with them.',
  "Cells in a row stretch to the tallest; put the cell's action at its bottom.",
  'Mobile (below 768 px): one column, container 358, gutter 16, 1.5 px lines.',
  'Text never touches a line: padding --space-cell, --space-cell-lg for hero and contact, 0 for media.',
]
const code = `<StvGrid :columns="3">
  <StvGridCell>…</StvGridCell>
  <StvGridCell :span="2">…</StvGridCell>
  <StvGridCell tone="ink">…</StvGridCell>
</StvGrid>

.stv-sheet {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--size-line);
  padding: var(--size-line);
  background: var(--color-ink);
}
@media (max-width: 767px) {
  .stv-sheet { grid-template-columns: 1fr; }
}`
</script>

<template>
  <StvHeader index="05" title="Grid" meta="Sheets and cells" />
  <StvGrid :columns="1">
    <StvGridCell>
      <div class="fd-stack fd-gap-16">
        <h3 class="text-heading-cell fd-h">Desktop sheet · 1310 = 3 × 434 + 4 × 2</h3>
        <StvGrid :columns="3">
          <StvGridCell v-for="i in 3" :key="i">
            <div class="fd-demo">
              <span class="text-heading-cell">Cell · column {{ i }}</span>
              <span class="text-mono-date fd-grey">434 px · padding --space-cell (32 / 20)</span>
            </div>
          </StvGridCell>
          <StvGridCell :span="2">
            <div class="fd-demo">
              <span class="text-heading-cell">Cell · 2 columns</span>
              <span class="text-mono-date fd-grey">870 px = 2 × 434 + 2 · cells span 1, 2 or 3 columns</span>
            </div>
          </StvGridCell>
          <StvGridCell tone="ink">
            <div class="fd-demo">
              <span class="text-heading-cell">Ink cell</span>
              <span class="text-mono-date fd-grey-300">merges with the lines, like the CV's skills block</span>
            </div>
          </StvGridCell>
        </StvGrid>
        <p class="text-mono-date fd-grey fd-p">
          ← The lines are the ink background showing through 2 px gaps (--size-line; 1.5 px on mobile). Nothing is
          drawn as a border.
        </p>
      </div>
    </StvGridCell>
  </StvGrid>
  <StvGrid :columns="3" class="fd-flush">
    <StvGridCell>
      <div class="fd-stack fd-gap-12">
        <h3 class="text-heading-cell fd-h">Rules</h3>
        <div v-for="(r, i) in rules" :key="i" class="fd-rule">
          <span class="text-mono-date fd-grey">{{ String(i + 1).padStart(2, '0') }}</span>
          <span class="text-body-s">{{ r }}</span>
        </div>
      </div>
    </StvGridCell>
    <StvGridCell>
      <div class="fd-stack fd-gap-12">
        <h3 class="text-heading-cell fd-h">Vue / CSS</h3>
        <pre class="fd-code">{{ code }}</pre>
      </div>
    </StvGridCell>
    <StvGridCell>
      <div class="fd-stack fd-gap-12">
        <h3 class="text-heading-cell fd-h">Mobile sheet · 358</h3>
        <div class="fd-mobile-demo">
          <div class="fd-mobile-demo__cell text-heading-cell">Cell</div>
          <div class="fd-mobile-demo__cell text-heading-cell">Cell</div>
          <div class="fd-mobile-demo__cell fd-mobile-demo__cell--ink text-heading-cell">Ink cell</div>
        </div>
        <p class="text-body-s fd-grey-700 fd-p">One column; every cell spans the full width.</p>
      </div>
    </StvGridCell>
  </StvGrid>
</template>
