<script lang="ts">
import { Comment, Fragment, Text, cloneVNode, defineComponent, h, withDirectives, type PropType, type VNode } from 'vue'
import { stvSheetItems, vStvReveal } from '../reveal'

/** Element children of a slot, with v-for fragments flattened and comments / blank text left out. */
function elements(nodes: VNode[]): VNode[] {
  const out: VNode[] = []
  for (const n of nodes) {
    if (n.type === Fragment && Array.isArray(n.children)) out.push(...elements(n.children as VNode[]))
    else if (n.type === Comment || (n.type === Text && !String(n.children).trim())) continue
    else out.push(n)
  }
  return out
}

/** Rest of the last row for an item after `n` items in `columns` columns; a whole row (band) when they fill theirs. */
function fill(n: number, columns: number) {
  const rest = n % columns
  return { span: rest === 0 ? columns : columns - rest, band: rest === 0 }
}

/**
 * Grid sheet: an ink box whose gap and padding are --size-line, so the lines are the ink
 * showing through. Nothing is drawn as a border. `columns` equal columns (3 of 434 px in the 1310 container)
 * from 1100 px, `tabletColumns` (when set) from 768 to 1099 px, one column below 768 px. Cells stretch to the tallest.
 *
 * `reveal`: the sheet's items rise into view once as they scroll in (vStvReveal with the `inner` modifier: the
 * cells and lines are there from the start, only their content arrives). `true` uses `stvSheetItems`, a string is
 * a selector of your own.
 *
 * A StvCtaCell as the last item fills the rest of the last row: the sheet counts the items before it and gives it
 * the span (desktop and tablet columns), or makes it a flat band over the full width when the items fill their
 * rows exactly. Items are counted as elements of the slot (one per component), so each item must be one cell.
 */
export default defineComponent({
  name: 'StvGrid',
  props: {
    /** Desktop column count (from 1100 px; from 768 px when `tabletColumns` is not set). */
    columns: { type: Number, default: 3 },
    /** Column count from 768 to 1099 px; unset = `columns`. */
    tabletColumns: { type: Number as PropType<number | undefined>, default: undefined },
    /** Scroll reveal of the items: true = `stvSheetItems`, a string = your own selector, false = none. */
    reveal: { type: [Boolean, String] as PropType<boolean | string>, default: false },
    /** Element to render. */
    as: { type: String, default: 'div' },
  },
  setup(props, { slots }) {
    return () => {
      const children = elements(slots.default?.() ?? [])
      const cta = children.findIndex((v) => (v.type as { __stvFill?: boolean } | undefined)?.__stvFill)
      if (cta >= 0) {
        const desktop = fill(cta, props.columns)
        const tablet = fill(cta, props.tabletColumns ?? props.columns)
        children[cta] = cloneVNode(children[cta]!, {
          span: desktop.span,
          band: desktop.band,
          tabletSpan: tablet.span,
          tabletBand: tablet.band,
        })
      }
      const style: Record<string, string> = { '--sheet-columns': String(props.columns) }
      if (props.tabletColumns) style['--sheet-columns-tablet'] = String(props.tabletColumns)
      const sheet = h(
        props.as,
        { class: ['stv-sheet', { 'stv-sheet--tablet': !!props.tabletColumns }], style },
        children,
      )
      if (!props.reveal) return sheet
      const selector = typeof props.reveal === 'string' ? props.reveal : stvSheetItems
      return withDirectives(sheet, [[vStvReveal, selector, '', { inner: true }]])
    }
  },
})
</script>

<style>
.stv-sheet {
  box-sizing: border-box;
  display: grid;
  grid-template-columns: repeat(var(--sheet-columns, 3), minmax(0, 1fr));
  align-items: stretch;
  gap: var(--size-line);
  padding: var(--size-line);
  background: var(--color-ink);
}
@media (min-width: 768px) and (max-width: 1099.98px) {
  .stv-sheet--tablet {
    grid-template-columns: repeat(var(--sheet-columns-tablet), minmax(0, 1fr));
  }
}
@media (max-width: 767.98px) {
  .stv-sheet {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
