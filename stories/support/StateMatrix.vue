<script setup lang="ts">
/**
 * The FigCraft state matrix: column labels on top, row labels on the left,
 * paper rows above and ink rows below (the split background of the design file).
 * Cells are rendered by the `cell` slot. Forced states use the pseudo-states addon:
 * give an element class "st-hover" or "st-focus" and set the story's `pseudo` parameter.
 */
export interface MatrixRow {
  label: string
  tone: 'paper' | 'ink'
  [key: string]: unknown
}

const props = withDefaults(
  defineProps<{
    cols: string[]
    rows: MatrixRow[]
    colWidth: number
    rowHeight: number
    /** [vertical, horizontal] padding of the component area. */
    pad?: [number, number]
    labelWidth?: number
    /** Columns shrink from colWidth down to this when the canvas is narrow (default 65 %), then the matrix scrolls. */
    minColWidth?: number
  }>(),
  { pad: () => [24, 40], labelWidth: 210, minColWidth: undefined },
)
const minCol = props.minColWidth ?? Math.round(props.colWidth * 0.65)

const groups = (['paper', 'ink'] as const)
  .map((tone) => ({ tone, rows: props.rows.filter((r) => r.tone === tone) }))
  .filter((g) => g.rows.length > 0)
</script>

<template>
  <div
    class="mx"
    :style="{ '--mx-col-max': `${colWidth}px`, '--mx-col-min': `${minCol}px`, '--mx-n': cols.length, '--mx-row': `${rowHeight}px`, '--mx-label-d': `${labelWidth}px`, '--mx-padx': `${pad[1]}px` }"
  >
    <div class="mx__inner">
      <div class="mx__head">
        <span v-for="c in cols" :key="c" class="mx__col text-label-caps">{{ c }}</span>
      </div>
      <div
        v-for="(g, gi) in groups"
        :key="g.tone"
        class="mx__group"
      >
        <div
          class="mx__labels"
          :style="{ paddingTop: gi === 0 ? `${pad[0]}px` : 0, paddingBottom: gi === groups.length - 1 ? `${pad[0]}px` : 0 }"
        >
          <span v-for="r in g.rows" :key="r.label" class="mx__rowlabel text-label-caps">{{ r.label }}</span>
        </div>
        <div
          :class="['mx__area', `mx__area--${g.tone}`]"
          :style="{
            padding: `${gi === 0 ? pad[0] : 0}px ${pad[1]}px ${gi === groups.length - 1 ? pad[0] : 0}px`,
          }"
        >
          <div v-for="r in g.rows" :key="r.label" class="mx__row">
            <div v-for="(c, ci) in cols" :key="c" class="mx__cell">
              <slot name="cell" :row="r" :col="c" :index="ci" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style>
.mx {
  container-type: inline-size;
  overflow-x: auto;
  max-width: 100%;
}
.mx__inner {
  /* Fluid: labels and columns take what the canvas has, between their minimum and the design width. */
  --mx-label: clamp(120px, 18cqw, var(--mx-label-d));
  --mx-gap: 20px;
  --mx-col: max(
    var(--mx-col-min),
    min(var(--mx-col-max), (100cqw - var(--mx-label) - var(--mx-gap) - 2 * var(--mx-padx)) / var(--mx-n))
  );
  width: max-content;
}
@media (max-width: 767.98px) {
  /* Narrow row labels on phones; the matrix itself scrolls sideways. */
  .mx__inner {
    --mx-label: 96px;
    --mx-gap: 12px;
    --mx-col: var(--mx-col-min);
  }
}
.mx__head {
  display: flex;
  height: 28px;
  align-items: center;
  margin-bottom: 12px;
  padding-left: calc(var(--mx-label) + var(--mx-gap) + var(--mx-padx));
}
.mx__col {
  width: var(--mx-col);
  color: var(--color-grey-500);
}
.mx__group {
  display: flex;
  gap: var(--mx-gap);
}
.mx__labels {
  display: flex;
  flex-direction: column;
  width: var(--mx-label);
  flex: none;
}
.mx__rowlabel {
  height: var(--mx-row);
  display: flex;
  align-items: center;
  color: var(--color-grey-500);
}
.mx__area--paper {
  background: var(--color-paper);
}
.mx__area--ink {
  background: var(--color-ink);
}
.mx__row {
  display: flex;
  height: var(--mx-row);
}
.mx__cell {
  width: var(--mx-col);
  display: flex;
  align-items: center;
}
</style>
